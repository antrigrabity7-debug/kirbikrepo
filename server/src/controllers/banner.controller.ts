import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma.js';
import { AppError } from '../middleware/errorHandler.js';
import { uploadFile, deleteFile } from '../utils/r2.js';

const MAX_BANNERS = 9;

// === GET ALL BANNERS ===
export const adminGetBanners = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const banners = await prisma.banner.findMany({
      orderBy: { sortOrder: 'asc' },
    });
    res.json({ success: true, data: banners });
  } catch (error) {
    next(error);
  }
};

// === CREATE BANNER ===
export const adminCreateBanner = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const count = await prisma.banner.count();
    if (count >= MAX_BANNERS) {
      throw new AppError(`Maximum of ${MAX_BANNERS} banners allowed.`, 400);
    }

    const { name, imageUrl: bodyImageUrl, buttonText, buttonLink, active, sortOrder } = req.body;

    if (!name) throw new AppError('Banner name is required.', 400);

    let imageUrl: string = bodyImageUrl || '';

    // Handle file upload
    const file = req.file as Express.Multer.File | undefined;
    if (file) {
      imageUrl = await uploadFile(file, 'banners');
    }

    if (!imageUrl) throw new AppError('Banner image is required.', 400);

    // Determine sort order: put at end if not specified
    const maxOrder = await prisma.banner.aggregate({ _max: { sortOrder: true } });
    const nextOrder = sortOrder !== undefined ? parseInt(sortOrder) : (maxOrder._max.sortOrder ?? -1) + 1;

    const banner = await prisma.banner.create({
      data: {
        name,
        imageUrl,
        buttonText: buttonText || null,
        buttonLink: buttonLink || null,
        active: active === 'false' || active === false ? false : true,
        sortOrder: nextOrder,
      },
    });

    res.status(201).json({ success: true, data: banner });
  } catch (error) {
    next(error);
  }
};

// === UPDATE BANNER ===
export const adminUpdateBanner = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const existing = await prisma.banner.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Banner not found.', 404);

    const { name, imageUrl: bodyImageUrl, buttonText, buttonLink, active, sortOrder } = req.body;

    let imageUrl = existing.imageUrl;

    // Replace image if a new file was uploaded
    const file = req.file as Express.Multer.File | undefined;
    if (file) {
      // Delete old image from R2
      if (existing.imageUrl) await deleteFile(existing.imageUrl);
      imageUrl = await uploadFile(file, 'banners');
    } else if (bodyImageUrl && bodyImageUrl !== existing.imageUrl) {
      imageUrl = bodyImageUrl;
    }

    const banner = await prisma.banner.update({
      where: { id: req.params.id },
      data: {
        ...(name && { name }),
        imageUrl,
        buttonText: buttonText !== undefined ? (buttonText || null) : existing.buttonText,
        buttonLink: buttonLink !== undefined ? (buttonLink || null) : existing.buttonLink,
        ...(active !== undefined && { active: active === 'false' || active === false ? false : true }),
        ...(sortOrder !== undefined && { sortOrder: parseInt(sortOrder) }),
      },
    });

    res.json({ success: true, data: banner });
  } catch (error) {
    next(error);
  }
};

// === DELETE BANNER ===
export const adminDeleteBanner = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const banner = await prisma.banner.findUnique({ where: { id: req.params.id } });
    if (!banner) throw new AppError('Banner not found.', 404);

    // Delete image from R2
    if (banner.imageUrl) await deleteFile(banner.imageUrl);

    await prisma.banner.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Banner deleted.' });
  } catch (error) {
    next(error);
  }
};

// === REORDER BANNERS (Drag & Drop) ===
export const adminReorderBanners = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { order } = req.body as { order: { id: string; sortOrder: number }[] };

    if (!Array.isArray(order)) throw new AppError('order must be an array.', 400);

    await Promise.all(
      order.map(({ id, sortOrder }) =>
        prisma.banner.update({ where: { id }, data: { sortOrder } })
      )
    );

    res.json({ success: true, message: 'Banners reordered.' });
  } catch (error) {
    next(error);
  }
};

// === GET PUBLIC ACTIVE BANNERS ===
export const getPublicBanners = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const banners = await prisma.banner.findMany({
      where: { active: true },
      orderBy: { sortOrder: 'asc' },
    });
    res.json({ success: true, data: banners });
  } catch (error) {
    next(error);
  }
};
