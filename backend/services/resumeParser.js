import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';

const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.txt', '.md'];

export function validateResumeFile(file) {
  if (!file) return { valid: false, reason: 'No resume file provided.' };
  const lower = (file.originalname || '').toLowerCase();
  const hasAllowedExt = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
  if (!hasAllowedExt) {
    return {
      valid: false,
      reason: 'Unsupported file format. Upload a .pdf, .docx, .txt, or .md resume file (max 5 MB).',
    };
  }
  return { valid: true };
}

export async function extractResumeText(file) {
  const lower = (file.originalname || '').toLowerCase();
  if (lower.endsWith('.pdf')) {
    const parsed = await pdfParse(file.buffer);
    return (parsed.text || '').replace(/\s+/g, ' ').trim();
  }
  if (lower.endsWith('.docx')) {
    const result = await mammoth.extractRawText({ buffer: file.buffer });
    return (result.value || '').replace(/\s+/g, ' ').trim();
  }
  return file.buffer.toString('utf8').replace(/\s+/g, ' ').trim();
}
