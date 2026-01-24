/**
 * CourtListener API Service
 * Handles citation validation using the CourtListener v4 citation-lookup API
 */

import { logger } from '@/utils/logger';

export interface CitationResult {
  id: string;
  originalCitation: string;
  status: 'valid' | 'warning' | 'invalid' | 'info'; // 'info' for proprietary citations (LEXIS/Westlaw)
  caseName?: string;
  courtName?: string;
  filingDate?: string;
  normalizedCitation?: string;
  courtListenerUrl?: string;
  details: string;
  recommendations: string;
  courtListenerData?: CourtListenerCitationLookupResponse;
  // Track duplicate instances
  instanceCount?: number;
  instances?: Array<{
    originalText: string;
  }>;
}

export interface CourtListenerCitationLookupResponse {
  citation: string;
  normalized_citations?: string[];
  start_index: number;
  end_index: number;
  status: number;
  error_message?: string;
  clusters?: Array<{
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
  }>;
}

interface RateLimitState {
  requestCount: number;
  windowStart: number;
  isLimited: boolean;
  retryAfter?: number;
}

interface QueuedRequest {
  id: string;
  text: string;
  resolve: (results: CitationResult[]) => void;
  reject: (error: Error) => void;
  timestamp: number;
}

class RateLimitError extends Error {
  constructor(message: string, public retryAfter: number) {
    super(message);
    this.name = 'RateLimitError';
  }
}

export class CourtListenerService {
  private baseURL: string;
  private apiKey: string;
  private rateLimitState: RateLimitState;
  private requestQueue: QueuedRequest[] = [];
  private isProcessingQueue = false;
  private readonly MAX_REQUESTS_PER_MINUTE = 55; // Conservative limit
  private readonly WINDOW_SIZE_MS = 60 * 1000; // 1 minute
  private readonly BASE_DELAY_MS = 1000; // Base delay between requests

  constructor() {
    this.baseURL = import.meta.env.VITE_COURTLISTENER_BASE_URL || 'https://www.courtlistener.com/api/rest/v4';
    this.apiKey = import.meta.env.VITE_COURTLISTENER_API_KEY || '';
    
    this.rateLimitState = {
      requestCount: 0,
      windowStart: Date.now(),
      isLimited: false
    };
    
    if (!this.apiKey) {
      logger.warn('CourtListener API key not found. Set VITE_COURTLISTENER_API_KEY environment variable.');
    }
  }

  /**
   * Check if we can make a request within rate limits
   */
  private canMakeRequest(): boolean {
    const now = Date.now();
    
    // Reset window if needed
    if (now - this.rateLimitState.windowStart >= this.WINDOW_SIZE_MS) {
      this.rateLimitState.requestCount = 0;
      this.rateLimitState.windowStart = now;
      this.rateLimitState.isLimited = false;
    }
    
    return this.rateLimitState.requestCount < this.MAX_REQUESTS_PER_MINUTE && !this.rateLimitState.isLimited;
  }

  /**
   * Parse retry-after header or wait_until timestamp
   */
  private parseRetryAfter(retryAfter: string | null): number {
    if (!retryAfter) return 60000; // Default 1 minute
    
    // Handle ISO timestamp format from CourtListener
    if (retryAfter.includes('T')) {
      const waitUntil = new Date(retryAfter).getTime();
      const now = Date.now();
      return Math.max(waitUntil - now, 1000); // At least 1 second
    }
    
    // Handle seconds format
    const seconds = parseInt(retryAfter, 10);
    return isNaN(seconds) ? 60000 : seconds * 1000;
  }

