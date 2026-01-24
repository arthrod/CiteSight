/**
 * Citation Parser Utility
 * Extracts legal citations from raw text using regex patterns
 */

export interface ParsedCitation {
  originalText: string;
  startIndex: number;
  endIndex: number;
  caseName?: string;
  volume?: string;
  reporter?: string;
  page?: string;
  year?: string;
  court?: string;
}

export class CitationParser {
  // Common legal citation patterns
  private static readonly CITATION_PATTERNS = [
    // Standard case citation: Case v. Case, Volume Reporter Page (Year)
    {
      name: 'standard',
      pattern: /([A-Z][^,]+?v\.\s+[^,]+?),\s*(\d+)\s+([A-Za-z0-9\.]+)\s+(\d+)\s*\((\d{4})\)/g,
      groups: { caseName: 1, volume: 2, reporter: 3, page: 4, year: 5 }
    },
    
    // With pinpoint citation: Case v. Case, Volume Reporter Page, Pinpoint (Year)
    {
      name: 'pinpoint',
      pattern: /([A-Z][^,]+?v\.\s+[^,]+?),\s*(\d+)\s+([A-Za-z0-9\.]+)\s+(\d+),\s*\d+\s*\((\d{4})\)/g,
      groups: { caseName: 1, volume: 2, reporter: 3, page: 4, year: 5 }
    },
    
    // Federal circuit with court: Case v. Case, Volume Reporter Page (Court Year)
    {
      name: 'federal_circuit',
      pattern: /([A-Z][^,]+?v\.\s+[^,]+?),\s*(\d+)\s+([A-Za-z0-9\.]+)\s+(\d+)\s*\(([^)]*?)\s+(\d{4})\)/g,
      groups: { caseName: 1, volume: 2, reporter: 3, page: 4, court: 5, year: 6 }
    },
    
    // State court citation: Case v. Case, Volume State Reporter Page (State Year)
    {
      name: 'state_court',
      pattern: /([A-Z][^,]+?v\.\s+[^,]+?),\s*(\d+)\s+([A-Za-z0-9\.]+)\s+(\d+)\s*\(([A-Za-z\.]+)\s+(\d{4})\)/g,
      groups: { caseName: 1, volume: 2, reporter: 3, page: 4, court: 5, year: 6 }
    },
    
    // Simple format without parentheses: Case v. Case Volume Reporter Page
    {
      name: 'simple',
      pattern: /([A-Z][^,]+?v\.\s+[^,]+?)\s+(\d+)\s+([A-Za-z0-9\.]+)\s+(\d+)/g,
      groups: { caseName: 1, volume: 2, reporter: 3, page: 4 }
    }
  ];

  /**
   * Extract all citations from a given text
   */
  static extractCitations(text: string): ParsedCitation[] {
    const citations: ParsedCitation[] = [];
    const processedRanges: Array<{ start: number; end: number }> = [];

    for (const patternConfig of this.CITATION_PATTERNS) {
      const pattern = new RegExp(patternConfig.pattern.source, patternConfig.pattern.flags);
      let match;

      while ((match = pattern.exec(text)) !== null) {
        const startIndex = match.index;
        const endIndex = match.index + match[0].length;

        // Check if this range overlaps with already processed citations
        const overlaps = processedRanges.some(range => 
          (startIndex >= range.start && startIndex < range.end) ||
          (endIndex > range.start && endIndex <= range.end) ||
          (startIndex <= range.start && endIndex >= range.end)
        );

        if (!overlaps) {
          const citation: ParsedCitation = {
            originalText: match[0],
            startIndex,
            endIndex
          };

          // Map groups based on pattern configuration
          Object.entries(patternConfig.groups).forEach(([key, groupIndex]) => {
            if (match[groupIndex]) {
              (citation as any)[key] = match[groupIndex].trim();
            }
          });

          citations.push(citation);
          processedRanges.push({ start: startIndex, end: endIndex });
        }
      }
    }

    // Sort citations by their position in the text
    return citations.sort((a, b) => a.startIndex - b.startIndex);
  }

  /**
   * Extract citations and return them as simple strings
   */
  static extractCitationStrings(text: string): string[] {
    const citations = this.extractCitations(text);
    return citations.map(citation => citation.originalText);
  }

  /**
   * Check if a string appears to be a legal citation
   */
  static isLegalCitation(text: string): boolean {
    const trimmed = text.trim();
    
    // Basic heuristics for legal citations
    const hasVersus = /\bv\.\s+/i.test(trimmed);
    const hasReporter = /\b\d+\s+[A-Za-z0-9\.]+\s+\d+/i.test(trimmed);
    const hasYear = /\(\d{4}\)/.test(trimmed);
    
    return hasVersus && hasReporter;
  }

  /**
   * Clean and normalize citation text
   */
  static normalizeCitation(citation: string): string {
    return citation
      .trim()
      .replace(/\s+/g, ' ') // Normalize whitespace
      .replace(/([,.])\s*([,.])/g, '$1') // Remove duplicate punctuation
      .replace(/\s+([,.])/g, '$1'); // Remove space before punctuation
  }

  /**
   * Split text into individual citations (for bulk input)
   */
  static splitCitations(text: string): string[] {
    // First try to extract structured citations
    const extractedCitations = this.extractCitationStrings(text);
    
    if (extractedCitations.length > 0) {
      return extractedCitations;
    }

    // Fallback: split by common delimiters
    const lines = text
      .split(/[\n\r]+/)
      .map(line => line.trim())
      .filter(line => line.length > 0);

    const citations: string[] = [];
    
    for (const line of lines) {
      // Split by semicolons or multiple spaces (common in citation lists)
      const parts = line.split(/[;]+|(?:\s{2,})/)
        .map(part => part.trim())
        .filter(part => part.length > 10); // Filter out very short strings
      
      citations.push(...parts);
    }

    return citations.length > 0 ? citations : [text.trim()];
  }

  /**
   * Validate citation format
   */
  static validateCitationFormat(citation: string): {
    isValid: boolean;
    issues: string[];
    suggestions: string[];
  } {
    const issues: string[] = [];
    const suggestions: string[] = [];
    
    const trimmed = citation.trim();
    
    // Check for basic components
    if (!/\bv\.\s+/i.test(trimmed)) {
      issues.push('Missing "v." in case name');
      suggestions.push('Ensure case name follows format: "Plaintiff v. Defendant"');
    }
    
    if (!/\b\d+\s+[A-Za-z0-9\.]+\s+\d+/.test(trimmed)) {
      issues.push('Missing or malformed volume/reporter/page format');
      suggestions.push('Use format: Volume Reporter Page (e.g., "347 U.S. 483")');
    }
    
    if (!/\(\d{4}\)/.test(trimmed)) {
      issues.push('Missing or malformed year');
      suggestions.push('Include year in parentheses at the end (e.g., "(1954)")');
    }
    
    // Check for common formatting issues
    if (/\s+,/.test(trimmed)) {
      issues.push('Extra space before comma');
      suggestions.push('Remove spaces before commas');
    }
    
    if (/\(\s+\d{4}\s+\)/.test(trimmed)) {
      issues.push('Extra spaces around year');
      suggestions.push('Remove extra spaces: use "(1954)" not "( 1954 )"');
    }
    
    return {
      isValid: issues.length === 0,
      issues,
      suggestions
    };
  }
}
