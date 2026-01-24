/**
 * Text preprocessing utilities for handling Unicode characters
 * that may cause issues with the CourtListener API
 */

export interface TextProcessingResult {
  cleanedText: string;
  originalText: string;
  hasChanges: boolean;
  characterCount: number;
  nonAsciiCount: number;
}

export interface TextProcessingOptions {
  maxSizeBytes?: number;
  maxCharacters?: number;
  preserveFormatting?: boolean;
}

/**
 * Converts problematic Unicode characters to ASCII-safe equivalents
 * Combines comprehensive character mapping with normalization
 */
export function toAsciiSafe(input: string, options: TextProcessingOptions = {}): string {
  const { 
    maxSizeBytes = 5 * 1024 * 1024, 
    maxCharacters = 64000, 
    preserveFormatting = true 
  } = options;
  
  // Check character limit first (CourtListener API limit)
  if (input.length > maxCharacters) {
    throw new Error(`Input contains ${input.length.toLocaleString()} characters, but the maximum allowed is ${maxCharacters.toLocaleString()} characters. Please reduce your text length.`);
  }
  
  // Check size limit
  const inputSizeBytes = new TextEncoder().encode(input).length;
  if (inputSizeBytes > maxSizeBytes) {
    throw new Error(`Input size (${inputSizeBytes} bytes) exceeds limit (${maxSizeBytes} bytes)`);
  }

  // Comprehensive character replacements
  const replacements: Record<string, string> = {
    // Smart quotes
    '\u2018': "'", '\u2019': "'", '\u201c': '"', '\u201d': '"',
    '\u2039': '<', '\u203a': '>',
    
    // Dashes and hyphens
    '\u2013': '-', '\u2014': '-', '\u2212': '-', '\u2010': '-',
    '\u2011': '-', '\u2012': '-', '\u2015': '-',
    
    // All Unicode whitespace characters to regular space
    '\u00a0': ' ', // Non-breaking space (most common culprit)
    '\u1680': ' ', // Ogham space mark
    '\u2000': ' ', // En quad
    '\u2001': ' ', // Em quad
    '\u2002': ' ', // En space
    '\u2003': ' ', // Em space
    '\u2004': ' ', // Three-per-em space
    '\u2005': ' ', // Four-per-em space
    '\u2006': ' ', // Six-per-em space
    '\u2007': ' ', // Figure space
    '\u2008': ' ', // Punctuation space
    '\u2009': ' ', // Thin space
    '\u200a': ' ', // Hair space
    '\u200b': '', // Zero width space
    '\u200c': '', // Zero width non-joiner
    '\u200d': '', // Zero width joiner
    '\u2028': '\n', // Line separator
    '\u2029': '\n', // Paragraph separator
    '\u202f': ' ', // Narrow no-break space
    '\u205f': ' ', // Medium mathematical space
    '\u3000': ' ', // Ideographic space
    '\ufeff': '', // Zero width no-break space (BOM)
    
    // Special symbols
    '\u2026': '...', '\u2122': '(TM)', '\u00ae': '(R)', '\u00a9': '(C)',
    '\u2020': '+', '\u2021': '++', '\u00b0': ' degrees',
    
    // Superscripts and subscripts
    '\u00b9': '1', '\u00b2': '2', '\u00b3': '3', '\u2070': '0',
    '\u2074': '4', '\u2075': '5', '\u2076': '6', '\u2077': '7',
    '\u2078': '8', '\u2079': '9', '\u207a': '+', '\u207b': '-',
    '\u2080': '0', '\u2081': '1', '\u2082': '2', '\u2083': '3',
    '\u2084': '4', '\u2085': '5', '\u2086': '6', '\u2087': '7',
    '\u2088': '8', '\u2089': '9',
    
    // Accented characters - lowercase
    '\u00e0': 'a', '\u00e1': 'a', '\u00e2': 'a', '\u00e3': 'a',
    '\u00e4': 'a', '\u00e5': 'a', '\u0101': 'a', '\u0103': 'a',
    '\u0105': 'a', '\u00e6': 'ae',
    '\u00e8': 'e', '\u00e9': 'e', '\u00ea': 'e', '\u00eb': 'e',
    '\u0113': 'e', '\u0115': 'e', '\u0117': 'e', '\u0119': 'e',
    '\u00ec': 'i', '\u00ed': 'i', '\u00ee': 'i', '\u00ef': 'i',
    '\u012b': 'i', '\u012d': 'i', '\u012f': 'i',
    '\u00f2': 'o', '\u00f3': 'o', '\u00f4': 'o', '\u00f5': 'o',
    '\u00f6': 'o', '\u00f8': 'o', '\u014d': 'o', '\u014f': 'o',
    '\u0151': 'o', '\u0153': 'oe',
    '\u00f9': 'u', '\u00fa': 'u', '\u00fb': 'u', '\u00fc': 'u',
    '\u016b': 'u', '\u016d': 'u', '\u016f': 'u', '\u0171': 'u',
    '\u0173': 'u',
    '\u00f1': 'n', '\u0144': 'n', '\u0146': 'n', '\u0148': 'n',
    '\u00e7': 'c', '\u0107': 'c', '\u0109': 'c', '\u010b': 'c',
    '\u010d': 'c',
    '\u00df': 'ss', '\u00fd': 'y', '\u00ff': 'y',
    
    // Accented characters - uppercase
    '\u00c0': 'A', '\u00c1': 'A', '\u00c2': 'A', '\u00c3': 'A',
    '\u00c4': 'A', '\u00c5': 'A', '\u0100': 'A', '\u0102': 'A',
    '\u0104': 'A', '\u00c6': 'AE',
    '\u00c8': 'E', '\u00c9': 'E', '\u00ca': 'E', '\u00cb': 'E',
    '\u0112': 'E', '\u0114': 'E', '\u0116': 'E', '\u0118': 'E',
    '\u00cc': 'I', '\u00cd': 'I', '\u00ce': 'I', '\u00cf': 'I',
    '\u012a': 'I', '\u012c': 'I', '\u012e': 'I',
    '\u00d2': 'O', '\u00d3': 'O', '\u00d4': 'O', '\u00d5': 'O',
    '\u00d6': 'O', '\u00d8': 'O', '\u014c': 'O', '\u014e': 'O',
    '\u0150': 'O', '\u0152': 'OE',
    '\u00d9': 'U', '\u00da': 'U', '\u00db': 'U', '\u00dc': 'U',
    '\u016a': 'U', '\u016c': 'U', '\u016e': 'U', '\u0170': 'U',
    '\u0172': 'U',
    '\u00d1': 'N', '\u0143': 'N', '\u0145': 'N', '\u0147': 'N',
    '\u00c7': 'C', '\u0106': 'C', '\u0108': 'C', '\u010a': 'C',
    '\u010c': 'C',
    '\u00dd': 'Y', '\u0178': 'Y'
  };

  // Apply NFKC normalization first
  let processed = input.normalize('NFKC');
  
  // Apply character replacements
  for (const [unicode, replacement] of Object.entries(replacements)) {
    processed = processed.split(unicode).join(replacement);
  }
  
  // Normalize multiple consecutive spaces to single spaces
  processed = processed.replace(/[ \t]+/g, ' ');
  
  // Remove any remaining non-ASCII characters
  // Preserve newlines, tabs, and carriage returns if formatting is enabled
  if (preserveFormatting) {
    processed = processed.replace(/[^\x20-\x7E\r\n\t]/g, '');
  } else {
    processed = processed.replace(/[^\x20-\x7E]/g, '');
  }
  
  return processed;
}

