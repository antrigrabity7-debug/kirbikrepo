import { Response, NextFunction } from 'express';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { Book } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';
import { AuthRequest } from '../middleware/auth.js';

const razorpay = new Razorpay({
  key_id: env.RAZORPAY_KEY_ID,
  key_secret: env.RAZORPAY_KEY_SECRET,
});

export const createOrder = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { bookIds, couponCode } = req.body;

    if (!bookIds || !Array.isArray(bookIds) || bookIds.length === 0) {
      throw new AppError('At least one book is required.', 400);
    }

    const books = await prisma.book.findMany({
      where: { id: { in: bookIds }, status: 'PUBLISHED' },
    });

    if (books.length !== bookIds.length) {
      throw new AppError('One or more books not found or not available.', 400);
    }

    let totalAmount = books.reduce((sum: number, book: Book) => sum + Number(book.price), 0);
    let couponId: string | undefined;

    if (couponCode) {
      const coupon = await prisma.coupon.findFirst({
        where: { code: couponCode, active: true, expiryDate: { gte: new Date() } },
      });
      if (coupon) {
        totalAmount -= Number(coupon.discount);
        couponId = coupon.id;
      }
    }

    totalAmount = Math.max(0, totalAmount);
    const amountInPaise = Math.round(totalAmount * 100);

    const rpOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: `order_${Date.now()}`,
    });

    res.json({
      success: true,
      data: {
        razorpayOrderId: rpOrder.id,
        amount: rpOrder.amount,
        currency: rpOrder.currency,
        keyId: env.RAZORPAY_KEY_ID,
        couponId,
        totalAmount,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const verifyPayment = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      bookIds,
      couponId,
    } = req.body;

    const sign = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
      .update(sign)
      .digest('hex');

    if (expectedSign !== razorpay_signature) {
      throw new AppError('Payment verification failed. Invalid signature.', 400);
    }

    const books = await prisma.book.findMany({
      where: { id: { in: bookIds } },
    });

    const totalAmount = books.reduce((sum: number, book: Book) => sum + Number(book.price), 0);

    const order = await prisma.order.create({
      data: {
        userId: req.userId!,
        amount: totalAmount,
        status: 'COMPLETED',
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        couponId: couponId || null,
        orderItems: {
          create: bookIds.map((bookId: string) => ({ bookId })),
        },
      },
      include: { orderItems: { include: { book: true } } },
    });

    res.json({
      success: true,
      message: 'Payment verified. Order created.',
      data: order,
    });
  } catch (error) {
    next(error);
  }
};
