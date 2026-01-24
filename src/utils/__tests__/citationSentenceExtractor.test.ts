/**
 * Unit tests for CitationSentenceExtractor
 */

import { CitationSentenceExtractor } from '../citationSentenceExtractor';

describe('CitationSentenceExtractor', () => {
  let extractor: CitationSentenceExtractor;

  beforeEach(() => {
    extractor = new CitationSentenceExtractor();
  });

  describe('Traditional Reporter Citations', () => {
    it('should extract sentences with traditional reporter citations', () => {
      const text = 'The court in Smith v. Jones, 123 F.3d 456 (9th Cir. 2000), held that the statute was unconstitutional.';
      const result = extractor.extractCitationSentences(text);
      
      expect(result.extractedText).toContain('123 F.3d 456');
      expect(result.metadata.citationSentences).toBe(1);
    });

    it('should extract U.S. Supreme Court citations', () => {
      const text = 'The Supreme Court in Brown v. Board of Education, 347 U.S. 483 (1954), established the principle.';
      const result = extractor.extractCitationSentences(text);
      
      expect(result.extractedText).toContain('347 U.S. 483');
      expect(result.metadata.citationSentences).toBe(1);
    });

    it('should extract F.2d citations', () => {
      const text = 'As noted in United States v. Carroll Towing Co., 159 F.2d 169 (2d Cir. 1947), the standard applies.';
      const result = extractor.extractCitationSentences(text);
      
      expect(result.extractedText).toContain('159 F.2d 169');
      expect(result.metadata.citationSentences).toBe(1);
    });
  });

  describe('Westlaw Citations', () => {
    it('should extract standard Westlaw citations', () => {
      const text = 'See Smith v. Jones, 2023 WL 12345, at *3.';
      const result = extractor.extractCitationSentences(text);
      
      expect(result.extractedText).toContain('2023 WL 12345');
      expect(result.metadata.citationSentences).toBe(1);
    });

    it('should extract alternative Westlaw format', () => {
      const text = 'The court cited 2022 WL 987654 in its analysis.';
      const result = extractor.extractCitationSentences(text);
      
      expect(result.extractedText).toContain('2022 WL 987654');
      expect(result.metadata.citationSentences).toBe(1);
    });

    it('should extract short form Westlaw citations', () => {
      const text = 'As discussed in WL 54321, the rule is clear.';
      const result = extractor.extractCitationSentences(text);
      
      expect(result.extractedText).toContain('WL 54321');
      expect(result.metadata.citationSentences).toBe(1);
    });
  });

  describe('Lexis Citations', () => {
    it('should extract U.S. Lexis citations', () => {
      const text = 'The decision in 2023 U.S. Lexis 4567 is instructive.';
      const result = extractor.extractCitationSentences(text);
      
      expect(result.extractedText).toContain('2023 U.S. Lexis 4567');
      expect(result.metadata.citationSentences).toBe(1);
    });

    it('should extract general Lexis citations', () => {
      const text = 'See 2023 Lexis 9876 for further discussion.';
      const result = extractor.extractCitationSentences(text);
      
      expect(result.extractedText).toContain('2023 Lexis 9876');
      expect(result.metadata.citationSentences).toBe(1);
    });

    it('should extract all-caps LEXIS citations', () => {
      const text = 'The case at 2022 LEXIS 1234 provides guidance.';
      const result = extractor.extractCitationSentences(text);
      
      expect(result.extractedText).toContain('2022 LEXIS 1234');
      expect(result.metadata.citationSentences).toBe(1);
    });
  });

  describe('Bloomberg Law Citations', () => {
    it('should extract Bloomberg Law citations', () => {
      const text = 'According to 2023 BL 98765, the standard is clear.';
      const result = extractor.extractCitationSentences(text);
      
      expect(result.extractedText).toContain('2023 BL 98765');
      expect(result.metadata.citationSentences).toBe(1);
    });

    it('should extract short form Bloomberg citations', () => {
      const text = 'See BL 11111 for the holding.';
      const result = extractor.extractCitationSentences(text);
      
      expect(result.extractedText).toContain('BL 11111');
      expect(result.metadata.citationSentences).toBe(1);
    });
  });

  describe('State-Specific Citations', () => {
    it('should extract California Westlaw citations', () => {
      const text = 'The California court in 2023 CA WL 11111 ruled in favor.';
      const result = extractor.extractCitationSentences(text);
      
      expect(result.extractedText).toContain('2023 CA WL 11111');
      expect(result.metadata.citationSentences).toBe(1);
    });

    it('should extract Texas Lexis citations', () => {
      const text = 'In 2023 TEX Lexis 5555, the court held otherwise.';
      const result = extractor.extractCitationSentences(text);
      
      expect(result.extractedText).toContain('2023 TEX Lexis 5555');
      expect(result.metadata.citationSentences).toBe(1);
    });
  });

  describe('USC and Statutory Citations', () => {
    it('should extract U.S.C. citations', () => {
      const text = 'Under 42 U.S.C. § 1983, plaintiffs may recover damages.';
      const result = extractor.extractCitationSentences(text);
      
      expect(result.extractedText).toContain('42 U.S.C.');
      expect(result.metadata.citationSentences).toBe(1);
    });

    it('should extract section symbol citations', () => {
      const text = 'Section § 1234 provides the framework.';
      const result = extractor.extractCitationSentences(text);
      
      expect(result.extractedText).toContain('§ 1234');
      expect(result.metadata.citationSentences).toBe(1);
    });
  });

  describe('Special Citation Forms', () => {
    it('should extract Id. citations', () => {
      const text = 'The court agreed. Id. at 456.';
      const result = extractor.extractCitationSentences(text);
      
      expect(result.extractedText).toContain('Id.');
      expect(result.metadata.citationSentences).toBe(1);
    });

    it('should extract supra citations', () => {
      const text = 'As discussed supra, the rule applies broadly.';
      const result = extractor.extractCitationSentences(text);
      
      expect(result.extractedText).toContain('supra');
      expect(result.metadata.citationSentences).toBe(1);
    });

    it('should extract citations with years in parentheses', () => {
      const text = 'The decision in Smith (2023) was significant.';
      const result = extractor.extractCitationSentences(text);
      
      expect(result.extractedText).toContain('(2023)');
      expect(result.metadata.citationSentences).toBe(1);
    });
  });

  describe('No Citations', () => {
    it('should return empty result when no citations present', () => {
      const text = 'This is a paragraph with no legal citations at all.';
      const result = extractor.extractCitationSentences(text);
      
      expect(result.extractedText).toBe('');
      expect(result.metadata.citationSentences).toBe(0);
      expect(result.metadata.reductionPercent).toBe(100);
    });

    it('should handle empty text', () => {
      const result = extractor.extractCitationSentences('');
      
      expect(result.extractedText).toBe('');
      expect(result.metadata.originalLength).toBe(0);
      expect(result.metadata.citationSentences).toBe(0);
    });
  });

  describe('Character Reduction', () => {
    it('should achieve >85% reduction on text with few citations', () => {
      const fillerText = 'This is filler text without citations. '.repeat(100);
      const citationText = 'See Smith v. Jones, 123 F.3d 456 (9th Cir. 2000).';
      const text = fillerText + citationText;
      
      const result = extractor.extractCitationSentences(text);
      
      expect(result.metadata.reductionPercent).toBeGreaterThan(85);
      expect(result.extractedText).toContain('123 F.3d 456');
    });

    it('should calculate reduction percentage correctly', () => {
      const text = 'Background text. ' + 'See 123 F.3d 456. ' + 'More background.';
      const result = extractor.extractCitationSentences(text);
      
      expect(result.metadata.reductionPercent).toBeGreaterThan(0);
      expect(result.metadata.reductionPercent).toBeLessThanOrEqual(100);
    });
  });

  describe('Multiple Citations', () => {
    it('should extract multiple citations in one sentence', () => {
      const text = 'The courts in Smith v. Jones, 123 F.3d 456, and Brown v. Board, 347 U.S. 483, agree on this point.';
      const result = extractor.extractCitationSentences(text);
      
      expect(result.extractedText).toContain('123 F.3d 456');
      expect(result.extractedText).toContain('347 U.S. 483');
      expect(result.metadata.citationSentences).toBe(1);
    });

    it('should extract citations from multiple sentences', () => {
      const text = 'First case is 123 F.3d 456. Second case is 347 U.S. 483. No citation here.';
      const result = extractor.extractCitationSentences(text);
      
      expect(result.extractedText).toContain('123 F.3d 456');
      expect(result.extractedText).toContain('347 U.S. 483');
      expect(result.metadata.citationSentences).toBe(2);
      expect(result.metadata.totalSentences).toBe(3);
    });
  });

  describe('Legal Abbreviation Handling', () => {
    it('should not split on U.S.C. periods', () => {
      const text = 'Under U.S.C. provisions. The F.3d reporter series is used. See Inc. v. Corp.';
      const result = extractor.extractCitationSentences(text);
      
      // Should recognize 3 sentences, not more
      expect(result.metadata.totalSentences).toBe(3);
    });

    it('should preserve F.3d in citations', () => {
      const text = 'The case at 123 F.3d 456 is controlling.';
      const result = extractor.extractCitationSentences(text);
      
      expect(result.extractedText).toContain('F.3d');
    });

    it('should preserve v. in case names', () => {
      const text = 'Smith v. Jones is the leading case.';
      const result = extractor.extractCitationSentences(text);
      
      expect(result.extractedText).toContain('v.');
    });
  });

  describe('Context Padding', () => {
    it('should include context before and after citation sentence', () => {
      const before = 'This is context before the citation that should be included. ';
      const citation = 'See Smith v. Jones, 123 F.3d 456.';
      const after = ' This is context after the citation that should be included.';
      const text = before + citation + after;
      
      const result = extractor.extractCitationSentences(text);
      
      // Should include parts of before and after text (50 chars each)
      expect(result.extractedText.length).toBeGreaterThan(citation.length);
      expect(result.metadata.contextPadding).toBe(50);
    });

    it('should not exceed text boundaries with padding', () => {
      const text = 'See 123 F.3d 456.';
      const result = extractor.extractCitationSentences(text);
      
      // Should not crash or produce invalid indices
      expect(result.extractedText).toContain('123 F.3d 456');
      expect(result.extractedText.length).toBeLessThanOrEqual(text.length + 100); // Max padding both sides
    });
  });

  describe('Statistics Helper', () => {
    it('should format statistics correctly', () => {
      const text = 'Filler. '.repeat(1000) + 'See 123 F.3d 456.';
      const result = extractor.extractCitationSentences(text);
      const stats = CitationSentenceExtractor.getStatistics(result);
      
      expect(stats.originalSize).toMatch(/\d+\.\d+K chars/);
      expect(stats.extractedSize).toMatch(/\d+\.\d+K chars/);
      expect(stats.savings).toMatch(/\d+(\.\d+)?%/);
      expect(stats.efficiency).toMatch(/\d+\/\d+ sentences/);
    });
  });

  describe('Real-World Scenarios', () => {
    it('should handle complex legal brief paragraph', () => {
      const text = `
        This Court has long recognized the principle established in Chevron U.S.A., 
        Inc. v. Natural Resources Defense Council, Inc., 467 U.S. 837 (1984). 
        The standard requires deference to agency interpretations. Additional 
        background information continues here with lots of text that does not 
        contain any legal citations and should be filtered out to reduce the 
        payload size. More procedural history follows without citations. 
        See also Smith v. Jones, 2023 WL 12345, at *4 (discussing the framework).
      `;
      
      const result = extractor.extractCitationSentences(text);
      
      expect(result.extractedText).toContain('467 U.S. 837');
      expect(result.extractedText).toContain('2023 WL 12345');
      expect(result.metadata.reductionPercent).toBeGreaterThan(50);
    });

    it('should handle mixed citation types', () => {
      const text = `
        Under 42 U.S.C. § 1983, plaintiffs may sue. The Supreme Court in 
        Monroe v. Pape, 365 U.S. 167 (1961), established this right. 
        More recently, see 2023 WL 11111 and 2023 Lexis 2222 for updates.
      `;
      
      const result = extractor.extractCitationSentences(text);
      
      expect(result.extractedText).toContain('42 U.S.C.');
      expect(result.extractedText).toContain('365 U.S. 167');
      expect(result.extractedText).toContain('2023 WL 11111');
      expect(result.extractedText).toContain('2023 Lexis 2222');
    });
  });
});
