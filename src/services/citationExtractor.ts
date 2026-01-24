/**
 * Citation Extractor Service
 * Extracts and validates legal citations using direct CourtListener API calls
 */

import { courtListenerService, type CourtListenerCitationLookupResponse } from './courtListener';
import { logger } from '@/utils/logger';

export interface ExtractedCitation {
  text: string;
  type: string;
  reporter?: string;
  volume?: string;
  page?: string;
  year?: string;
}

export interface CourtListenerCluster {
  id?: number;
  case_name?: string;
  case_name_short?: string;
  date_filed?: string;
  absolute_url?: string;
  court?: {
    id?: string;
    full_name?: string;
    short_name?: string;
  };
  citations?: Array<{
    volume?: string;
    reporter?: string;
    page?: string;
  }>;
}

export interface CourtListenerResponse {
  citation: string;
  normalized_citations?: string[];
  start_index: number;
  end_index: number;
  status: number;
  error_message?: string;
  clusters?: CourtListenerCluster[];
}

export interface ExtractionResult {
  citations: ExtractedCitation[];
  count: number;
  originalLength: number;
  courtListenerData?: CourtListenerResponse[]; // Full CourtListener response for validation
}

/**
 * Service for extracting and validating citations from text
 * Uses direct CourtListener API calls via courtListener.ts service
 */
export class CitationExtractorService {
  /**
   * Extract citations from text using CourtListener API
   *
   * The CourtListener citation-lookup endpoint both extracts and validates citations,
   * returning position information and case data for each citation found.
   */
  static async extractCitations(text: string): Promise<ExtractionResult> {
    if (!text || text.trim().length === 0) {
      return {
        citations: [],
        count: 0,
        originalLength: 0,
      };
    }

    try {
      // Call CourtListener API directly via the courtListener service
      const lookupResults = await courtListenerService.lookupCitations(text);

      if (!Array.isArray(lookupResults) || lookupResults.length === 0) {
        return {
          citations: [],
          count: 0,
          originalLength: text.length,
          courtListenerData: [],
        };
      }

      // Convert CourtListener responses to ExtractedCitation format
      const citations: ExtractedCitation[] = lookupResults.map((result: CourtListenerCitationLookupResponse) => {
        const citation: ExtractedCitation = {
          text: result.citation,
          type: this.determineCitationType(result),
        };

        // Extract volume/reporter/page from the citation or cluster data
        if (result.clusters && result.clusters.length > 0) {
          const cluster = result.clusters[0];
          if (cluster.citations && cluster.citations.length > 0) {
            const citationData = cluster.citations[0] as { volume?: string; reporter?: string; page?: string };
            citation.volume = citationData.volume;
            citation.reporter = citationData.reporter;
            citation.page = citationData.page;
          }
          // Extract year from date_filed
          if (cluster.date_filed) {
            citation.year = cluster.date_filed.substring(0, 4);
          }
        }

        return citation;
      });

      // Map to the expected CourtListenerResponse format (compatible with existing v2 component)
      const courtListenerData: CourtListenerResponse[] = lookupResults.map((result: CourtListenerCitationLookupResponse) => ({
        citation: result.citation,
        normalized_citations: result.normalized_citations,
        start_index: result.start_index,
        end_index: result.end_index,
        status: result.status,
        error_message: result.error_message,
        clusters: result.clusters?.map(cluster => ({
          id: cluster.id,
          case_name: cluster.case_name,
          case_name_short: cluster.case_name_short,
          date_filed: cluster.date_filed,
          absolute_url: cluster.absolute_url,
          court: cluster.court,
          citations: cluster.citations as Array<{ volume?: string; reporter?: string; page?: string }>,
        })),
      }));

      return {
        citations,
        count: citations.length,
        originalLength: text.length,
        courtListenerData,
      };
    } catch (error) {
      logger.error('Citation extraction failed:', error);

      // Return empty result with error info rather than throwing
      // This allows the UI to handle the error gracefully
      return {
        citations: [],
        count: 0,
        originalLength: text.length,
        courtListenerData: [],
      };
    }
  }

  /**
   * Determine citation type based on reporter or status
   */
  private static determineCitationType(result: CourtListenerCitationLookupResponse): string {
    const citation = result.citation.toLowerCase();

    // Federal reporters
    if (/\bu\.?s\.?\b/.test(citation)) return 'federal_supreme';
    if (/\bf\.?\s*(2d|3d|4th)?\b/.test(citation)) return 'federal_appellate';
    if (/\bf\.?\s*supp\.?\s*(2d|3d)?\b/.test(citation)) return 'federal_district';

    // State reporters
    if (/\b(cal|tex|fla|n\.?y|ill|pa|ohio|ga|va)\b/i.test(citation)) return 'state';

    // Proprietary
    if (/lexis/i.test(citation)) return 'lexis';
    if (/\bwl\b/i.test(citation)) return 'westlaw';

    return 'unknown';
  }

  /**
   * Format extracted citations as a single string for validation
   */
  static formatCitationsForValidation(citations: ExtractedCitation[]): string {
    return citations.map(c => c.text).join('\n');
  }

  /**
   * Get statistics about extracted citations
   */
  static getStatistics(result: ExtractionResult): {
    totalCitations: number;
    byType: Record<string, number>;
    compressionRatio: number;
  } {
    const byType: Record<string, number> = {};
    
    for (const citation of result.citations) {
      const type = citation.type || 'unknown';
      byType[type] = (byType[type] || 0) + 1;
    }

    const extractedLength = result.citations.reduce((sum, c) => sum + c.text.length, 0);
    const compressionRatio = result.originalLength > 0 
      ? (1 - extractedLength / result.originalLength) * 100 
      : 0;

    return {
      totalCitations: result.count,
      byType,
      compressionRatio: Math.round(compressionRatio * 10) / 10,
    };
  }
}
