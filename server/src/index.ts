
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import path from 'path';
import xssClean from 'xss-clean';
import { prisma } from './config/prisma.js';
import { errorHandler } from './middleware/errorHandler.js';
import { generalLimiter } from './middleware/rateLimiter.js';
import { authRoutes } from './routes/auth.routes.js';
import { bookRoutes } from './routes/book.routes.js';
import { categoryRoutes } from './routes/category.routes.js';
import { wishlistRoutes } from './routes/wishlist.routes.js';
import { orderRoutes } from './routes/order.routes.js';
import { paymentRoutes } from './routes/payment.routes.js';
import { adminRoutes } from './routes/admin.routes.js';
import { bannerRoutes } from './routes/banner.routes.js';
// Load server's own .env file (located at server/.env, one directory up from server/src/index.ts)
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://checkout.razorpay.com"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:", "blob:"],
      connectSrc: ["'self'", "https://api.razorpay.com"],
    },
  },
}));

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));

// Conditionally apply body parsers — skip for multipart/form-data
// (express.json and xss-clean consume the stream before multer can parse it,
// causing ERR_CONNECTION_ABORTED on file uploads)
const jsonParser = express.json({ limit: '10mb' });
const urlencodedParser = express.urlencoded({ extended: true, limit: '10mb' });
const xss = xssClean();

app.use((req, res, next) => {
  const ct = req.headers['content-type'] || '';
  if (ct.startsWith('multipart/form-data')) return next();
  jsonParser(req, res, (err) => {
    if (err) return next(err);
    urlencodedParser(req, res, (err2) => {
      if (err2) return next(err2);
      xss(req, res, next);
    });
  });
});

// Rate limiting
app.use('/api/', generalLimiter);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/banners', bannerRoutes);

// Dynamic XML Sitemap
app.get('/sitemap.xml', async (_req, res, next) => {
  try {
    const books = await prisma.book.findMany({
      where: { status: 'PUBLISHED' },
      select: { slug: true, updatedAt: true }
    });

    const bookUrls = books.map(book => `
  <url>
    <loc>https://kirbik.com/books/${book.slug}</loc>
    <lastmod>${book.updatedAt.toISOString().split('T')[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`).join('');

    const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://kirbik.com/</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://kirbik.com/books</loc>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://kirbik.com/categories</loc>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://kirbik.com/about</loc>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
  <url>
    <loc>https://kirbik.com/contact</loc>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
  <url>
    <loc>https://kirbik.com/privacy-policy</loc>
    <changefreq>monthly</changefreq>
    <priority>0.3</priority>
  </url>
  <url>
    <loc>https://kirbik.com/terms</loc>
    <changefreq>monthly</changefreq>
    <priority>0.3</priority>
  </url>
  <url>
    <loc>https://kirbik.com/disclaimer</loc>
    <changefreq>monthly</changefreq>
    <priority>0.3</priority>
  </url>${bookUrls}
</urlset>`;

    res.header('Content-Type', 'application/xml');
    res.send(sitemapXml);
  } catch (error) {
    next(error);
  }
});

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', message: 'ReadZoon API is running' });
});

// Error handler (must be last)
app.use(errorHandler);

/**
 * Self-healing startup migration.
 * Idempotently adds the BookLanguage enum and new Book columns if they
 * don't exist yet — so prisma db push is not required for existing deployments.
 */
async function runStartupMigrations() {
  try {
    // 1. Create BookLanguage enum (safe no-op if already exists)
    await prisma.$executeRawUnsafe(`
      DO $$ BEGIN
        CREATE TYPE "BookLanguage" AS ENUM ('ENGLISH', 'BENGALI', 'HINDI');
      EXCEPTION
        WHEN duplicate_object THEN NULL;
      END $$;
    `);

    // 2. Add coverUrl2 column if missing
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "Book" ADD COLUMN IF NOT EXISTS "coverUrl2" TEXT;
    `);

    // 3. Add coverUrl3 column if missing
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "Book" ADD COLUMN IF NOT EXISTS "coverUrl3" TEXT;
    `);

    // 4. Add language column if missing (uses enum, default ENGLISH)
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "Book"
        ADD COLUMN IF NOT EXISTS "language" "BookLanguage" NOT NULL DEFAULT 'ENGLISH';
    `);

    // 5. Add totalPages column if missing
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "Book"
        ADD COLUMN IF NOT EXISTS "totalPages" INTEGER NOT NULL DEFAULT 100;
    `);

    console.log('✅ Startup DB migration: schema is up to date.');
  } catch (err: any) {
    // Log but don't crash — the app may still work if columns already exist
    console.error('⚠️  Startup DB migration warning:', err?.message || err);
  }
}

const server = app.listen(PORT, async () => {
  console.log(`🚀 ReadZoon server running on http://localhost:${PORT}`);
  console.log(`📚 Environment: ${process.env.NODE_ENV || 'development'}`);
  await runStartupMigrations();
});

// Increase server timeout for large file uploads (PDF up to 50MB + R2 transfer)
server.timeout = 120000;       // 2 minutes
server.keepAliveTimeout = 65000; // slightly above typical load balancer 60s

export default app;

