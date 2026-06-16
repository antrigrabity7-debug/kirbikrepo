import { Router } from 'express';
import { verifyAccessToken } from '../middleware/auth.js';
import {
  getBooks,
  getBookBySlug,
  getBookById,
  searchBooks,
  getBookViewUrl,
  getBookDownloadUrl,
  saveBookProgress,
  addBookBookmark,
  deleteBookBookmark,
  getBookBookmarks,
  proxyBookPdf,
} from '../controllers/book.controller.js';

const router = Router();

// === PUBLIC ROUTES (no auth required) ===

// List all published books with pagination, search, filters
router.get('/', getBooks);

// Quick search for books
router.get('/search', searchBooks);

// Get a single book by ID (public metadata only — no pdfKey)
router.get('/id/:id', getBookById);

// === PROTECTED ROUTES (JWT auth required) ===

// Generate signed URL for viewing PDF in browser (5 min expiry)
// Requires: authenticated user + completed purchase
router.get('/:id/view', verifyAccessToken, getBookViewUrl);

// Generate signed URL for downloading PDF (5 min expiry, forced attachment)
// Requires: authenticated user + completed purchase
router.get('/:id/download', verifyAccessToken, getBookDownloadUrl);

// Save book reading progress
router.post('/:id/progress', verifyAccessToken, saveBookProgress);

// Bookmarks routes
router.get('/:id/bookmarks', verifyAccessToken, getBookBookmarks);
router.post('/:id/bookmarks', verifyAccessToken, addBookBookmark);
router.delete('/:id/bookmarks/:pageNumber', verifyAccessToken, deleteBookBookmark);

// PDF streaming proxy to bypass browser CORS block
router.get('/:id/pdf-proxy', verifyAccessToken, proxyBookPdf);

// Get a single book by slug (public metadata only — no pdfKey)
// NOTE: This must be LAST because :slug is a catch-all param
router.get('/:slug', getBookBySlug);

export { router as bookRoutes };
