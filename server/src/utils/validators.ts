/**
 * Validation utilities for the ReadZoon API.
 * Provides input validation helpers for routes and controllers.
 */

/** UUID v4 regex pattern */
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Validate that a string is a valid UUID v4.
 * @param id - The string to validate
 * @returns true if the string is a valid UUID
 */
export const isValidUUID = (id: string): boolean => {
  return UUID_REGEX.test(id);
};

/**
 * Validate that a multer file is a valid PDF.
 * Checks both MIME type and file extension.
 * @param file - The multer file to validate
 * @returns true if the file is a valid PDF
 */
export const isValidPdfFile = (file: Express.Multer.File): boolean => {
  const validMimeTypes = ['application/pdf'];
  const validExtensions = ['.pdf'];
  const extension = file.originalname.toLowerCase().slice(file.originalname.lastIndexOf('.'));

  return validMimeTypes.includes(file.mimetype) && validExtensions.includes(extension);
};

/**
 * Validate that a multer file is a valid image.
 * @param file - The multer file to validate
 * @returns true if the file is a valid image
 */
export const isValidImageFile = (file: Express.Multer.File): boolean => {
  const validMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
  return validMimeTypes.includes(file.mimetype);
};

/**
 * Sanitize a string for safe use in filenames or display.
 * Removes special characters while preserving spaces and common punctuation.
 * @param input - The string to sanitize
 * @returns Sanitized string
 */
export const sanitizeString = (input: string): string => {
  return input.replace(/[<>:"\/\\|?*\x00-\x1f]/g, '').trim();
};