/**
 * Encodes text as UTF-8 Base64 for fallback storage
 */
export function toUtf8Base64(input: string): string {
  const encoder = new TextEncoder();
  const bytes = encoder.encode(input);
  let binaryString = '';
  
  for (let i = 0; i < bytes.length; i++) {
    binaryString += String.fromCharCode(bytes[i]);
  }
  
  return btoa(binaryString);
}

/**
 * Decodes UTF-8 Base64 back to original text
 */
export function fromUtf8Base64(base64: string): string {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  
  const decoder = new TextDecoder();
  return decoder.decode(bytes);
}

/**
 * Comprehensive text processing with analysis
 */
export function processText(
  input: string, 
  options: TextProcessingOptions = {}
): TextProcessingResult {
  const originalText = input;
  
  // Check character limit before processing
  const maxCharacters = options.maxCharacters || 64000;
  if (input.length > maxCharacters) {
    throw new Error(`Input contains ${input.length.toLocaleString()} characters, but the maximum allowed is ${maxCharacters.toLocaleString()} characters. Please reduce your text length.`);
  }
  
  const cleanedText = toAsciiSafe(input, options);
  
  // Count non-ASCII characters in original
  const nonAsciiCount = (originalText.match(/[^\x20-\x7E\r\n\t]/g) || []).length;
  
  return {
    cleanedText,
    originalText,
    hasChanges: cleanedText !== originalText,
    characterCount: cleanedText.length,
    nonAsciiCount
  };
}

