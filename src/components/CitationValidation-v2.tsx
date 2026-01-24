import { useState, useCallback, useEffect } from "react";
import DOMPurify from 'dompurify';
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Send, FileText, AlertCircle, Info, Zap } from "lucide-react";
import { courtListenerService, type CitationResult } from "@/services/courtListener";
import { useToast } from "@/hooks/use-toast";
import { processText, chunkTextForAPI, analyzeCitationDensity, getTextAnalysis, type TextProcessingResult } from '@/utils/textProcessor';
import { CitationExtractorService, type ExtractedCitation, type CourtListenerResponse } from "@/services/citationExtractor";
import { citationSentenceExtractor, type ExtractionMetadata } from "@/utils/citationSentenceExtractor";
import { PdfUpload } from "@/components/PdfUpload";

interface CitationValidationProps {
  onValidate?: (results: CitationResult[]) => void;
  onLoadingChange?: (isLoading: boolean) => void;
}

/**
 * Deduplicate citation results by CourtListener cluster ID.
 * When the same case appears multiple times with different text variations,
 * consolidate into a single result with instance count and variation list.
 */
function deduplicateByClusterId(results: CitationResult[]): CitationResult[] {
  const uniqueResults = new Map<string, CitationResult>();

  for (const result of results) {
    // Primary key: cluster ID from CourtListener (most reliable)
    const clusterId = result.courtListenerData?.clusters?.[0]?.id;

    // Fallback key: normalized citation or original citation
    let key: string;
    if (clusterId) {
      key = `cluster:${clusterId}`;
    } else if (result.courtListenerData?.normalized_citations?.[0]) {
      key = `normalized:${result.courtListenerData.normalized_citations[0]}`;
    } else {
      // Last resort: use original citation text
      key = `fallback:${result.originalCitation}`;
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

const CitationValidationV2 = ({ onValidate, onLoadingChange }: CitationValidationProps) => {
  const [citations, setCitations] = useState("");
  const [extractedCitations, setExtractedCitations] = useState<ExtractedCitation[]>([]);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [textProcessing, setTextProcessing] = useState<TextProcessingResult | null>(null);
  const [sentenceExtractionEnabled, setSentenceExtractionEnabled] = useState(true);
  const [extractionMetadata, setExtractionMetadata] = useState<ExtractionMetadata | null>(null);
  const [chunkingInfo, setChunkingInfo] = useState<{
    totalChunks: number;
    currentChunk: number;
    estimatedCitations: number;
    citationDensity: number;
  } | null>(null);
  const { toast } = useToast();

  // Notify parent of loading state changes
  useEffect(() => {
    onLoadingChange?.(isExtracting || isValidating);
  }, [isExtracting, isValidating, onLoadingChange]);

  const handleTextChange = useCallback((value: string) => {
    setCitations(value);
    // Don't extract on every keystroke - only when validating
    setExtractedCitations([]);

    // Always auto-clean text for special characters
    if (value.trim()) {
      try {
        const result = processText(value);
        setTextProcessing(result);

        if (result.hasChanges) {
          setCitations(result.cleanedText);
          toast({
            title: "Text Auto-Cleaned",
            description: `Converted ${result.nonAsciiCount} special characters to ASCII-safe equivalents.`,
            duration: 2000,
          });
        }
      } catch (error) {
        toast({
          title: "Text Processing Error",
          description: error instanceof Error ? error.message : "Failed to process text",
          variant: "destructive",
        });
      }
    } else {
      const analysis = getTextAnalysis(value);
      setTextProcessing({
        cleanedText: value,
        originalText: value,
        hasChanges: false,
        characterCount: analysis.totalChars,
        nonAsciiCount: analysis.nonAsciiChars
      });
    }
  }, [toast]);


  const convertExtractionToValidation = useCallback(async (text: string): Promise<CitationResult[]> => {
    // Get the extraction result which now includes courtListenerData
    const extractionResult = await CitationExtractorService.extractCitations(text);

    if (!extractionResult.courtListenerData || extractionResult.courtListenerData.length === 0) {
      // Fallback if no data
      return extractedCitations.map((citation) => ({
        id: `citation-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        originalCitation: citation.text,
        status: 'warning' as const,
        details: 'Citation extracted but validation data unavailable.',
        recommendations: 'Manually verify this citation.',
      }));
    }

    // Process CourtListener data to create proper validation results
    const results: CitationResult[] = extractionResult.courtListenerData.map((item: CourtListenerResponse) => {
      const hasCluster = item.clusters && item.clusters.length > 0;
      const cluster = hasCluster ? item.clusters[0] : null;

      // Determine status based on CourtListener response
      let status: 'valid' | 'warning' | 'invalid' = 'invalid';
      let details = '';
      let recommendations = '';

      // Check status code first - 404 is always invalid
      if (item.status === 404) {
        const originalCitation = item.citation || '';

        // Check if this is a LEXIS or Westlaw citation
        const isLexisCitation = /LEXIS/i.test(originalCitation);
        const isWestlawCitation = /\bWL\b/.test(originalCitation);

        if (isLexisCitation || isWestlawCitation) {
          const citationType = isLexisCitation ? 'LEXIS' : 'Westlaw';
          status = 'info'; // Special status for proprietary citations
          details = `${citationType} citation not found in CourtListener's public database. ${citationType} citations are proprietary and not included in CourtListener's index of official reporters.`;
          recommendations = `This ${citationType} citation may be valid but cannot be auto-verified through CourtListener. Consider finding the official reporter citation (e.g., F.3d, U.S., etc.) for verification, or verify manually through ${citationType}.`;
        } else {
          status = 'invalid';
          details = item.error_message || 'Citation not found in CourtListener database.';
          recommendations = 'Check citation format and try again.';
        }
      } else if (item.status === 200 && hasCluster) {
        // Citation found, but check if details match
        const originalCitation = item.citation || '';
        const normalizedCitation = item.normalized_citations?.[0] || '';
        const caseName = cluster?.case_name || '';

        // Extract the primary citation from the cluster (first citation in the array)
        const primaryCitation = cluster?.citations?.[0];

        // Build what CourtListener actually found
        let foundCitation = '';
        if (primaryCitation) {
          foundCitation = `${primaryCitation.volume} ${primaryCitation.reporter} ${primaryCitation.page}`;
        }

        // Check if citation is incomplete (missing case name)
        const hasPartiesInOriginal = /v\./i.test(originalCitation) || /\bv\b/i.test(originalCitation);

        // Check for case name mismatch (if user provided a case name)
        let hasCaseNameMismatch = false;
        if (hasPartiesInOriginal && caseName) {
          // Extract case name from original citation (text before the volume number)
          const caseNameMatch = originalCitation.match(/^(.+?),?\s+\d+/);
          const originalCaseName = caseNameMatch ? caseNameMatch[1].trim() : '';

          // Compare case names (case-insensitive, allowing for short names)
          if (originalCaseName) {
            const normalizedOriginal = originalCaseName.toLowerCase().replace(/[,\.]/g, '');
            const normalizedFound = caseName.toLowerCase();
            hasCaseNameMismatch = !normalizedFound.includes(normalizedOriginal) &&
              !normalizedOriginal.includes(normalizedFound.split(' v. ')[0]);
          }
        }

        // Check for page number mismatches
        const hasMismatch = foundCitation &&
          originalCitation.trim() !== foundCitation.trim() &&
          normalizedCitation.trim() !== foundCitation.trim();

        if (hasCaseNameMismatch) {
          status = 'warning';
          details = `Citation found but case name doesn't match. Expected case name in citation but found "${caseName}".`;
          recommendations = 'Verify the case name. This may indicate a different case or citation error.';
        } else if (hasMismatch) {
          status = 'warning';
          details = `Citation found but details don't match. Expected "${originalCitation}" but found "${foundCitation}" for case "${caseName}".`;
          recommendations = 'Verify the citation details. This may indicate a page number error or different case.';
        } else {
          // Valid - citation found and matches (with or without case name)
          status = 'valid';
          details = 'Citation verified in CourtListener database.';
          recommendations = 'Citation is correctly formatted and valid.';
        }
      } else if (item.status === 200 && !hasCluster) {
        // Citation recognized but no case data
        status = 'warning';
        details = 'Citation recognized but detailed case information not available.';
        recommendations = 'Citation appears valid but verify case details manually.';
      } else if (item.error_message) {
        // Other errors (non-404) with error messages
        status = 'warning';
        details = `CourtListener error: ${item.error_message}`;
        recommendations = 'Check citation format and try again.';
      } else {
        // Other status codes (300s, 400s, etc.)
        status = 'warning';
        details = `Citation validation returned status ${item.status}. May have formatting issues.`;
        recommendations = 'Review citation for potential formatting issues or incomplete information.';
      }

      return {
        id: `citation-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        originalCitation: item.citation,
        status,
        caseName: cluster?.case_name,
        courtName: cluster?.court?.full_name,
        filingDate: cluster?.date_filed,
        normalizedCitation: item.normalized_citations?.[0],
        courtListenerUrl: cluster?.absolute_url,
        details,
        recommendations,
        courtListenerData: item,
      };
    });

    // Deduplicate results by cluster ID (same case should only appear once)
    const deduplicatedResults = deduplicateByClusterId(results);

    // Sort results: invalid first, then warning, then info (LEXIS/Westlaw), then valid
    const sortedResults = deduplicatedResults.sort((a, b) => {
      const statusPriority = { 'invalid': 0, 'warning': 1, 'info': 2, 'valid': 3 };
      return (statusPriority[a.status as keyof typeof statusPriority] || 0) - (statusPriority[b.status as keyof typeof statusPriority] || 0);
    });

    return sortedResults;
  }, [extractedCitations]);

  const handlePdfTextExtracted = useCallback((text: string, filename: string) => {
    // Directly set the citations text (already cleaned by PdfUpload component)
    setCitations(text);

    // Update text processing stats
    const analysis = getTextAnalysis(text);
    setTextProcessing({
      cleanedText: text,
      originalText: text,
      hasChanges: false,
      characterCount: analysis.totalChars,
      nonAsciiCount: analysis.nonAsciiChars
    });

    toast({
      title: "PDF Text Extracted",
      description: `Successfully extracted ${text.length.toLocaleString()} characters from ${filename}. Ready to validate citations.`,
    });
  }, [toast]);

  const handleValidate = async () => {
    const sanitizedInput = DOMPurify.sanitize(citations);
    if (!sanitizedInput.trim()) return;

    // Step 1: Optionally extract citation sentences (client-side pre-processing)
    let textToValidate = sanitizedInput;
    if (sentenceExtractionEnabled) {
      const extractionResult = citationSentenceExtractor.extractCitationSentences(sanitizedInput);

      if (extractionResult.extractedText && extractionResult.metadata.citationSentences > 0) {
        textToValidate = extractionResult.extractedText;
        setExtractionMetadata(extractionResult.metadata);

        toast({
          title: "Citation Sentences Extracted",
          description: `Reduced text by ${extractionResult.metadata.reductionPercent}% (${extractionResult.metadata.citationSentences} sentences with citations). Processing optimized text...`,
          duration: 3000,
        });
      } else if (extractionResult.metadata.citationSentences === 0) {
        toast({
          title: "No Citations Detected",
          description: "No citation patterns found in text. Proceeding with full text validation.",
          variant: "destructive",
        });
        setExtractionMetadata(null);
      }
    } else {
      setExtractionMetadata(null);
    }

    // Step 2: Extract AND validate citations using the Edge Function
    // The Edge Function calls CourtListener which returns both extraction and validation data
    setIsExtracting(true);
    setIsValidating(true);

    try {
      const extractionResult = await CitationExtractorService.extractCitations(textToValidate);
      setExtractedCitations(extractionResult.citations);

      if (extractionResult.count === 0) {
        toast({
          title: "No Citations Found",
          description: "No legal citations were detected in your text. Please check your input.",
          variant: "destructive",
        });
        setIsExtracting(false);
        setIsValidating(false);
        return;
      }

      toast({
        title: "Citations Extracted & Validated",
        description: `Found and validated ${extractionResult.count} citation${extractionResult.count !== 1 ? 's' : ''}.`,
      });

      // The extraction result already contains validation data from CourtListener
      // Convert it to CitationResult format
      const validationResults = await convertExtractionToValidation(sanitizedInput);

      setIsExtracting(false);
      setIsValidating(false);

      onValidate?.(validationResults);

    } catch (error) {
      setIsExtracting(false);
      setIsValidating(false); // ADD THIS - reset validation state
      toast({
        title: "Validation Failed",
        description: error instanceof Error ? error.message : "Failed to validate citations. Please try again.",
        variant: "destructive",
      });
    }
  };

  const validateExtractedCitations = async (cleanText: string) => {

    const densityAnalysis = analyzeCitationDensity(cleanText);

    if (cleanText.length > 60000) {
      toast({
        title: "Processing Large Document",
        description: `Document contains ${cleanText.length.toLocaleString()} characters. Using smart chunking for optimal processing.`,
      });

      const chunks = chunkTextForAPI(cleanText, 60000);
      await handleChunkedValidation(chunks, densityAnalysis);
      return;
    }

    await handleSingleValidation(cleanText);
  };

  const handleChunkedValidation = async (chunks: string[], densityAnalysis: ReturnType<typeof analyzeCitationDensity>) => {
    setIsValidating(true);

    setChunkingInfo({
      totalChunks: chunks.length,
      currentChunk: 0,
      estimatedCitations: densityAnalysis.estimatedCitations,
      citationDensity: densityAnalysis.citationDensity
    });

    try {
      toast({
        title: "Processing Large Document",
        description: `Split into ${chunks.length} chunks. Estimated ${densityAnalysis.estimatedCitations} citations (${densityAnalysis.citationDensity.toFixed(1)} per 1000 chars).`,
      });

      const allResults: CitationResult[] = [];

      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];

        setChunkingInfo(prev => prev ? { ...prev, currentChunk: i + 1 } : null);

        const chunkResults = await courtListenerService.validateCitationsQueued(chunk);
        allResults.push(...chunkResults);

        if (i < chunks.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }

      const deduplicatedResults = deduplicateAcrossChunks(allResults);

      onValidate?.(deduplicatedResults);

      toast({
        title: "Validation Complete",
        description: `Found ${deduplicatedResults.length} unique citations across ${chunks.length} chunks.`,
      });

    } catch (error) {
      if (error instanceof Error && error.message.includes('Rate limit')) {
        toast({
          title: "Rate Limit Reached",
          description: "CourtListener API rate limit exceeded. The system will automatically retry with intelligent backoff. Large documents may take several minutes to process.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Validation Error",
          description: error instanceof Error ? error.message : "An unexpected error occurred during validation.",
          variant: "destructive",
        });
      }
    } finally {
      setIsValidating(false);
      setChunkingInfo(null);
    }
  };

  const deduplicateAcrossChunks = (results: CitationResult[]): CitationResult[] => {
    const seen = new Set<string>();
    const deduplicated: CitationResult[] = [];

    for (const result of results) {
      const key = result.originalCitation.toLowerCase().trim();
      if (!seen.has(key)) {
        seen.add(key);
        deduplicated.push(result);
      }
    }

    return deduplicated.sort((a, b) => {
      const statusOrder = { valid: 0, warning: 1, invalid: 2 };
      return statusOrder[a.status] - statusOrder[b.status];
    });
  };

  const handleSingleValidation = async (text: string) => {
    setIsValidating(true);

    try {
      const results = await courtListenerService.validateCitations(text);

      // Create a map of validated citations
      const validatedCitationTexts = new Set(
        results.map(r => r.originalCitation.toLowerCase().trim())
      );

      // Add "not found" results for any extracted citations that weren't validated
      const allResults = [...results];
      for (const extracted of extractedCitations) {
        if (!validatedCitationTexts.has(extracted.text.toLowerCase().trim())) {
          allResults.push({
            id: `not-found-${Date.now()}-${Math.random()}`,
            originalCitation: extracted.text,
            status: 'invalid' as const,
            details: 'Citation not found in CourtListener database. This may be due to incorrect formatting, a typo, or the case not being in the database.',
            recommendations: 'Verify the citation format and check for typos. Consider searching CourtListener directly to confirm the citation exists.',
          });
        }
      }

      const extractedCount = extractedCitations.length;
      const validatedCount = results.length;
      const notFoundCount = extractedCount - validatedCount;

      toast({
        title: "Validation Complete",
        description: notFoundCount > 0
          ? `Validated ${validatedCount} of ${extractedCount} extracted citations. ${notFoundCount} citation${notFoundCount !== 1 ? 's were' : ' was'} not found in CourtListener.`
          : `Successfully validated ${validatedCount} citation${validatedCount !== 1 ? 's' : ''}.`,
      });

      onValidate?.(allResults);
    } catch (error) {
      if (error instanceof Error && error.message.includes('64000 characters')) {
        toast({
          title: "Text Too Long",
          description: "Your input exceeds the 64,000 character limit. Please reduce your text length and try again.",
          variant: "destructive",
        });
      } else if (error instanceof Error && error.message.includes('400')) {
        toast({
          title: "Validation Error",
          description: "There was an issue processing your request. Please check your text length and try again.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Validation Failed",
          description: error instanceof Error ? error.message : 'Unknown error occurred',
          variant: "destructive",
        });
      }

      const errorResult: CitationResult = {
        id: 'error-' + Date.now(),
        originalCitation: citations,
        status: 'invalid',
        details: `Validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        recommendations: 'Check your internet connection and API configuration. Try again in a moment.'
      };
      onValidate?.([errorResult]);
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-4 border-amber-200 bg-amber-50">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
          <div>
            <h3 className="text-sm font-medium text-gray-900">CiteSight is a tool, not a legal expert</h3>
            <p className="text-xs text-gray-900 mt-1">
              This is an open-source tool and is not intended to replace professional legal expertise or work. Always verify critical citations manually.
              Not intended as a replacement for professional legal research.
            </p>
          </div>
        </div>
      </Card>

      <Card className="p-6 bg-white border-gray-200">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold text-gray-900">Enter Citations for Validation</h2>
          </div>

          <p className="text-sm text-gray-900">
            Upload a PDF document or paste your legal citations below. CiteSight will automatically
            clean special characters, extract citations, and validate them using the CourtListener database.
          </p>

          <PdfUpload
            onTextExtracted={handlePdfTextExtracted}
            disabled={isValidating || isExtracting}
          />

          <Textarea
            placeholder="Enter your citations here... 

Examples:
- Brown v. Board of Education, 347 U.S. 483 (1954)
- Miranda v. Arizona, 384 U.S. 436 (1966)
- Or paste text from your brief containing embedded citations..."
            value={citations}
            onChange={(e) => handleTextChange(e.target.value)}
            className="min-h-[200px] resize-none bg-gray-50 border-gray-200 placeholder:text-gray-700 text-gray-900"
          />

          {textProcessing && (
            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-gray-900">
                  {textProcessing.characterCount.toLocaleString()} characters
                  {textProcessing.characterCount > 60000 && (
                    <span className="text-amber-600 ml-1">
                      (will use chunking for large document)
                    </span>
                  )}
                </span>
                {textProcessing.nonAsciiCount > 0 && (
                  <Badge variant="outline" className="text-xs border-gray-400 text-gray-900 bg-gray-50">
                    <Info className="h-3 w-3 mr-1" />
                    {textProcessing.nonAsciiCount} special chars
                  </Badge>
                )}
                {textProcessing.hasChanges && (
                  <Badge variant="secondary" className="text-xs">
                    ✓ Auto-cleaned
                  </Badge>
                )}
                {extractedCitations.length > 0 && (
                  <Badge variant="outline" className="text-xs border-gray-300 text-gray-900">
                    <Info className="h-3 w-3 mr-1" />
                    {extractedCitations.length} citations extracted
                  </Badge>
                )}
              </div>
            </div>
          )}

          {extractionMetadata && (
            <Card className="p-3 bg-green-50 border-green-200">
              <div className="flex items-start gap-3">
                <Zap className="h-5 w-5 text-green-600 mt-0.5" />
                <div className="flex-1">
                  <h4 className="text-sm font-medium text-gray-900">Citation Extraction Optimization</h4>
                  <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                    <div>
                      <div className="text-gray-600">Original Size</div>
                      <div className="font-semibold text-gray-900">{(extractionMetadata.originalLength / 1000).toFixed(1)}K chars</div>
                    </div>
                    <div>
                      <div className="text-gray-600">Extracted Size</div>
                      <div className="font-semibold text-gray-900">{(extractionMetadata.extractedLength / 1000).toFixed(1)}K chars</div>
                    </div>
                    <div>
                      <div className="text-gray-600">Reduction</div>
                      <div className="font-semibold text-green-600">{extractionMetadata.reductionPercent}%</div>
                    </div>
                    <div>
                      <div className="text-gray-600">Citation Sentences</div>
                      <div className="font-semibold text-gray-900">{extractionMetadata.citationSentences}/{extractionMetadata.totalSentences}</div>
                    </div>
                  </div>
                  <p className="text-xs text-gray-600 mt-2">
                    ⚡ Faster processing and reduced API costs by extracting only sentences containing citations (±50 char context).
                  </p>
                </div>
              </div>
            </Card>
          )}

          {chunkingInfo && (
            <div className="bg-muted/50 p-3 rounded-lg border">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Info className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">Processing Large Document</span>
                </div>
                <Badge variant="outline">
                  Chunk {chunkingInfo.currentChunk} of {chunkingInfo.totalChunks}
                </Badge>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Estimated Citations: {chunkingInfo.estimatedCitations}</span>
                  <span>Density: {chunkingInfo.citationDensity.toFixed(1)}/1000 chars</span>
                </div>

                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{
                      width: `${(chunkingInfo.currentChunk / chunkingInfo.totalChunks) * 100}%`
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <Switch
                id="sentence-extraction"
                checked={sentenceExtractionEnabled}
                onCheckedChange={setSentenceExtractionEnabled}
              />
              <label htmlFor="sentence-extraction" className="text-sm text-gray-900 flex items-center gap-1">
                <Zap className="h-3.5 w-3.5 text-green-600" />
                Smart extraction (faster, lower cost)
              </label>
            </div>

            <Button
              onClick={handleValidate}
              disabled={!citations.trim() || isValidating || isExtracting}
              className="ml-auto"
            >
              {isExtracting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Extracting Citations...
                </>
              ) : isValidating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  {chunkingInfo ? `Processing Chunk ${chunkingInfo.currentChunk}...` : 'Validating...'}
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Validate Citations
                </>
              )}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default CitationValidationV2;
