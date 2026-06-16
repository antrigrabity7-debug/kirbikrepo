import { Response, NextFunction } from 'express';
import { prisma } from '../config/prisma.js';
import { AppError } from '../middleware/errorHandler.js';
import { AuthRequest } from '../middleware/auth.js';

export const getWishlist = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const wishlist = await prisma.wishlist.findMany({
      where: { userId: req.userId },
      include: {
        book: {
          include: { category: { select: { name: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, data: wishlist });
  } catch (error) {
    next(error);
  }
};

export const addToWishlist = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { bookId } = req.body;

    const book = await prisma.book.findUnique({ where: { id: bookId } });
    if (!book) throw new AppError('Book not found.', 404);

    const existing = await prisma.wishlist.findUnique({
      where: { userId_bookId: { userId: req.userId!, bookId } },
    });
    if (existing) throw new AppError('Book already in wishlist.', 400);

    const wishlist = await prisma.wishlist.create({
      data: { userId: req.userId!, bookId },
      include: { book: true },
    });

    res.status(201).json({ success: true, data: wishlist });
  } catch (error) {
    next(error);
  }
};

export const removeFromWishlist = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { bookId } = req.params;

    await prisma.wishlist.delete({
      where: { userId_bookId: { userId: req.userId!, bookId } },
    });

    res.json({ success: true, message: 'Removed from wishlist.' });
  } catch (error) {
    next(error);
  }
};
