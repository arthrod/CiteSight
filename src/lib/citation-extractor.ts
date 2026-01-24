/**
 * Legal Citation Extractor
 * Extracts various types of legal citations from text using robust regex patterns
 * with validation and deduplication
 */

export interface Citation {
  text: string;           // Full citation text as it appears
  type: CitationType;     // Type of citation
  volume?: string;        // Volume number (if applicable)
  reporter?: string;      // Reporter abbreviation
  page?: string;          // Page number
  year?: string;          // Year (if present)
  position: {             // Location in source text
    start: number;
    end: number;
  };
  confidence: 'high' | 'medium' | 'low';  // Confidence level
}

export type CitationType = 
  | 'case'           // Case citations (e.g., 123 F.3d 456)
  | 'statute'        // Statutory citations (e.g., 42 U.S.C. § 1983)
  | 'constitution'   // Constitutional citations
  | 'regulation'     // Regulatory citations (e.g., 17 C.F.R. § 240.10b-5)
  | 'unknown';

export class CitationExtractor {
  // Reporter abbreviations - common patterns
  private static readonly REPORTERS = [
    // Federal reporters
    'U\\.?S\\.?', 'S\\.?Ct\\.?', 'L\\.?Ed\\.?', 'L\\.?Ed\\.?2d',
    'F\\.?', 'F\\.?2d', 'F\\.?3d', 'F\\.?4th', 'F\\.?Supp\\.?', 'F\\.?Supp\\.?2d', 'F\\.?Supp\\.?3d',
    'Fed\\.?Cl\\.?', 'Fed\\.?Appx\\.?',
    // State reporters (common ones)
    'A\\.?', 'A\\.?2d', 'A\\.?3d', 'P\\.?', 'P\\.?2d', 'P\\.?3d',
    'N\\.?E\\.?', 'N\\.?E\\.?2d', 'N\\.?E\\.?3d',
    'N\\.?W\\.?', 'N\\.?W\\.?2d', 'N\\.?W\\.?3d',
    'S\\.?E\\.?', 'S\\.?E\\.?2d', 'S\\.?E\\.?3d',
    'S\\.?W\\.?', 'S\\.?W\\.?2d', 'S\\.?W\\.?3d',
    'So\\.?', 'So\\.?2d', 'So\\.?3d',
    'Cal\\.?Rptr\\.?', 'Cal\\.?Rptr\\.?2d', 'Cal\\.?Rptr\\.?3d',
    'N\\.?Y\\.?S\\.?', 'N\\.?Y\\.?S\\.?2d', 'N\\.?Y\\.?S\\.?3d',
    // Specialty reporters
    'B\\.?R\\.?', 'Bankr\\.?', 'Cl\\.?Ct\\.?', 'Vet\\.?App\\.?',
  ];

  /**
   * Main extraction method - extracts all citations from text
   */
  public static extract(text: string): Citation[] {
    const citations: Citation[] = [];
    
    // Extract different types of citations
    citations.push(...this.extractCaseCitations(text));
    citations.push(...this.extractStatutoryCitations(text));
    citations.push(...this.extractConstitutionalCitations(text));
    citations.push(...this.extractRegulatoryCitations(text));
    
    // Deduplicate and sort by position
    return this.deduplicateAndSort(citations);
  }

  /**
   * Extract case citations (e.g., "123 F.3d 456", "500 U.S. 123")
   */
  private static extractCaseCitations(text: string): Citation[] {
    const citations: Citation[] = [];
    const reporterPattern = `(${this.REPORTERS.join('|')})`;
    
    // Pattern: [volume] [reporter] [page] [(year)]
    // e.g., "123 F.3d 456 (9th Cir. 2000)"
    const pattern = new RegExp(
      `\\b(\\d{1,4})\\s+${reporterPattern}\\s+(\\d{1,5})(?:\\s*,\\s*(\\d{1,5}))?(?:\\s*\\(([^)]+?)\\s*(\\d{4})\\))?`,
      'gi'
    );
    
    let match;
    while ((match = pattern.exec(text)) !== null) {
      const [fullMatch, volume, reporter, page, pinCite, court, year] = match;
      
      // Validate that numbers are reasonable
      const volumeNum = parseInt(volume);
      const pageNum = parseInt(page);
      
      if (volumeNum > 9999 || pageNum > 99999) {
        continue; // Skip unrealistic numbers
      }
      
      citations.push({
        text: fullMatch.trim(),
        type: 'case',
        volume,
        reporter: reporter.replace(/\s+/g, ''),
        page,
        year,
        position: {
          start: match.index,
          end: match.index + fullMatch.length
        },
        confidence: year ? 'high' : 'medium'
      });
    }
    
    return citations;
  }