  /**
   * Make a rate-limited request with exponential backoff
   */
  private async makeRateLimitedRequest<T>(requestFn: () => Promise<T>): Promise<T> {
    let attempt = 0;
    const maxAttempts = 5;
    
    while (attempt < maxAttempts) {
      try {
        // Check rate limits
        if (!this.canMakeRequest()) {
          const waitTime = this.rateLimitState.retryAfter || 60000;
          // Rate limit reached, waiting before retry
          await this.sleep(waitTime);
          continue;
        }
        
        // Track request
        this.rateLimitState.requestCount++;
        
        // Make request
        const result = await requestFn();
        
        // Reset rate limit state on success
        this.rateLimitState.isLimited = false;
        delete this.rateLimitState.retryAfter;
        
        return result;
        
      } catch (error) {
        if (error instanceof RateLimitError) {
          this.rateLimitState.isLimited = true;
          this.rateLimitState.retryAfter = error.retryAfter;
          
          const backoffDelay = Math.min(
            this.BASE_DELAY_MS * Math.pow(2, attempt) + Math.random() * 1000,
            error.retryAfter
          );
          
          // Rate limit error, retrying with backoff
          await this.sleep(backoffDelay);
          attempt++;
          continue;
        }
        
        throw error;
      }
    }
    
    throw new Error(`Max retry attempts (${maxAttempts}) exceeded due to rate limiting`);
  }

  /**
   * Sleep utility
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Queue-based validation for large documents
   */
  async validateCitationsQueued(text: string): Promise<CitationResult[]> {
    return new Promise((resolve, reject) => {
      const requestId = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      this.requestQueue.push({
        id: requestId,
        text,
        resolve,
        reject,
        timestamp: Date.now()
      });
      
      this.processQueue();
    });
  }

  /**
   * Process the request queue with intelligent spacing
   */
  private async processQueue(): Promise<void> {
    if (this.isProcessingQueue || this.requestQueue.length === 0) {
      return;
    }
    
    this.isProcessingQueue = true;
    
    while (this.requestQueue.length > 0) {
      const request = this.requestQueue.shift()!;
      
      try {
        const results = await this.validateCitations(request.text);
        request.resolve(results);
      } catch (error) {
        request.reject(error instanceof Error ? error : new Error(String(error)));
      }
      
      // Intelligent delay between requests
      if (this.requestQueue.length > 0) {
        const delay = this.calculateQueueDelay();
        await this.sleep(delay);
      }
    }
    
    this.isProcessingQueue = false;
  }

  /**
   * Calculate delay between queued requests
   */
  private calculateQueueDelay(): number {
    const baseDelay = 60000 / this.MAX_REQUESTS_PER_MINUTE; // ~1.1 seconds for 55 req/min
    const jitter = Math.random() * 500; // Add up to 500ms jitter
    return baseDelay + jitter;
  }

  /**
   * Lookup citations in raw text using CourtListener v4 citation-lookup endpoint
   */
  async lookupCitations(text: string): Promise<CourtListenerCitationLookupResponse[]> {
    if (!this.apiKey) {
      throw new Error('CourtListener API key not configured');
    }

    const url = `${this.baseURL}/citation-lookup/`;
    
    return this.makeRateLimitedRequest(async () => {
      const formData = new FormData();
      formData.append('text', text);

      // Making CourtListener API request

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${this.apiKey}`,
        },
        body: formData,
      });

      // Response received from CourtListener API

      if (response.status === 429) {
        const errorData = await response.json().catch(() => ({}));
        const retryAfter = this.parseRetryAfter(response.headers.get('retry-after') || errorData.wait_until);
        throw new RateLimitError(`Rate limit exceeded. Retry after: ${retryAfter}ms`, retryAfter);
      }

      if (!response.ok) {
        const errorText = await response.text();
        logger.error('API Error Response:', errorText);
        throw new Error(`CourtListener API error: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const jsonResponse = await response.json();
      return jsonResponse;
    });
  }

