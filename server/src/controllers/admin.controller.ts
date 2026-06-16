import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma.js';
import { AppError } from '../middleware/errorHandler.js';
import { AuthRequest } from '../middleware/auth.js';
import { uploadFile, deleteFile } from '../utils/r2.js';
import multer from 'multer';

// Multer config - memory storage
const storage = multer.memoryStorage();
export const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (_req, file, cb) => {
    const allowedImages = ['image/jpeg', 'image/png', 'image/webp'];
    const allowedDocs = ['application/pdf'];
    if ([...allowedImages, ...allowedDocs].includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images and PDFs allowed.'));
    }
  },
});

const slugify = (text: string): string =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// === ADMIN BOOKS ===
export const adminGetBooks = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = '1', limit = '20' } = req.query;
    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const skip = (pageNum - 1) * limitNum;

    const [books, total] = await Promise.all([
      prisma.book.findMany({
        include: { category: true },
        skip,
        take: limitNum,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.book.count(),
    ]);

    res.json({ success: true, data: { books, total, page: pageNum, totalPages: Math.ceil(total / limitNum) } });
  } catch (error) {
    next(error);
  }
};
export const adminCreateBook = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { title, author, description, price, categoryId, status, language, totalPages, coverUrl: bodyCoverUrl, coverUrl2: bodyCoverUrl2, coverUrl3: bodyCoverUrl3 } = req.body;
    const slug = slugify(title);
    const files = req.files as { [fieldname: string]: Express.Multer.File[] } | Express.Multer.File[];

    let coverUrl: string | undefined = bodyCoverUrl || undefined;
    let coverUrl2: string | undefined = bodyCoverUrl2 || undefined;
    let coverUrl3: string | undefined = bodyCoverUrl3 || undefined;
    let pdfKey: string | undefined;

    if (Array.isArray(files)) {
      // single field upload
    } else if (files) {
      if (files.cover && files.cover[0]) {
        coverUrl = await uploadFile(files.cover[0], 'covers');
      }
      if (files.cover2 && files.cover2[0]) {
        coverUrl2 = await uploadFile(files.cover2[0], 'covers');
      }
      if (files.cover3 && files.cover3[0]) {
        coverUrl3 = await uploadFile(files.cover3[0], 'covers');
      }
      if (files.pdf && files.pdf[0]) {
        // uploadFile returns the R2 object key (e.g., "books/uuid.pdf")
        pdfKey = await uploadFile(files.pdf[0], 'books');
      }
    }

    const book = await prisma.book.create({
      data: {
        title,
        slug,
        author,
        description,
        price: parseFloat(price),
        categoryId,
        status: status || 'DRAFT',
        language: language || 'ENGLISH',
        totalPages: totalPages ? parseInt(totalPages, 10) : 100,
        coverUrl,
        coverUrl2,
        coverUrl3,
        pdfKey,
      },
    });

    res.status(201).json({ success: true, data: book });
  } catch (error) {
    next(error);
  }
};

export const adminUpdateBook = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { title, author, description, price, categoryId, status, language, totalPages, coverUrl: bodyCoverUrl, coverUrl2: bodyCoverUrl2, coverUrl3: bodyCoverUrl3 } = req.body;
    const files = req.files as { [fieldname: string]: Express.Multer.File[] } | Express.Multer.File[];

    const existing = await prisma.book.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Book not found.', 404);

    let coverUrl = existing.coverUrl;
    let coverUrl2 = existing.coverUrl2;
    let coverUrl3 = existing.coverUrl3;
    let pdfKey = existing.pdfKey;

    const hasNewCoverFile = files && !Array.isArray(files) && files.cover && files.cover[0];
    const hasNewCover2File = files && !Array.isArray(files) && files.cover2 && files.cover2[0];
    const hasNewCover3File = files && !Array.isArray(files) && files.cover3 && files.cover3[0];

    if (bodyCoverUrl !== undefined && !hasNewCoverFile) {
      if (existing.coverUrl && existing.coverUrl !== bodyCoverUrl) {
        await deleteFile(existing.coverUrl);
      }
      coverUrl = bodyCoverUrl || null;
    }

    if (bodyCoverUrl2 !== undefined && !hasNewCover2File) {
      if (existing.coverUrl2 && existing.coverUrl2 !== bodyCoverUrl2) {
        await deleteFile(existing.coverUrl2);
      }
      coverUrl2 = bodyCoverUrl2 || null;
    }

    if (bodyCoverUrl3 !== undefined && !hasNewCover3File) {
      if (existing.coverUrl3 && existing.coverUrl3 !== bodyCoverUrl3) {
        await deleteFile(existing.coverUrl3);
      }
      coverUrl3 = bodyCoverUrl3 || null;
    }

    if (files && !Array.isArray(files)) {
      if (files.cover && files.cover[0]) {
        if (existing.coverUrl) await deleteFile(existing.coverUrl);
        coverUrl = await uploadFile(files.cover[0], 'covers');
      }
      if (files.cover2 && files.cover2[0]) {
        if (existing.coverUrl2) await deleteFile(existing.coverUrl2);
        coverUrl2 = await uploadFile(files.cover2[0], 'covers');
      }
      if (files.cover3 && files.cover3[0]) {
        if (existing.coverUrl3) await deleteFile(existing.coverUrl3);
        coverUrl3 = await uploadFile(files.cover3[0], 'covers');
      }
      if (files.pdf && files.pdf[0]) {
        // Delete old PDF from R2, then upload new one
        if (existing.pdfKey) await deleteFile(existing.pdfKey);
        pdfKey = await uploadFile(files.pdf[0], 'books');
      }
    }

    const book = await prisma.book.update({
      where: { id: req.params.id },
      data: {
        ...(title && { title, slug: slugify(title) }),
        ...(author && { author }),
        ...(description && { description }),
        ...(price && { price: parseFloat(price) }),
        ...(categoryId && { categoryId }),
        ...(status && { status }),
        ...(language && { language }),
        ...(totalPages && { totalPages: parseInt(totalPages, 10) }),
        coverUrl,
        coverUrl2,
        coverUrl3,
        pdfKey,
      },
    });

    res.json({ success: true, data: book });
  } catch (error) {
    next(error);
  }
};