  /**
   * Extract statutory citations (e.g., "42 U.S.C. § 1983", "15 USC 78j(b)")
   */
  private static extractStatutoryCitations(text: string): Citation[] {
    const citations: Citation[] = [];
    
    // Pattern for U.S. Code citations
    // e.g., "42 U.S.C. § 1983" or "15 USC 78j(b)"
    const uscPattern = /\b(\d{1,2})\s+U\.?S\.?C\.?(?:A\.?)?\s+(?:§§?|[Ss]ection[s]?)\s*([\d]+(?:[A-Za-z])?(?:\([a-z0-9]+\))?(?:-[\d]+)?)/gi;
    
    let match;
    while ((match = uscPattern.exec(text)) !== null) {
      const [fullMatch, title, section] = match;
      
      citations.push({
        text: fullMatch.trim(),
        type: 'statute',
        volume: title,
        reporter: 'U.S.C.',
        page: section,
        position: {
          start: match.index,
          end: match.index + fullMatch.length
        },
        confidence: 'high'
      });
    }
    
    // Pattern for state code citations
    // e.g., "Cal. Civ. Code § 1234"
    const statePattern = /\b([A-Z][a-z]{2,}\.?\s+(?:[A-Z][a-z]{2,}\.?\s+)*Code)\s+(?:§§?|[Ss]ection[s]?)\s*([\d]+(?:\.[0-9]+)*(?:\([a-z0-9]+\))?)/gi;
    
    while ((match = statePattern.exec(text)) !== null) {
      const [fullMatch, code, section] = match;
      
      citations.push({
        text: fullMatch.trim(),
        type: 'statute',
        reporter: code.trim(),
        page: section,
        position: {
          start: match.index,
          end: match.index + fullMatch.length
        },
        confidence: 'medium'
      });
    }
    
    return citations;
  }

  /**
   * Extract constitutional citations (e.g., "U.S. Const. art. I, § 8")
   */
  private static extractConstitutionalCitations(text: string): Citation[] {
    const citations: Citation[] = [];
    
    // U.S. Constitution
    const usConstPattern = /\bU\.?S\.?\s+Const\.?\s+(?:art\.?\s+([IVX]+)|amend\.?\s+([IVX]+|\d+))(?:\s*,?\s*§\s*(\d+))?/gi;
    
    let match;
    while ((match = usConstPattern.exec(text)) !== null) {
      const fullMatch = match[0];
      
      citations.push({
        text: fullMatch.trim(),
        type: 'constitution',
        reporter: 'U.S. Const.',
        position: {
          start: match.index,
          end: match.index + fullMatch.length
        },
        confidence: 'high'
      });
    }
    
    // State constitutions
    const stateConstPattern = /\b([A-Z][a-z]{2,}\.?)\s+Const\.?\s+(?:art\.?\s+([IVX]+|\d+)|amend\.?\s+([IVX]+|\d+))(?:\s*,?\s*§\s*(\d+))?/gi;
    
    while ((match = stateConstPattern.exec(text)) !== null) {
      const fullMatch = match[0];
      
      citations.push({
        text: fullMatch.trim(),
        type: 'constitution',
        position: {
          start: match.index,
          end: match.index + fullMatch.length
        },
        confidence: 'medium'
      });
    }
    
    return citations;
  }