/**
 * Validates if text contains only ASCII-safe characters
 */
export function isAsciiSafe(text: string): boolean {
  return !/[^\x20-\x7E\r\n\t]/.test(text);
}

/**
 * Gets a summary of character issues in text
 */
export function getTextAnalysis(text: string): {
  totalChars: number;
  asciiChars: number;
  nonAsciiChars: number;
  problematicChars: string[];
  isAsciiSafe: boolean;
} {
  const totalChars = text.length;
  const nonAsciiMatches = text.match(/[^\x20-\x7E\r\n\t]/g) || [];
  const nonAsciiChars = nonAsciiMatches.length;
  const asciiChars = totalChars - nonAsciiChars;
  
  // Get unique problematic characters
  const problematicChars = [...new Set(nonAsciiMatches)];
  
  return {
    totalChars,
    asciiChars,
    nonAsciiChars,
    problematicChars,
    isAsciiSafe: nonAsciiChars === 0
  };
}

/**
 * Smart text chunking for large documents
 * Splits text at natural boundaries while preserving citation context
 */
export function chunkTextForAPI(text: string, maxChunkSize: number = 60000): string[] {
  if (text.length <= maxChunkSize) {
    return [text];
  }

  const chunks: string[] = [];
  let currentChunk = '';
  const lines = text.split('\n');
  
  for (const line of lines) {
    // If adding this line would exceed the limit
    if (currentChunk.length + line.length + 1 > maxChunkSize) {
      // If we have accumulated content, save it as a chunk
      if (currentChunk.trim()) {
        chunks.push(currentChunk.trim());
        currentChunk = '';
      }
      
      // If a single line is too long, split it at sentence boundaries
      if (line.length > maxChunkSize) {
        const sentences = line.split(/(?<=[.!?])\s+/);
        let sentenceChunk = '';
        
        for (const sentence of sentences) {
          if (sentenceChunk.length + sentence.length + 1 > maxChunkSize) {
            if (sentenceChunk.trim()) {
              chunks.push(sentenceChunk.trim());
            }
            sentenceChunk = sentence;
          } else {
            sentenceChunk += (sentenceChunk ? ' ' : '') + sentence;
          }
        }
        
        if (sentenceChunk.trim()) {
          currentChunk = sentenceChunk;
        }
      } else {
        currentChunk = line;
      }
    } else {
      currentChunk += (currentChunk ? '\n' : '') + line;
    }
  }
  
  // Add the final chunk if it has content
  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }
  
  return chunks.filter(chunk => chunk.length > 0);
}

/**
 * Analyze citation density in text to optimize chunking
 */
export function analyzeCitationDensity(text: string): {
  estimatedCitations: number;
  citationDensity: number; // citations per 1000 characters
  shouldChunk: boolean;
} {
  // Simple heuristic: count potential citation patterns
  const citationPatterns = [
    /\bv\.\s+[^,]+?,\s*\d+\s+[A-Za-z0-9.]+\s+\d+/g, // Basic citation pattern
    /\(\d{4}\)/g, // Year patterns (common in citations)
    /\b\d+\s+[A-Z][A-Za-z0-9.]*\s+\d+/g // Volume Reporter Page pattern
  ];
  
  let estimatedCitations = 0;
  for (const pattern of citationPatterns) {
    const matches = text.match(pattern);
    if (matches) {
      estimatedCitations = Math.max(estimatedCitations, matches.length);
    }
  }
  
  const citationDensity = (estimatedCitations / text.length) * 1000;
  const shouldChunk = text.length > 60000 && citationDensity > 0.5;
  
  return {
    estimatedCitations,
    citationDensity,
    shouldChunk
  };
}
