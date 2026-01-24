/**
 * Citation Sentence Extractor
 * 
 * Extracts sentences containing legal citations from text to reduce API payload size.
 * Includes 50-character context windows before/after citation sentences to prevent
 * truncation of citations at sentence boundaries.
 * 
 * Target: 85-95% character reduction while maintaining 99%+ citation recall
 */

export interface ExtractionMetadata {
  originalLength: number;
  extractedLength: number;
  reductionPercent: number;
  totalSentences: number;
  citationSentences: number;
  contextPadding: number;
}

export interface ExtractionResult {
  extractedText: string;
  metadata: ExtractionMetadata;
}

export class CitationSentenceExtractor {
  private readonly CONTEXT_PADDING = 50; // Characters before/after citation sentences
  
  // Citation indicator patterns
  private readonly citationPatterns: RegExp[] = [
    // Traditional reporter formats
    /\b\d+\s+[A-Z][A-Za-z.]+\s+\d+/g,           // e.g., 516 F.3d 1237
    /\bv\.?\s+[A-Z]/g,                           // Case names (v. or vs.)
    /\b\d+\s+U\.?S\.?C\.?/g,                     // USC
    /§\s*\d+/g,                                   // Section symbol
    /\bId\./g,                                    // Id citations
    /\bsupra\b/gi,                                // Supra
    /\([0-9]{4}\)/g,                              // Year in parens
    
    // Westlaw citations
    /\b\d{4}\s+WL\s+\d+/g,                       // Standard: 2023 WL 12345
    /\b\d+\s+WL\s+\d+/g,                         // Alternative format
    /\bWL\s+\d+/g,                               // Short form
    
    // Lexis+ citations
    /\b\d{4}\s+U\.S\.\s+Lexis\s+\d+/gi,         // U.S. Supreme Court
    /\b\d{4}\s+Lexis\s+\d+/gi,                  // General Lexis
    /\bLexis\s+\d+/gi,                          // Short form
    /\b\d+\s+LEXIS\s+\d+/g,                     // All caps variant
    /\bLEXIS\s+NEXIS\b/g,                       // Full service name
    /\bLexisNexis\b/g,                          // One word
    
    // Bloomberg Law citations
    /\b\d{4}\s+BL\s+\d+/g,                      // Bloomberg: 2023 BL 12345
    /\bBL\s+\d+/g,                              // Short form
    
    // State-specific citations (Westlaw/Lexis/Bloomberg)
    /\b\d{4}\s+[A-Z]{2,}\s+(?:WL|Lexis|LEXIS|BL)\s+\d+/g,  // e.g., 2023 CA WL 12345
  ];

  private readonly combinedPattern: RegExp;

  constructor() {
    // Combine all patterns into one for efficient searching
    const patternStrings = this.citationPatterns.map(p => p.source);
    this.combinedPattern = new RegExp(patternStrings.join('|'), 'gi');
  }

  /**
   * Extract sentences containing citations from text with context padding
   * 
   * @param text - Full document text
   * @returns Extracted text with citation sentences + context, and metadata
   */
  extractCitationSentences(text: string): ExtractionResult {
    if (!text || text.trim().length === 0) {
      return {
        extractedText: '',
        metadata: {
          originalLength: 0,
          extractedLength: 0,
          reductionPercent: 0,
          totalSentences: 0,
          citationSentences: 0,
          contextPadding: this.CONTEXT_PADDING,
        },
      };
    }

    // Split into sentences
    const sentences = this.splitSentences(text);
    
    // Find indices of sentences containing citations
    const citationSentenceIndices = new Set<number>();
    sentences.forEach((sentence, index) => {
      if (this.combinedPattern.test(sentence)) {
        citationSentenceIndices.add(index);
      }
      // Reset regex lastIndex for next test
      this.combinedPattern.lastIndex = 0;
    });

    // If no citations found, return empty
    if (citationSentenceIndices.size === 0) {
      return {
        extractedText: '',
        metadata: {
          originalLength: text.length,
          extractedLength: 0,
          reductionPercent: 100,
          totalSentences: sentences.length,
          citationSentences: 0,
          contextPadding: this.CONTEXT_PADDING,
        },
      };
    }

    // Extract citation sentences with context padding
    const extractedSegments: string[] = [];
    const processedIndices = new Set<number>();

    // Sort indices for sequential processing
    const sortedIndices = Array.from(citationSentenceIndices).sort((a, b) => a - b);

    for (const index of sortedIndices) {
      if (processedIndices.has(index)) continue;

      // Get the citation sentence
      const citationSentence = sentences[index];
      
      // Calculate context boundaries
      const sentenceStart = this.getSentenceStartPosition(sentences, index);
      const sentenceEnd = sentenceStart + citationSentence.length;
      
      // Add context padding
      const contextStart = Math.max(0, sentenceStart - this.CONTEXT_PADDING);
      const contextEnd = Math.min(text.length, sentenceEnd + this.CONTEXT_PADDING);
      
      // Extract with context
      const segment = text.substring(contextStart, contextEnd).trim();
      extractedSegments.push(segment);
      
      processedIndices.add(index);
    }

    // Join segments with spacing
    const extractedText = extractedSegments.join(' ... ');

    const metadata: ExtractionMetadata = {
      originalLength: text.length,
      extractedLength: extractedText.length,
      reductionPercent: Math.round((1 - extractedText.length / text.length) * 100 * 10) / 10,
      totalSentences: sentences.length,
      citationSentences: citationSentenceIndices.size,
      contextPadding: this.CONTEXT_PADDING,
    };

    return {
      extractedText,
      metadata,
    };
  }

