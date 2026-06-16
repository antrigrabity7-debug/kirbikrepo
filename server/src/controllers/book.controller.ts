import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma.js';
import { AppError } from '../middleware/errorHandler.js';
import { AuthRequest } from '../middleware/auth.js';
import { generateViewSignedUrl, generateDownloadSignedUrl } from '../utils/r2.js';
import { isValidUUID } from '../utils/validators.js';
import https from 'https';

/**
 * GET /api/books
 * Public: List all published books with pagination, search, and filters.
 * SECURITY: Never exposes pdfKey in the response.
 */
export const getBooks = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      page = '1',
      limit = '12',
      category,
      author,
      minPrice,
      maxPrice,
      search,
      language,
      sort = 'createdAt',
      order = 'desc',
    } = req.query;

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const skip = (pageNum - 1) * limitNum;

    const where: any = { status: 'PUBLISHED' };

    if (category) where.category = { slug: category as string };
    if (author) where.author = { contains: author as string, mode: 'insensitive' };
    if (language && language !== 'ALL') {
      where.language = language as any;
    }
    if (search) {
      const searchTerms: any[] = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { author: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
      ];
      const matchedLanguage = ['ENGLISH', 'BENGALI', 'HINDI'].find(
        (l) => l.toLowerCase() === (search as string).toLowerCase() || (l === 'BENGALI' && (search as string).toLowerCase() === 'bangla')
      );
      if (matchedLanguage) {
        searchTerms.push({ language: matchedLanguage });
      }
      where.OR = searchTerms;
    }
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice as string);
      if (maxPrice) where.price.lte = parseFloat(maxPrice as string);
    }

    const [books, total] = await Promise.all([
      prisma.book.findMany({
        where,
        // SECURITY: Select only safe fields — never include pdfKey
        select: {
          id: true,
          title: true,
          slug: true,
          author: true,
          description: true,
          price: true,
          coverUrl: true,
          categoryId: true,
          status: true,
          language: true,
          totalPages: true,
          createdAt: true,
          updatedAt: true,
          category: { select: { name: true, slug: true } },
        },
        skip,
        take: limitNum,
        orderBy: { [sort as string]: order },
      }),
      prisma.book.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        books,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/books/:slug
 * Public: Get a single book by slug.
 * SECURITY: Never exposes pdfKey in the response.
 */
export const getBookBySlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const book = await prisma.book.findUnique({
      where: { slug: req.params.slug },
      select: {
        id: true,
        title: true,
        slug: true,
        author: true,
        description: true,
        price: true,
        coverUrl: true,
        categoryId: true,
        status: true,
        language: true,
        totalPages: true,
        createdAt: true,
        updatedAt: true,
        category: { select: { name: true, slug: true } },
      },
    });

    if (!book) {
      throw new AppError('Book not found.', 404);
    }

    res.json({ success: true, data: book });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/books/id/:id
 * Public: Get a single book by ID.
 * SECURITY: Never exposes pdfKey in the response.
 */
export const getBookById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    if (!isValidUUID(id)) {
      throw new AppError('Invalid book ID format.', 400);
    }

    const book = await prisma.book.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        slug: true,
        author: true,
        description: true,
        price: true,
        coverUrl: true,
        categoryId: true,
        status: true,
        language: true,
        totalPages: true,
        createdAt: true,
        updatedAt: true,
        category: { select: { name: true, slug: true } },
      },
    });

    if (!book) {
      throw new AppError('Book not found.', 404);
    }

    res.json({ success: true, data: book });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/books/search
 * Public: Quick search for books by title/author.
 * SECURITY: Never exposes pdfKey in the response.
 */
export const searchBooks = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.json({ success: true, data: [] });
    }

    const queryString = q as string;
    const terms = queryString.trim().split(/\s+/).filter(Boolean);

    // Build the query terms
    const orConditions: any[] = [
      { title: { contains: queryString, mode: 'insensitive' } },
      { author: { contains: queryString, mode: 'insensitive' } },
      { description: { contains: queryString, mode: 'insensitive' } },
      { category: { name: { contains: queryString, mode: 'insensitive' } } },
    ];

    // Add individual terms for broader search if there are multiple words
    if (terms.length > 1) {
      terms.forEach((term) => {
        orConditions.push({ title: { contains: term, mode: 'insensitive' } });
        orConditions.push({ author: { contains: term, mode: 'insensitive' } });
        orConditions.push({ description: { contains: term, mode: 'insensitive' } });
        orConditions.push({ category: { name: { contains: term, mode: 'insensitive' } } });
      });
    }

    // Match language
    const matchedLanguage = ['ENGLISH', 'BENGALI', 'HINDI'].find(
      (l) => l.toLowerCase() === queryString.toLowerCase() || (l === 'BENGALI' && queryString.toLowerCase() === 'bangla')
    );
    if (matchedLanguage) {
      orConditions.push({ language: matchedLanguage });
    }

    const books = await prisma.book.findMany({
      where: {
        status: 'PUBLISHED',
        OR: orConditions,
      },
      take: 20, // increased limit from 10 to 20 for better search availability
      select: { 
        id: true, 
        title: true, 
        slug: true, 
        author: true, 
        coverUrl: true, 
        price: true, 
        language: true, 
        totalPages: true,
        category: { select: { name: true, slug: true } }
      },
    });

    res.json({ success: true, data: books });
  } catch (error) {
    next(error);
  }
};