  /**
   * Extract regulatory citations (e.g., "17 C.F.R. § 240.10b-5")
   */
  private static extractRegulatoryCitations(text: string): Citation[] {
    const citations: Citation[] = [];
    
    // Code of Federal Regulations
    const cfrPattern = /\b(\d{1,2})\s+C\.?F\.?R\.?\s+(?:§§?|[Ss]ection[s]?)\s*([\d]+\.[\d]+[a-z]?(?:\([a-z0-9]+\))?)/gi;
    
    let match;
    while ((match = cfrPattern.exec(text)) !== null) {
      const [fullMatch, title, section] = match;
      
      citations.push({
        text: fullMatch.trim(),
        type: 'regulation',
        volume: title,
        reporter: 'C.F.R.',
        page: section,
        position: {
          start: match.index,
          end: match.index + fullMatch.length
        },
        confidence: 'high'
      });
    }
    
    // Federal Register
    const frPattern = /\b(\d{1,3})\s+Fed\.?\s+Reg\.?\s+(\d{1,6})\s*\(([A-Z][a-z]{2}\.?\s+\d{1,2},\s+\d{4})\)/gi;
    
    while ((match = frPattern.exec(text)) !== null) {
      const [fullMatch, volume, page, date] = match;
      
      citations.push({
        text: fullMatch.trim(),
        type: 'regulation',
        volume,
        reporter: 'Fed. Reg.',
        page,
        position: {
          start: match.index,
          end: match.index + fullMatch.length
        },
        confidence: 'high'
      });
    }
    
    return citations;
  }

  /**
   * Remove duplicate citations and sort by position
   */
  private static deduplicateAndSort(citations: Citation[]): Citation[] {
    // Create a map to track unique citations
    const seen = new Map<string, Citation>();
    
    for (const citation of citations) {
      const key = `${citation.text.toLowerCase()}-${citation.type}`;
      const existing = seen.get(key);
      
      // Keep the citation with higher confidence or earlier position
      if (!existing || 
          this.compareConfidence(citation.confidence, existing.confidence) > 0 ||
          (citation.confidence === existing.confidence && citation.position.start < existing.position.start)) {
        seen.set(key, citation);
      }
    }
    
    // Convert back to array and sort by position
    return Array.from(seen.values()).sort((a, b) => a.position.start - b.position.start);
  }

  /**
   * Compare confidence levels
   */
  private static compareConfidence(a: Citation['confidence'], b: Citation['confidence']): number {
    const order = { high: 3, medium: 2, low: 1 };
    return order[a] - order[b];
  }

  /**
   * Get citation statistics
   */
  public static getStatistics(citations: Citation[]): {
    total: number;
    byType: Record<CitationType, number>;
    byConfidence: Record<Citation['confidence'], number>;
  } {
    const stats = {
      total: citations.length,
      byType: {
        case: 0,
        statute: 0,
        constitution: 0,
        regulation: 0,
        unknown: 0
      } as Record<CitationType, number>,
      byConfidence: {
        high: 0,
        medium: 0,
        low: 0
      } as Record<Citation['confidence'], number>
    };
    
    for (const citation of citations) {
      stats.byType[citation.type]++;
      stats.byConfidence[citation.confidence]++;
    }
    
    return stats;
  }

  /**
   * Validate a citation string format (quick check without API)
   */
  public static isValidFormat(citationText: string): boolean {
    const citations = this.extract(citationText);
    return citations.length > 0 && citations[0].confidence !== 'low';
  }
}

// Example usage and testing
export function testExtractor() {
  const sampleText = `
    In Smith v. Jones, 123 F.3d 456 (9th Cir. 2000), the court held that
    42 U.S.C. § 1983 provides a remedy for constitutional violations.
    This is consistent with U.S. Const. amend. XIV, § 1.
    See also 17 C.F.R. § 240.10b-5 and Cal. Civ. Code § 1234.
    The standard was established in Brown v. Board, 347 U.S. 483 (1954).
  `;
  
  const citations = CitationExtractor.extract(sampleText);
  const stats = CitationExtractor.getStatistics(citations);
  
  return { citations, stats };
}