  /**
   * Split text into sentences, handling common legal abbreviations
   * 
   * @param text - Text to split
   * @returns Array of sentences
   */
  private splitSentences(text: string): string[] {
    // Protect common legal abbreviations from being treated as sentence endings
    let protectedText = text;
    
    const abbreviations = [
      'U.S.', 'U.S.C.', 'F.3d', 'F.2d', 'F.Supp', 'F.Supp.2d', 'F.Supp.3d',
      'S.Ct.', 'L.Ed.', 'L.Ed.2d', 'Id.', 'v.', 'vs.', 'Inc.', 'Corp.', 
      'Ltd.', 'Co.', 'No.', 'Dept.', 'Fed.', 'Cir.', 'App.', 'Cl.', 'Ct.',
      'D.C.', 'Cal.', 'N.Y.', 'Tex.', 'Fla.', 'Ill.', 'Pa.', 'Ohio', 'Ga.',
      'Va.', 'Wash.', 'Mass.', 'Mich.', 'N.J.', 'Ariz.', 'Md.', 'Colo.',
      'Ky.', 'Ala.', 'La.', 'Okla.', 'Conn.', 'Iowa', 'Miss.', 'Ark.',
      'Kan.', 'Utah', 'Nev.', 'N.M.', 'W.Va.', 'Neb.', 'Idaho', 'Haw.',
      'N.H.', 'Me.', 'R.I.', 'Mont.', 'Del.', 'S.D.', 'N.D.', 'Vt.', 'Wyo.',
      'A.2d', 'A.3d', 'P.2d', 'P.3d', 'S.W.2d', 'S.W.3d', 'N.E.2d', 'N.E.3d',
      'N.W.2d', 'N.W.3d', 'So.2d', 'So.3d', 'S.E.2d', 'S.E.3d',
    ];

    // Replace periods in abbreviations with placeholder
    for (const abbr of abbreviations) {
      const escaped = abbr.replace(/\./g, '\\.');
      const regex = new RegExp(escaped, 'g');
      protectedText = protectedText.replace(regex, abbr.replace(/\./g, '<DOT>'));
    }

    // Split on sentence boundaries (., !, ?)
    const sentences = protectedText.split(/(?<=[.!?])\s+/);

    // Restore periods
    const restored = sentences.map(s => s.replace(/<DOT>/g, '.'));

    // Clean and filter empty sentences
    return restored.map(s => s.trim()).filter(s => s.length > 0);
  }

  /**
   * Get the character position where a sentence starts in the original text
   * 
   * @param sentences - Array of all sentences
   * @param targetIndex - Index of target sentence
   * @returns Character position in original text
   */
  private getSentenceStartPosition(sentences: string[], targetIndex: number): number {
    let position = 0;
    for (let i = 0; i < targetIndex; i++) {
      // Add sentence length + approximate spacing (1 space)
      position += sentences[i].length + 1;
    }
    return position;
  }

  /**
   * Get statistics about the extraction
   * 
   * @param result - Extraction result
   * @returns Human-readable statistics
   */
  static getStatistics(result: ExtractionResult): {
    originalSize: string;
    extractedSize: string;
    savings: string;
    efficiency: string;
  } {
    const { metadata } = result;
    
    return {
      originalSize: `${(metadata.originalLength / 1000).toFixed(1)}K chars`,
      extractedSize: `${(metadata.extractedLength / 1000).toFixed(1)}K chars`,
      savings: `${metadata.reductionPercent}%`,
      efficiency: `${metadata.citationSentences}/${metadata.totalSentences} sentences`,
    };
  }
}

// Export singleton instance
export const citationSentenceExtractor = new CitationSentenceExtractor();