export const adminDeleteBook = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const book = await prisma.book.findUnique({ where: { id: req.params.id } });
    if (!book) throw new AppError('Book not found.', 404);

    // Delete files from R2: cover uses full URL, PDF uses object key
    if (book.coverUrl) await deleteFile(book.coverUrl);
    if (book.coverUrl2) await deleteFile(book.coverUrl2);
    if (book.coverUrl3) await deleteFile(book.coverUrl3);
    if (book.pdfKey) await deleteFile(book.pdfKey);

    await prisma.book.delete({ where: { id: book.id } });
    res.json({ success: true, message: 'Book deleted.' });
  } catch (error) {
    next(error);
  }
};

// === ADMIN USERS ===
export const adminGetUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = '1', limit = '20' } = req.query;
    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          avatar: true,
          emailVerified: true,
          createdAt: true,
          phoneNumber: true,
          orders: {
            select: {
              id: true,
              amount: true,
              status: true,
              createdAt: true,
              orderItems: {
                select: {
                  book: {
                    select: {
                      title: true
                    }
                  }
                }
              }
            },
            orderBy: { createdAt: 'desc' }
          }
        },
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count(),
    ]);

    res.json({ success: true, data: { users, total } });
  } catch (error) {
    next(error);
  }
};

export const adminDeleteUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await prisma.user.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'User deleted.' });
  } catch (error) {
    next(error);
  }
};

// === ADMIN ORDERS ===
export const adminGetOrders = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = '1', limit = '20' } = req.query;
    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        include: {
          user: { select: { name: true, email: true } },
          orderItems: { include: { book: { select: { title: true } } } },
        },
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.order.count(),
    ]);

    res.json({ success: true, data: { orders, total } });
  } catch (error) {
    next(error);
  }
};

// === ADMIN COUPONS ===
export const adminGetCoupons = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } });
    res.json({ success: true, data: coupons });
  } catch (error) {
    next(error);
  }
};

export const adminCreateCoupon = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { code, discount, expiryDate } = req.body;

    const existing = await prisma.coupon.findUnique({ where: { code: code.toUpperCase() } });
    if (existing) throw new AppError('Coupon code already exists.', 400);

    const coupon = await prisma.coupon.create({
      data: { code: code.toUpperCase(), discount: parseFloat(discount), expiryDate: new Date(expiryDate) },
    });

    res.status(201).json({ success: true, data: coupon });
  } catch (error) {
    next(error);
  }
};

export const adminUpdateCoupon = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { code, discount, expiryDate, active } = req.body;

    const coupon = await prisma.coupon.update({
      where: { id: req.params.id },
      data: {
        ...(code && { code: code.toUpperCase() }),
        ...(discount !== undefined && { discount: parseFloat(discount) }),
        ...(expiryDate && { expiryDate: new Date(expiryDate) }),
        ...(active !== undefined && { active }),
      },
    });

    res.json({ success: true, data: coupon });
  } catch (error) {
    next(error);
  }
};

export const adminDeleteCoupon = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await prisma.coupon.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Coupon deleted.' });
  } catch (error) {
    next(error);
  }
};

// === ADMIN ANALYTICS ===
export const adminAnalytics = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [totalRevenue, totalUsers, totalBooks, totalOrders] = await Promise.all([
      prisma.order.aggregate({ _sum: { amount: true }, where: { status: 'COMPLETED' } }),
      prisma.user.count(),
      prisma.book.count(),
      prisma.order.count(),
    ]);

    // Monthly revenue data
    const now = new Date();
    const monthlyRevenue = [];
    for (let i = 5; i >= 0; i--) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
      const result = await prisma.order.aggregate({
        _sum: { amount: true },
        _count: true,
        where: { status: 'COMPLETED', createdAt: { gte: start, lte: end } },
      });
      monthlyRevenue.push({
        month: start.toLocaleString('default', { month: 'short' }),
        revenue: Number(result._sum.amount) || 0,
        orders: result._count,
      });
    }

    // Top selling books
    const topBooks = await prisma.orderItem.groupBy({
      by: ['bookId'],
      _count: true,
      orderBy: { _count: { bookId: 'desc' } },
      take: 5,
    });

    const topBookDetails = await prisma.book.findMany({
      where: { id: { in: topBooks.map((b: { bookId: string }) => b.bookId) } },
      select: { id: true, title: true, author: true, coverUrl: true },
    });

    res.json({
      success: true,
      data: {
        stats: {
          totalRevenue: Number(totalRevenue._sum.amount) || 0,
          totalUsers,
          totalBooks,
          totalOrders,
        },
        monthlyRevenue,
        topBooks: topBookDetails,
      },
    });
  } catch (error) {
    next(error);
  }
};
