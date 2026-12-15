export function sanitizeString(value, maxLength = 500) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .trim()
    .slice(0, maxLength);
}

export function validateEmail(email) {
  const cleaned = sanitizeString(email, 160).toLowerCase();
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(cleaned) ? cleaned : null;
}

export function validateMobile(mobile) {
  const digits = String(mobile || '').replace(/\D/g, '');
  // Accept 10-digit Indian mobile or 12-digit starting with 91
  if (digits.length === 10 && /^[6-9]\d{9}$/.test(digits)) {
    return digits;
  }
  if (digits.length === 12 && digits.startsWith('91') && /^[6-9]\d{9}$/.test(digits.slice(2))) {
    return digits.slice(2);
  }
  return null;
}

const ALLOWED_IMAGE_MIMES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const ALLOWED_DOC_MIMES = [...ALLOWED_IMAGE_MIMES, 'application/pdf'];

export function validateUploadedPayload(fileObj, { allowPdf = false, maxBytes = 2.5 * 1024 * 1024 } = {}) {
  if (!fileObj) return { valid: false, error: 'File is required.' };

  // Support either multer file object or validated base64 dataUrl payload
  if (typeof fileObj === 'string') {
    if (
      fileObj.startsWith('/uploads/') ||
      fileObj.startsWith('/images/') ||
      fileObj.startsWith('https://') ||
      fileObj.startsWith('data:image/svg+xml')
    ) {
      return { valid: true, value: fileObj };
    }
    const match = fileObj.match(/^data:([^;]+);base64,(.+)$/);
    if (!match) {
      return { valid: false, error: 'Invalid file format.' };
    }
    const mime = match[1].toLowerCase();
    const allowed = allowPdf ? ALLOWED_DOC_MIMES : ALLOWED_IMAGE_MIMES;
    if (!allowed.includes(mime)) {
      return { valid: false, error: `Unsupported file type (${mime}). Allowed: ${allowed.join(', ')}` };
    }
    const approxBytes = Math.ceil((match[2].length * 3) / 4);
    if (approxBytes > maxBytes) {
      return { valid: false, error: 'File exceeds maximum allowed size of 2.5 MB.' };
    }
    return { valid: true, value: fileObj, mime, size: approxBytes };
  }

  if (fileObj.mimetype) {
    const allowed = allowPdf ? ALLOWED_DOC_MIMES : ALLOWED_IMAGE_MIMES;
    if (!allowed.includes(fileObj.mimetype.toLowerCase())) {
      return { valid: false, error: 'Unsupported file type.' };
    }
    if (fileObj.size > maxBytes) {
      return { valid: false, error: 'File exceeds maximum allowed size of 2.5 MB.' };
    }
    return { valid: true, value: fileObj };
  }

  return { valid: false, error: 'Invalid upload payload.' };
}
