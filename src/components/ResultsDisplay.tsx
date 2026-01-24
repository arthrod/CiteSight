import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, AlertTriangle, XCircle, RefreshCw, ChevronLeft, ChevronRight, ChevronDown, ChevronUp, FileText, ArrowRight, Info, Hash } from "lucide-react";
import { type CitationResult } from "@/services/courtListener";

interface ResultsDisplayProps {
  results: CitationResult[];
  onExportPDF?: () => void;
  onRefresh?: () => void;
}

const RESULTS_PER_PAGE = 5;

const ResultsDisplay = ({ results = [], onExportPDF, onRefresh }: ResultsDisplayProps) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
  
  const validCount = results.filter(r => r.status === 'valid').length;
  const warningCount = results.filter(r => r.status === 'warning').length;
  const invalidCount = results.filter(r => r.status === 'invalid').length;
  const infoCount = results.filter(r => r.status === 'info').length;

  // Calculate total instances for each status
  const validInstances = results.filter(r => r.status === 'valid').reduce((sum, r) => sum + (r.instanceCount || 1), 0);
  const warningInstances = results.filter(r => r.status === 'warning').reduce((sum, r) => sum + (r.instanceCount || 1), 0);
  const invalidInstances = results.filter(r => r.status === 'invalid').reduce((sum, r) => sum + (r.instanceCount || 1), 0);
  const infoInstances = results.filter(r => r.status === 'info').reduce((sum, r) => sum + (r.instanceCount || 1), 0);
  
  // Calculate pagination
  const totalPages = Math.ceil(results.length / RESULTS_PER_PAGE);
  const startIndex = (currentPage - 1) * RESULTS_PER_PAGE;
  const endIndex = Math.min(startIndex + RESULTS_PER_PAGE, results.length);
  const paginatedResults = results.slice(startIndex, endIndex);
  
  const handlePreviousPage = () => {
    setCurrentPage(prev => Math.max(1, prev - 1));
  };
  
  const handleNextPage = () => {
    setCurrentPage(prev => Math.min(totalPages, prev + 1));
  };
  
  const toggleExpanded = (id: string) => {
    setExpandedCards(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'valid':
        return <CheckCircle className="h-5 w-5 text-success" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-warning" />;
      case 'invalid':
        return <XCircle className="h-5 w-5 text-error" />;
      case 'info':
        return <Info className="h-5 w-5 text-blue-600" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'valid':
        return <Badge className="bg-success text-success-foreground">✓ Valid</Badge>;
      case 'warning':
        return <Badge className="bg-warning text-warning-foreground">⚠ Needs Review</Badge>;
      case 'invalid':
        return <Badge className="bg-error text-error-foreground">✗ Invalid</Badge>;
      case 'info':
        return <Badge className="bg-blue-100 text-blue-800 border-blue-300">ℹ LEXIS/Westlaw</Badge>;
      default:
        return null;
    }
  };

  if (results.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <Card className="p-6 bg-white border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Validation Results</h2>
        </div>

        <div className="grid grid-cols-4 gap-4">
          <div className="text-center p-4 bg-red-50 rounded-lg border border-red-200">
            <div className="text-2xl font-bold text-red-600">{invalidCount}</div>
            <div className="text-sm text-gray-900">Invalid</div>
            {invalidInstances > invalidCount && (
              <div className="text-xs text-gray-600 mt-1">({invalidInstances} instances)</div>
            )}
          </div>
          <div className="text-center p-4 bg-amber-50 rounded-lg border border-amber-200">
            <div className="text-2xl font-bold text-amber-600">{warningCount}</div>
            <div className="text-sm text-gray-900">Need Review</div>
            {warningInstances > warningCount && (
              <div className="text-xs text-gray-600 mt-1">({warningInstances} instances)</div>
            )}
          </div>
          <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="text-2xl font-bold text-blue-600">{infoCount}</div>
            <div className="text-sm text-gray-900">LEXIS/Westlaw</div>
            {infoInstances > infoCount && (
              <div className="text-xs text-gray-600 mt-1">({infoInstances} instances)</div>
            )}
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
            <div className="text-2xl font-bold text-green-600">{validCount}</div>
            <div className="text-sm text-gray-900">Valid</div>
            {validInstances > validCount && (
              <div className="text-xs text-gray-600 mt-1">({validInstances} instances)</div>
            )}
          </div>
        </div>
      </Card>

      {/* Individual Results */}
      <div className="space-y-4">
        {paginatedResults.map((result) => {
          const isExpanded = expandedCards.has(result.id);
          
          return (
            <Card key={result.id} className="p-4 bg-white border-gray-200">
              <div className="flex items-start gap-4">
                {getStatusIcon(result.status)}
                
                <div className="flex-1 space-y-2">
                  {/* Compact Summary - Always Visible */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <h3 className="font-medium line-clamp-1 text-gray-900">{result.originalCitation}</h3>
                      {result.instanceCount && result.instanceCount > 1 && (
                        <Badge variant="secondary" className="shrink-0 bg-gray-100 text-gray-700 text-xs">
                          <Hash className="h-3 w-3 mr-1" />
                          {result.instanceCount}x
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusBadge(result.status)}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleExpanded(result.id)}
                        className="h-8 px-2 text-gray-900 hover:bg-gray-100"
                      >
                        {isExpanded ? (
                          <>
                            <ChevronUp className="h-4 w-4 mr-1" />
                            Collapse
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-4 w-4 mr-1" />
                            Expand
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                  {/* Expanded Details - Conditionally Visible */}
                  {isExpanded && (
                    <div className="space-y-2 pt-2 border-t border-gray-200">
                      {result.caseName && (
                        <p className="text-sm text-gray-900">
                          <strong className="text-gray-900">Found:</strong> {result.caseName}
                        </p>
                      )}
                      
                      {result.courtListenerData?.clusters?.[0] && (
                        <div className="text-sm text-gray-900 space-y-1">
                          {result.courtListenerData.clusters[0].court?.full_name && (
                            <p><strong className="text-gray-900">Court:</strong> {result.courtListenerData.clusters[0].court.full_name}</p>
                          )}
                          {result.courtListenerData.clusters[0].date_filed && (
                            <p><strong className="text-gray-900">Date Filed:</strong> {new Date(result.courtListenerData.clusters[0].date_filed).toLocaleDateString()}</p>
                          )}
                          {result.courtListenerData.normalized_citations?.length > 0 && (
                            <p><strong className="text-gray-900">Normalized Citation:</strong> {result.courtListenerData.normalized_citations[0]}</p>
                          )}
                          {result.courtListenerData.clusters[0].absolute_url && (
                            <div className="mt-2">
                              <a href={`https://www.courtlistener.com${result.courtListenerData.clusters[0].absolute_url}`} 
                                 target="_blank" 
                                 rel="noopener noreferrer">
                                <Button 
                                  size="sm"
                                  variant="outline"
                                  className="bg-amber-50 border-amber-200 text-gray-900 hover:bg-amber-100 font-medium"
                                >
                                  View Case Details
                                  <ArrowRight className="ml-2 h-4 w-4" />
                                </Button>
                              </a>
                            </div>
                          )}
                        </div>
                      )}
                      
                      {result.details && (
                        <p className="text-sm text-gray-900 mt-2">{result.details}</p>
                      )}
                      
                      {result.recommendations && (
                        <div className="p-3 bg-gray-50 rounded-md border border-gray-200">
                          <p className="text-sm text-gray-900">
                            <strong>Recommendation:</strong> {result.recommendations}
                          </p>
                        </div>
                      )}

                      {/* Show citation variations when multiple instances found */}
                      {result.instances && result.instances.length > 1 && (
                        <div className="text-sm space-y-1">
                          <p className="font-medium text-gray-900">Found as:</p>
                          <ul className="list-disc list-inside text-gray-700 pl-2">
                            {result.instances.map((instance, idx) => (
                              <li key={idx} className="text-xs">
                                {instance.originalText}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
      
      {/* Pagination Controls */}
      {totalPages > 1 && (
        <Card className="p-4 bg-white border-gray-200">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-900">
              Showing {startIndex + 1}-{Math.min(endIndex, results.length)} of {results.length} citations
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handlePreviousPage}
                disabled={currentPage === 1}
                className="border-gray-300 text-gray-900 hover:bg-gray-100"
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Previous
              </Button>
              <div className="text-sm font-medium px-3 text-gray-900">
                Page {currentPage} of {totalPages}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                className="border-gray-300 text-gray-900 hover:bg-gray-100"
              >
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default ResultsDisplay;