  /**
   * Process CourtListener lookup response and convert to CitationResult
   */
  private processLookupResult(lookupResult: CourtListenerCitationLookupResponse, originalText: string): CitationResult {
    const citationId = this.generateCitationId(lookupResult.citation);
    
    // Handle API errors
    if (lookupResult.error_message) {
      return {
        id: citationId,
        originalCitation: lookupResult.citation,
        status: 'invalid',
        details: `CourtListener error: ${lookupResult.error_message}`,
        recommendations: 'Check citation format and try again.',
        courtListenerData: lookupResult
      };
    }

    // Handle different status codes
    if (lookupResult.status === 404) {
      return {
        id: citationId,
        originalCitation: lookupResult.citation,
        status: 'invalid',
        details: 'Citation not found in CourtListener database.',
        recommendations: 'Verify citation format and check if case exists in covered jurisdictions.',
        courtListenerData: lookupResult
      };
    }

    if (lookupResult.status !== 200) {
      return {
        id: citationId,
        originalCitation: lookupResult.citation,
        status: 'warning',
        details: `Partial match found (status: ${lookupResult.status}).`,
        recommendations: 'Review citation for potential formatting issues.',
        courtListenerData: lookupResult
      };
    }

    // Success case - check if we have cluster data
    if (lookupResult.clusters && lookupResult.clusters.length > 0) {
      const cluster = lookupResult.clusters[0];
      
      // Find the original citation context from the input text
      const originalCitationContext = this.findOriginalCitationContext(lookupResult, originalText);
      
      // Check for jurisdiction mismatch (e.g., Kentucky format but Texas court)
      const jurisdictionMismatch = cluster.court ? this.checkJurisdictionMismatch(originalCitationContext, cluster.court) : null;
      
      // Check for case detail mismatches (title, date, court)
      const caseDetailMismatch = this.checkCaseDetailMismatch(originalCitationContext, cluster);
      
      // Check for discrepancies between original and normalized citations
      const hasNormalizationChanges = lookupResult.normalized_citations?.length > 0 && 
        lookupResult.normalized_citations[0] !== lookupResult.citation;
      
      if (jurisdictionMismatch || caseDetailMismatch || hasNormalizationChanges) {
        let details = '';
        let recommendations = '';
        
        if (jurisdictionMismatch && cluster.court?.full_name) {
          details = `Citation format suggests ${jurisdictionMismatch.expected} but case is from ${cluster.court.full_name}`;
          recommendations = 'Verify the correct jurisdiction and citation format. This may indicate a citation error.';
        } else if (caseDetailMismatch) {
          details = caseDetailMismatch.details;
          recommendations = caseDetailMismatch.recommendations;
        } else if (hasNormalizationChanges) {
          details = `Citation found but normalized to: ${lookupResult.normalized_citations[0]}`;
          recommendations = 'Consider using the normalized citation format for consistency.';
        }
        
        return {
          id: citationId,
          originalCitation: lookupResult.citation,
          status: 'warning',
          caseName: cluster.case_name,
          details,
          recommendations,
          courtListenerData: lookupResult
        };
      }

      return {
        id: citationId,
        originalCitation: lookupResult.citation,
        status: 'valid',
        caseName: cluster.case_name,
        details: 'Citation verified successfully in CourtListener database.',
        recommendations: 'Citation is correctly formatted and valid.',
        courtListenerData: lookupResult
      };
    }

    // Found but no cluster data
    return {
      id: citationId,
      originalCitation: lookupResult.citation,
      status: 'warning',
      details: 'Citation recognized but detailed case information not available.',
      recommendations: 'Citation appears valid but verify case details manually.',
      courtListenerData: lookupResult
    };
  }

