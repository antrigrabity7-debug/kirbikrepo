import { Response, NextFunction } from 'express';
import { prisma } from '../config/prisma.js';
import { AppError } from '../middleware/errorHandler.js';
import { AuthRequest } from '../middleware/auth.js';

export const getOrders = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.userId },
      include: {
        orderItems: {
          include: {
            book: {
              select: {
                id: true,
                slug: true,
                title: true,
                coverUrl: true,
                author: true,
                language: true,
                totalPages: true,
                readingProgress: {
                  where: { userId: req.userId },
                  select: { lastPage: true },
                },
              },
            },
          },
        },
        coupon: { select: { code: true, discount: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const order = await prisma.order.findFirst({
      where: { id: req.params.id, userId: req.userId },
      include: {
        orderItems: { include: { book: true } },
        coupon: true,
      },
    });
    if (!order) throw new AppError('Order not found.', 404);
    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

export const addToLibrary = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { bookId } = req.body;
    if (!bookId) {
      throw new AppError('Book ID is required.', 400);
    }

    const book = await prisma.book.findUnique({ where: { id: bookId } });
    if (!book) {
      throw new AppError('Book not found.', 404);
    }

    // SECURITY: Block non-admins from adding paid books to library for free
    if (Number(book.price) > 0 && req.userRole !== 'ADMIN') {
      throw new AppError('This is a paid book. You must purchase it first.', 400);
    }

    // Check if already in library (COMPLETED order item exists)
    const existing = await prisma.orderItem.findFirst({
      where: {
        bookId,
        order: {
          userId: req.userId!,
          status: 'COMPLETED',
        },
      },
    });

    if (existing) {
      return res.status(200).json({ success: true, message: 'Book is already in your library.' });
    }

    const order = await prisma.order.create({
      data: {
        userId: req.userId!,
        amount: book.price,
        status: 'COMPLETED',
        orderItems: {
          create: { bookId },
        },
      },
      include: {
        orderItems: {
          include: { book: true },
        },
      },
    });

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

