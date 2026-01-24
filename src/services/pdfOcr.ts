/**
 * PDF OCR Service
 * Handles PDF text extraction via LlamaParse cloud API
 *
 * Requires VITE_LLAMA_CLOUD_API_KEY environment variable to be set.
 * If not configured, gracefully degrades with informative error.
 */

import { logger } from '@/utils/logger';

export interface OcrResult {
  text: string;
  filename: string;
  size: number;
  characterCount: number;
  method?: 'llama_parse';
}

export interface OcrError {
  error: string;
}

// LlamaParse API configuration
// Use nginx proxy to bypass CORS (proxies to api.cloud.llamaindex.ai)
const LLAMA_PARSE_BASE_URL = '/api/llamaparse';
const POLL_INTERVAL_MS = 2000;
const MAX_POLL_ATTEMPTS = 30; // 60 seconds max

interface LlamaParseUploadResponse {
  id: string;
  status: string;
}

interface LlamaParsePageText {
  page_number: number;
  text: string;
}

interface LlamaParseJobResponse {
  job: { id: string; status: string; error_message?: string };
  text?: string | string[] | { pages: LlamaParsePageText[] };
}

/**
 * Get the LlamaParse API key from environment
 * Returns null if not configured
 */
function getLlamaCloudApiKey(): string | null {
  const apiKey = import.meta.env.VITE_LLAMA_CLOUD_API_KEY;
  if (!apiKey || apiKey === 'your_llama_cloud_api_key_here') {
    return null;
  }
  return apiKey;
}

/**
 * Check if LlamaParse is configured and available
 */
export function isLlamaParseConfigured(): boolean {
  return getLlamaCloudApiKey() !== null;
}

/**
 * Upload a file to LlamaParse for processing
 * @returns Job ID for polling
 */
async function uploadToLlamaParse(file: File, apiKey: string): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('configuration', JSON.stringify({
    tier: 'cost_effective',
    version: 'latest'
  }));

  const response = await fetch(`${LLAMA_PARSE_BASE_URL}/upload`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`
    },
    body: formData
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Invalid LlamaParse API key. Check your VITE_LLAMA_CLOUD_API_KEY.');
    }
    if (response.status === 429) {
      throw new Error('LlamaParse rate limit exceeded. Free tier allows 1000 pages/day. Upgrade at cloud.llamaindex.ai or paste text manually.');
    }
    throw new Error(`LlamaParse upload failed: ${response.statusText}`);
  }

  const data: LlamaParseUploadResponse = await response.json();
  return data.id;
}

/**
 * Poll LlamaParse for job completion and retrieve text
 * @returns Extracted text content
 */
async function pollForResult(jobId: string, apiKey: string): Promise<string> {
  for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt++) {
    const response = await fetch(`${LLAMA_PARSE_BASE_URL}/${jobId}?expand=text`, {
      headers: {
        'Authorization': `Bearer ${apiKey}`
      }
    });

    if (!response.ok) {
      throw new Error(`LlamaParse status check failed: ${response.statusText}`);
    }

    const data: LlamaParseJobResponse = await response.json();

    switch (data.job.status) {
      case 'COMPLETED':
        if (!data.text) {
          throw new Error('LlamaParse returned no text content');
        }
        // Handle text in various formats:
        // - string: direct text
        // - string[]: array of page texts
        // - { pages: [{ page_number, text }] }: paginated response
        let extractedText: string;
        if (typeof data.text === 'string') {
          extractedText = data.text;
        } else if (Array.isArray(data.text)) {
          extractedText = data.text.join('\n\n');
        } else if (data.text.pages && Array.isArray(data.text.pages)) {
          extractedText = data.text.pages
            .sort((a, b) => a.page_number - b.page_number)
            .map(p => p.text)
            .join('\n\n');
        } else {
          throw new Error('LlamaParse returned unexpected text format');
        }
        return extractedText;
      case 'FAILED':
        throw new Error('PDF parsing failed. Try a different file or paste text manually.');
      case 'CANCELLED':
        throw new Error('PDF parsing was cancelled.');
      case 'PENDING':
      case 'RUNNING':
        await new Promise(resolve => setTimeout(resolve, POLL_INTERVAL_MS));
        break;
      default:
        throw new Error(`Unknown job status: ${data.job.status}`);
    }
  }

  throw new Error('PDF parsing timed out. The document may be too large. Try a smaller file or paste text manually.');
}

/**
 * Extract text from a PDF file using LlamaParse
 *
 * LlamaParse handles both text-based and scanned PDFs in a single API call.
 *
 * Requires VITE_LLAMA_CLOUD_API_KEY environment variable.
 * If not configured, throws an error with setup instructions.
 *
 * @param file - PDF file to process
 * @returns Extracted text and metadata
 * @throws Error - If LlamaParse not configured or extraction fails
 */
export async function extractTextFromPdf(file: File): Promise<OcrResult> {
  // Validate file type
  if (file.type !== 'application/pdf') {
    throw new Error('File must be a PDF');
  }

  // Validate file size (10MB limit)
  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
  if (file.size > MAX_FILE_SIZE) {
    throw new Error('File size exceeds 10MB limit');
  }

  // Check if LlamaParse is configured
  const apiKey = getLlamaCloudApiKey();
  if (!apiKey) {
    logger.warn('LlamaParse API key not configured. Set VITE_LLAMA_CLOUD_API_KEY environment variable.');
    throw new Error(
      'PDF extraction service is not configured. Please paste your text directly, or configure LlamaParse by setting VITE_LLAMA_CLOUD_API_KEY in your environment. Get your API key from https://cloud.llamaindex.ai'
    );
  }

  logger.info(`Processing PDF: ${file.name} (${file.size} bytes)`);

  try {
    // Upload file and get job ID
    const jobId = await uploadToLlamaParse(file, apiKey);
    logger.info(`LlamaParse job created: ${jobId}`);

    // Poll for completion
    const text = await pollForResult(jobId, apiKey);
    logger.info(`LlamaParse extraction successful: ${text.length} characters`);

    return {
      text,
      filename: file.name,
      size: file.size,
      characterCount: text.length,
      method: 'llama_parse',
    };
  } catch (error) {
    logger.error('LlamaParse extraction failed:', error);
    throw error;
  }
}

/**
 * Validate if a file is a valid PDF
 * @param file - File to validate
 * @returns True if valid PDF
 */
export function isValidPdf(file: File): boolean {
  return file.type === 'application/pdf';
}

/**
 * Format file size for display
 * @param bytes - File size in bytes
 * @returns Formatted string (e.g., "2.5 MB")
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}