  /**
   * Validate citations from raw text input
   */
  async validateCitations(text: string): Promise<CitationResult[]> {
    try {
      const lookupResults = await this.lookupCitations(text);
      
      if (!Array.isArray(lookupResults)) {
        logger.error('API response is not an array:', lookupResults);
        return [{
          id: 'error-' + Date.now(),
          originalCitation: text,
          status: 'invalid',
          details: 'Invalid API response format received from CourtListener',
          recommendations: 'The API response was not in the expected format. Please try again.'
        }];
      }
      
      if (lookupResults.length === 0) {
        return [{
          id: 'no-citations-' + Date.now(),
          originalCitation: text,
          status: 'invalid',
          details: 'No citations found in the provided text',
          recommendations: 'Ensure your text contains properly formatted legal citations.'
        }];
      }
      
      // Process results and deduplicate
      const processedResults = lookupResults.map(result => this.processLookupResult(result, text));
      const deduplicatedResults = this.deduplicateResults(processedResults);
      return this.sortResultsByStatus(deduplicatedResults);
    } catch (error) {
      logger.error('Error validating citations:', error);
      // Return error result for the entire input
      return [{
        id: 'error-' + Date.now(),
        originalCitation: text,
        status: 'invalid',
        details: `Validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        recommendations: 'Check your internet connection and API configuration. Try again in a moment.'
      }];
    }
  }


  /**
   * Find the original citation context from the input text
   */
  private findOriginalCitationContext(lookupResult: CourtListenerCitationLookupResponse, originalText: string): string {
    // Use the start and end indices to extract the original citation from the text
    if (lookupResult.start_index !== undefined && lookupResult.end_index !== undefined) {
      return originalText.substring(lookupResult.start_index, lookupResult.end_index);
    }
    // Fallback to the citation returned by the API
    return lookupResult.citation;
  }

  /**
   * Check for case detail mismatches between input citation and API result
   */
  private checkCaseDetailMismatch(originalCitation: string, cluster: { case_name?: string; date_filed?: string; court?: { full_name?: string } }): { details: string; recommendations: string } | null {
    if (!cluster) return null;

    const mismatches: string[] = [];
    
    // Extract case name from original citation (everything before the first comma or volume number)
    const caseNameMatch = originalCitation.match(/^([^,\d]+)/);
    const originalCaseName = caseNameMatch ? caseNameMatch[1].trim() : null;
    
    // Extract year from original citation
    const yearMatch = originalCitation.match(/\(.*?(\d{4})\)/);
    const originalYear = yearMatch ? yearMatch[1] : null;
    
    // Check case name mismatch
    if (originalCaseName && cluster.case_name) {
      const normalizedOriginal = originalCaseName.toLowerCase().replace(/[^\w\s]/g, '');
      const normalizedFound = cluster.case_name.toLowerCase().replace(/[^\w\s]/g, '');
      
      // Check if the case names are significantly different (not just formatting)
      if (!normalizedFound.includes(normalizedOriginal.split(' ')[0]) && 
          !normalizedOriginal.includes(normalizedFound.split(' ')[0])) {
        mismatches.push(`Case name differs: expected "${originalCaseName}" but found "${cluster.case_name}"`);
      }
    }
    
    // Check year mismatch
    if (originalYear && cluster.date_filed) {
      const filedYear = new Date(cluster.date_filed).getFullYear().toString();
      if (originalYear !== filedYear) {
        mismatches.push(`Year differs: expected ${originalYear} but found ${filedYear}`);
      }
    }
    
    if (mismatches.length > 0) {
      return {
        details: `Citation found but details don't match: ${mismatches.join('; ')}`,
        recommendations: 'Verify the citation details. This may indicate a different case or citation error.'
      };
    }
    
    return null;
  }

  /**
   * Deduplicate results using CourtListener cluster ID as primary key
   * Falls back to normalized citation when cluster ID unavailable
   */
  private deduplicateResults(results: CitationResult[]): CitationResult[] {
    const uniqueResults = new Map<string, CitationResult>();

    for (const result of results) {
      // Primary key: cluster ID from CourtListener (most reliable)
      const clusterId = result.courtListenerData?.clusters?.[0]?.id;

      // Fallback key: normalized citation or case name + court
      let key: string;
      if (clusterId) {
        key = `cluster:${clusterId}`;
      } else if (result.courtListenerData?.normalized_citations?.[0]) {
        key = `normalized:${result.courtListenerData.normalized_citations[0]}`;
      } else {
        key = `fallback:${result.caseName || 'unknown'}-${result.courtListenerData?.clusters?.[0]?.court?.full_name || 'unknown'}`;
      }

      const existing = uniqueResults.get(key);

      if (!existing) {
        // First occurrence - initialize with instance tracking
        uniqueResults.set(key, {
          ...result,
          instanceCount: 1,
          instances: [{ originalText: result.originalCitation }]
        });
      } else {
        // Duplicate found - merge instances
        const currentInstances = existing.instances || [{ originalText: existing.originalCitation }];
        const currentCount = existing.instanceCount || 1;

        // Add this instance if it's a different text representation
        const isNewVariation = !currentInstances.some(
          inst => inst.originalText.toLowerCase().trim() === result.originalCitation.toLowerCase().trim()
        );

        if (isNewVariation) {
          currentInstances.push({ originalText: result.originalCitation });
        }

        // Update the result - prefer 'valid' status over others
        const updatedResult = {
          ...existing,
          instanceCount: currentCount + 1,
          instances: currentInstances
        };

        // Prefer valid status, then warning, then invalid
        if (result.status === 'valid' && existing.status !== 'valid') {
          updatedResult.status = result.status;
          updatedResult.details = result.details;
          updatedResult.recommendations = result.recommendations;
        }

        uniqueResults.set(key, updatedResult);
      }
    }

    return Array.from(uniqueResults.values());
  }

  /**
   * Sort results by status priority: invalid (red) first, warning (yellow) second, valid (green) last
   */
  private sortResultsByStatus(results: CitationResult[]): CitationResult[] {
    const statusPriority = { 'invalid': 0, 'warning': 1, 'valid': 2 };
    
    return results.sort((a, b) => {
      const priorityA = statusPriority[a.status];
      const priorityB = statusPriority[b.status];
      return priorityA - priorityB;
    });
  }

  /**
   * Check for jurisdiction mismatch between citation format and actual court
   */
  private checkJurisdictionMismatch(citation: string, court: { full_name?: string; short_name?: string }): { expected: string } | null {
    if (!court?.full_name) return null;
    
    const courtName = court.full_name.toLowerCase();
    const citationLower = citation.toLowerCase();
    
    // Common jurisdiction patterns in citations
    const jurisdictionPatterns = [
      { pattern: /\(ky\.?\s+\d{4}\)/i, expected: 'Kentucky', keywords: ['kentucky', 'ky', 'court of appeals of kentucky', 'supreme court of kentucky'] },
      { pattern: /\(tex\.?\s+\d{4}\)/i, expected: 'Texas', keywords: ['texas', 'tex', 'court of appeals of texas', 'supreme court of texas'] },
      { pattern: /\(cal\.?\s+\d{4}\)/i, expected: 'California', keywords: ['california', 'cal', 'court of appeal of california', 'supreme court of california'] },
      { pattern: /\(fla\.?\s+\d{4}\)/i, expected: 'Florida', keywords: ['florida', 'fla', 'district court of appeal of florida', 'supreme court of florida'] },
      { pattern: /\(n\.?y\.?\s+\d{4}\)/i, expected: 'New York', keywords: ['new york', 'n.y', 'court of appeals of new york', 'supreme court of new york'] },
      { pattern: /\(ill\.?\s+\d{4}\)/i, expected: 'Illinois', keywords: ['illinois', 'ill', 'appellate court of illinois', 'supreme court of illinois'] },
      { pattern: /\(pa\.?\s+\d{4}\)/i, expected: 'Pennsylvania', keywords: ['pennsylvania', 'pa', 'superior court of pennsylvania', 'supreme court of pennsylvania'] },
      { pattern: /\(ohio?\s+\d{4}\)/i, expected: 'Ohio', keywords: ['ohio', 'court of appeals of ohio', 'supreme court of ohio'] },
      { pattern: /\(ga\.?\s+\d{4}\)/i, expected: 'Georgia', keywords: ['georgia', 'ga', 'court of appeals of georgia', 'supreme court of georgia'] },
      { pattern: /\(va\.?\s+\d{4}\)/i, expected: 'Virginia', keywords: ['virginia', 'va', 'court of appeals of virginia', 'supreme court of virginia'] },
    ];
    
    for (const { pattern, expected, keywords } of jurisdictionPatterns) {
      if (pattern.test(citation)) {
        // Citation pattern matching for jurisdiction validation
        
        // Check if the court name contains any of the expected jurisdiction keywords
        const courtMatches = keywords.some(keyword => courtName.includes(keyword));
        
        if (!courtMatches) {
          return { expected };
        }
      }
    }
    
    return null;
  }

  /**
   * Generate a unique ID for a citation
   */
  private generateCitationId(citation: string): string {
    return `citation-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

export const courtListenerService = new CourtListenerService();
