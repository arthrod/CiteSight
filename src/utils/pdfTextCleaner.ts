/**
 * PDF Text Cleaning Utilities
 * Cleans extracted PDF text to remove metadata, headers, footers, and formatting artifacts
 */

/**
 * Clean extracted PDF text for citation validation
 * Removes common PDF artifacts, headers, footers, and metadata
 */
export function cleanPdfText(text: string): string {
  if (!text || typeof text !== 'string') {
    return '';
  }

  let cleaned = text;

  // Remove court filing system metadata (e.g., "Case 1:22-cv-01461-PKC Document 21 Filed 03/01/23 Page 1 of 10")
  cleaned = cleaned.replace(/Case\s+\d+:\d+-[a-z]+-\d+-[A-Z]+\s+Document\s+\d+\s+Filed\s+\d{2}\/\d{2}\/\d{2}\s+Page\s+\d+\s+of\s+\d+/gi, '');
  
  // Remove PACER/ECF headers
  cleaned = cleaned.replace(/PACER\s+Service\s+Center/gi, '');
  cleaned = cleaned.replace(/Electronic\s+Case\s+Filing/gi, '');
  
  // Remove page numbers (standalone numbers on their own line)
  cleaned = cleaned.replace(/^\s*\d+\s*$/gm, '');
  
  // Remove "Page X of Y" patterns
  cleaned = cleaned.replace(/Page\s+\d+\s+of\s+\d+/gi, '');
  
  // Remove excessive whitespace and blank lines
  cleaned = cleaned.replace(/\n\s*\n\s*\n/g, '\n\n'); // Max 2 consecutive newlines
  cleaned = cleaned.replace(/[ \t]+/g, ' '); // Multiple spaces to single space
  
  // Remove lines that are just dashes or underscores (dividers)
  cleaned = cleaned.replace(/^[\s-_]+$/gm, '');
  
  // Remove common footer patterns
  cleaned = cleaned.replace(/^\s*-\s*\d+\s*-\s*$/gm, ''); // "- 1 -" style page numbers
  
  // Trim each line
  cleaned = cleaned.split('\n').map(line => line.trim()).join('\n');
  
  // Remove leading/trailing whitespace
  cleaned = cleaned.trim();
  
  return cleaned;
}

/**
 * Extract the main body text from a court filing
 * Attempts to identify and extract just the substantive content
 */
export function extractMainContent(text: string): string {
  const cleaned = cleanPdfText(text);
  
  // Try to find where the actual content starts (after headers/captions)
  const lines = cleaned.split('\n');
  let contentStartIndex = 0;
  
  // Skip past common header sections
  for (let i = 0; i < Math.min(lines.length, 50); i++) {
    const line = lines[i].toLowerCase();
    
    // Look for indicators that content is starting
    if (
      line.includes('memorandum') ||
      line.includes('brief') ||
      line.includes('introduction') ||
      line.includes('background') ||
      line.includes('argument') ||
      line.includes('statement of') ||
      /^i+\.\s/.test(line) || // Roman numerals (I., II., etc.)
      /^\d+\.\s/.test(line)    // Numbered sections (1., 2., etc.)
    ) {
      contentStartIndex = i;
      break;
    }
  }
  
  // Return content from the identified start point
  return lines.slice(contentStartIndex).join('\n').trim();
}

/**
 * Get statistics about the cleaned text
 */
export function getCleanedTextStats(originalText: string, cleanedText: string) {
  return {
    originalLength: originalText.length,
    cleanedLength: cleanedText.length,
    removedCharacters: originalText.length - cleanedText.length,
    removalPercentage: Math.round(((originalText.length - cleanedText.length) / originalText.length) * 100),
    originalLines: originalText.split('\n').length,
    cleanedLines: cleanedText.split('\n').length,
  };
}

/**
 * Check if text appears to be mostly metadata/headers
 */
export function isLikelyMetadataOnly(text: string): boolean {
  const lines = text.split('\n').filter(line => line.trim().length > 0);
  
  if (lines.length === 0) return true;
  
  // Count how many lines are metadata
  let metadataLines = 0;
  
  for (const line of lines) {
    if (
      /Case\s+\d+:\d+-[a-z]+-\d+/i.test(line) ||
      /Document\s+\d+\s+Filed/i.test(line) ||
      /Page\s+\d+\s+of\s+\d+/i.test(line) ||
      /^\s*\d+\s*$/.test(line)
    ) {
      metadataLines++;
    }
  }
  
  // If more than 70% of lines are metadata, it's likely metadata-only
  return (metadataLines / lines.length) > 0.7;
}