/**
 * Helper: Verify that a user has purchased and completed payment for a book.
 * Returns true if the user has at least one COMPLETED order containing this book.
 */
const verifyPurchase = async (userId: string, bookId: string): Promise<boolean> => {
  const purchasedOrder = await prisma.order.findFirst({
    where: {
      userId,
      status: 'COMPLETED',
      orderItems: {
        some: { bookId },
      },
    },
    select: { id: true },
  });

  return !!purchasedOrder;
};

/**
 * GET /api/books/:id/view
 * Protected: Generate a signed URL for viewing a PDF in the browser.
 *
 * SECURITY:
 * - Requires JWT authentication
 * - Verifies user has purchased this book (COMPLETED order)
 * - Signed URL expires in 5 minutes (300 seconds)
 * - pdfKey is never exposed to the client
 * - Content-Disposition: inline (browser displays the PDF)
 */
export const getBookViewUrl = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    if (!isValidUUID(id)) {
      throw new AppError('Invalid book ID format.', 400);
    }

    // Step 1: Verify book exists and has a PDF
    const book = await prisma.book.findUnique({
      where: { id },
      select: { id: true, title: true, pdfKey: true, price: true },
    });

    if (!book) {
      throw new AppError('Book not found.', 404);
    }

    if (!book.pdfKey) {
      throw new AppError('PDF not available for this book.', 404);
    }

    // Step 2: Verify authentication
    const userId = req.userId;
    if (!userId) {
      throw new AppError('Authentication required.', 401);
    }

    // SECURITY: Verify user has purchased this book (or is Admin / book is free)
    if (req.userRole !== 'ADMIN' && Number(book.price) > 0) {
      const purchased = await verifyPurchase(userId, id);
      if (!purchased) {
        throw new AppError('You must purchase this book to view it.', 403);
      }
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true },
    });

    if (!user) {
      throw new AppError('User not found.', 404);
    }

    // Step 3: Fetch reading progress and bookmarks
    const progress = await prisma.readingProgress.findUnique({
      where: {
        userId_bookId: {
          userId,
          bookId: id,
        },
      },
      select: { lastPage: true },
    });

    const bookmarks = await prisma.bookmark.findMany({
      where: {
        userId,
        bookId: id,
      },
      select: { pageNumber: true },
      orderBy: { pageNumber: 'asc' },
    });

    // Step 4: Generate signed URL (5 minute expiry, inline display)
    const signedUrl = await generateViewSignedUrl(book.pdfKey);

    res.json({
      success: true,
      data: {
        signedUrl,
        expiresIn: 300, // 5 minutes
        bookTitle: book.title,
        userEmail: user.email,
        lastPage: progress?.lastPage || 1,
        bookmarks: bookmarks.map((b) => b.pageNumber),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/books/:id/download
 * Protected: Generate a signed URL for downloading a PDF.
 *
 * SECURITY:
 * - Requires JWT authentication
 * - Verifies user has purchased this book (COMPLETED order)
 * - Signed URL expires in 5 minutes (300 seconds)
 * - pdfKey is never exposed to the client
 * - Content-Disposition: attachment (forces download)
 */
export const getBookDownloadUrl = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    if (!isValidUUID(id)) {
      throw new AppError('Invalid book ID format.', 400);
    }

    // Step 1: Verify book exists and has a PDF
    const book = await prisma.book.findUnique({
      where: { id },
      select: { id: true, title: true, pdfKey: true, price: true },
    });

    if (!book) {
      throw new AppError('Book not found.', 404);
    }

    if (!book.pdfKey) {
      throw new AppError('PDF not available for this book.', 404);
    }

    // Step 2: Verify authentication
    const userId = req.userId;
    if (!userId) {
      throw new AppError('Authentication required.', 401);
    }

    // SECURITY: Verify user has purchased this book (or is Admin / book is free)
    if (req.userRole !== 'ADMIN' && Number(book.price) > 0) {
      const purchased = await verifyPurchase(userId, id);
      if (!purchased) {
        throw new AppError('You must purchase this book to download it.', 403);
      }
    }

    // Step 3: Generate signed URL (5 minute expiry, forced download)
    const signedUrl = await generateDownloadSignedUrl(book.pdfKey, book.title);

    res.json({
      success: true,
      data: {
        signedUrl,
        expiresIn: 300, // 5 minutes
        filename: `${book.title.replace(/[^a-zA-Z0-9._-]/g, '_')}.pdf`,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/books/:id/progress
 * Protected: Save last read page for a book.
 */
export const saveBookProgress = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id: bookId } = req.params;
    const userId = req.userId;

    if (!userId) {
      throw new AppError('Authentication required.', 401);
    }

    if (!isValidUUID(bookId)) {
      throw new AppError('Invalid book ID format.', 400);
    }

    // xss-clean middleware may coerce numbers to strings — parse defensively
    const lastPage = typeof req.body.lastPage === 'string'
      ? parseInt(req.body.lastPage, 10)
      : req.body.lastPage;

    if (!lastPage || typeof lastPage !== 'number' || isNaN(lastPage) || lastPage < 1) {
      throw new AppError('Invalid lastPage. Must be a positive integer.', 400);
    }

    const progress = await prisma.readingProgress.upsert({
      where: {
        userId_bookId: {
          userId,
          bookId,
        },
      },
      update: {
        lastPage,
      },
      create: {
        userId,
        bookId,
        lastPage,
      },
    });

    res.json({
      success: true,
      message: 'Reading progress saved successfully.',
      data: progress,
    });
  } catch (error: any) {
    // Log detailed Prisma / DB errors in development for easier debugging
    if (error?.code) {
      console.error(`[saveBookProgress] Prisma error code=${error.code}, meta=`, error.meta, 'message=', error.message);
    }
    next(error);
  }
};

/**
 * POST /api/books/:id/bookmarks
 * Protected: Add bookmark for a specific page.
 */
export const addBookBookmark = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id: bookId } = req.params;
    const { pageNumber } = req.body;
    const userId = req.userId;

    if (!userId) {
      throw new AppError('Authentication required.', 401);
    }
    if (!pageNumber || typeof pageNumber !== 'number' || pageNumber < 1) {
      throw new AppError('Invalid pageNumber. Must be a positive integer.', 400);
    }

    const bookmark = await prisma.bookmark.upsert({
      where: {
        userId_bookId_pageNumber: {
          userId,
          bookId,
          pageNumber,
        },
      },
      update: {}, // if exists, keep as is
      create: {
        userId,
        bookId,
        pageNumber,
      },
    });

    res.json({
      success: true,
      message: 'Bookmark added successfully.',
      data: bookmark,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/books/:id/bookmarks/:pageNumber
 * Protected: Delete bookmark for a specific page.
 */
export const deleteBookBookmark = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id: bookId, pageNumber } = req.params;
    const userId = req.userId;
    const pageNum = parseInt(pageNumber, 10);

    if (!userId) {
      throw new AppError('Authentication required.', 401);
    }
    if (isNaN(pageNum) || pageNum < 1) {
      throw new AppError('Invalid pageNumber. Must be a positive integer.', 400);
    }

    await prisma.bookmark.delete({
      where: {
        userId_bookId_pageNumber: {
          userId,
          bookId,
          pageNumber: pageNum,
        },
      },
    });

    res.json({
      success: true,
      message: 'Bookmark removed successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/books/:id/bookmarks
 * Protected: Retrieve all bookmarks for a book.
 */
export const getBookBookmarks = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id: bookId } = req.params;
    const userId = req.userId;

    if (!userId) {
      throw new AppError('Authentication required.', 401);
    }

    const bookmarks = await prisma.bookmark.findMany({
      where: {
        userId,
        bookId,
      },
      orderBy: {
        pageNumber: 'asc',
      },
    });

    res.json({
      success: true,
      data: bookmarks,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/books/:id/pdf-proxy
 * Protected: Stream PDF from cloud bucket to client to bypass browser CORS block.
 */
export const proxyBookPdf = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    if (!isValidUUID(id)) {
      throw new AppError('Invalid book ID format.', 400);
    }

    // Step 1: Verify book exists and has a PDF
    const book = await prisma.book.findUnique({
      where: { id },
      select: { id: true, pdfKey: true, price: true },
    });

    if (!book) {
      throw new AppError('Book not found.', 404);
    }

    if (!book.pdfKey) {
      throw new AppError('PDF not available for this book.', 404);
    }

    // Step 2: Verify user authentication
    const userId = req.userId;
    if (!userId) {
      throw new AppError('Authentication required.', 401);
    }

    // SECURITY: Verify user has purchased this book (or is Admin / book is free)
    if (req.userRole !== 'ADMIN' && Number(book.price) > 0) {
      const purchased = await verifyPurchase(userId, id);
      if (!purchased) {
        throw new AppError('You must purchase this book to access its stream.', 403);
      }
    }

    // Step 3: Generate the signed URL internally
    const signedUrl = await generateViewSignedUrl(book.pdfKey);

    // Step 4: Stream PDF contents directly from Cloudflare R2/S3
    https.get(signedUrl, (streamRes) => {
      if (streamRes.statusCode && streamRes.statusCode >= 400) {
        return next(new AppError('Failed to fetch file stream from cloud storage.', 502));
      }

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline');
      if (streamRes.headers['content-length']) {
        res.setHeader('Content-Length', streamRes.headers['content-length']);
      }

      streamRes.pipe(res);
    }).on('error', (err) => {
      next(err);
    });
  } catch (error) {
    next(error);
  }
};
