import { useState } from "react";
import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LandingHero from "@/components/LandingHero";
import CitationValidationV2 from "@/components/CitationValidation-v2";
import ResultsDisplay from "@/components/ResultsDisplay";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertCircle, FileText } from "lucide-react";
import { type CitationResult } from "@/services/courtListener";
import { useToast } from "@/hooks/use-toast";
import { isSelfHosted } from "@/lib/buildMode";

// Mock validation results for demo
const mockResults: CitationResult[] = [
  {
    id: "1",
    originalCitation: "Brown v. Board of Education, 347 U.S. 483 (1954)",
    status: "valid" as const,
    caseName: "Brown v. Board of Education of Topeka",
    details: "Citation verified successfully. Case found in CourtListener database.",
    recommendations: "Citation is correctly formatted and valid."
  },
  {
    id: "2", 
    originalCitation: "Miranda v. Arizona, 384 U.S. 436 (1966)",
    status: "valid" as const,
    caseName: "Miranda v. Arizona", 
    details: "Citation verified successfully. Case found in CourtListener database.",
    recommendations: "Citation is correctly formatted and valid."
  },
  {
    id: "3",
    originalCitation: "Smith v. Jones, 123 F.3d 456 (9th Cir. 1999)", 
    status: "warning" as const,
    caseName: "Smith v. Jones Industries, Inc.",
    details: "Citation found but case name discrepancy detected.",
    recommendations: "Verify complete case name includes 'Industries, Inc.' for accuracy."
  },
  {
    id: "4",
    originalCitation: "Fake v. Citation, 999 U.S. 999 (2025)",
    status: "invalid" as const,
    details: "Citation not found in CourtListener database. May be fictional or incorrectly formatted.",
    recommendations: "Double-check citation format and verify case exists. Consider alternative sources."
  }
];

const Index = () => {
  const { toast } = useToast();
  const [currentView, setCurrentView] = useState<'landing' | 'demo'>(
    isSelfHosted() ? 'demo' : 'landing'
  );
  const [validationResults, setValidationResults] = useState<typeof mockResults>([]);
  const [isValidating, setIsValidating] = useState(false);

  const handleGetStarted = () => {
    setCurrentView('demo');
  };

  const handleLearnMore = () => {
    setCurrentView('demo');
  };

  const handleValidate = async (results: CitationResult[]) => {
    setValidationResults(results);
  };

  const handleExportPDF = async () => {
    if (validationResults.length === 0) return;

    try {
      const { PDFExportService } = await import('@/services/pdfExport');
      await PDFExportService.exportToPDF(validationResults, undefined);

      toast({
        title: "PDF Generated",
        description: "Your citation report has been generated.",
      });
    } catch (error) {
      console.error('PDF export failed:', error);
      toast({
        title: "Export Failed",
        description: "Failed to export PDF. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (currentView === 'landing') {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Helmet>
          <title>CiteSight - Professional Legal Citation Validation | AI-Powered Citation Checker</title>
          <meta name="description" content="CiteSight validates legal citations instantly using CourtListener's database. Smart chunking, rate limiting, and PDF reports for law firms." />
          <meta name="robots" content="index, follow" />
          <link rel="canonical" href="https://citesight.com/" />

          {/* Open Graph */}
          <meta property="og:title" content="CiteSight - Professional Legal Citation Validation" />
          <meta property="og:description" content="Validate legal citations instantly with AI-powered accuracy. Smart chunking for unlimited document sizes." />
          <meta property="og:type" content="website" />
          <meta property="og:url" content="https://citesight.com/" />
          <meta property="og:image" content="https://citesight.com/site-preview.png" />

          {/* Twitter Card */}
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:title" content="CiteSight - Professional Legal Citation Validation" />
          <meta name="twitter:description" content="Validate legal citations instantly with AI-powered accuracy." />
          <meta name="twitter:image" content="https://citesight.com/site-preview.png" />
        </Helmet>
        <Header />
        <LandingHero
          onGetStarted={handleGetStarted}
          onLearnMore={handleLearnMore}
        />
        <Footer />
      </div>
    );
  }

  if (currentView === 'demo') {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <Helmet>
          <title>Validate Citations - CiteSight | Legal Citation Validation Tool</title>
          <meta name="description" content="Validate your legal citations with CiteSight. Instant verification using CourtListener's comprehensive database." />
          <meta name="robots" content="index, follow" />
        </Helmet>
        <Header />
        <main className="container mx-auto px-4 py-8 flex-1">
          {/* Demo Interface */}
          <div className="grid lg:grid-cols-2 gap-8">
            <div>
              <CitationValidationV2
                onValidate={handleValidate}
                onLoadingChange={setIsValidating}
              />
            </div>

            <div>
              {isValidating ? (
                <Card className="p-8 text-center bg-white border-gray-200">
                  <div className="space-y-6">
                    <div className="flex justify-center">
                      <div className="relative">
                        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <FileText className="h-6 w-6 text-primary" />
                        </div>
                      </div>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">Validating Citations</h3>
                      <p className="text-sm text-gray-600">
                        Extracting and validating citations using CourtListener's database...
                      </p>
                      <p className="text-xs text-gray-500 mt-2">
                        This may take 10-15 seconds
                      </p>
                    </div>
                    <div className="flex justify-center gap-2">
                      <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                      <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                      <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                  </div>
                </Card>
              ) : validationResults.length > 0 ? (
                <div className="space-y-6">
                  <ResultsDisplay results={validationResults} />

                  <div className="flex gap-4">
                    <Button
                      onClick={handleExportPDF}
                      variant="outline"
                      className="flex-1 border-gray-300 text-gray-900 hover:bg-gray-100"
                    >
                      <FileText className="h-4 w-4 mr-2 text-red-600" />
                      Export PDF Report
                    </Button>
                  </div>
                </div>
              ) : (
                <Card className="p-8 text-center bg-gray-50 border-gray-200">
                  <div className="space-y-4">
                    <AlertCircle className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="text-lg font-semibold text-gray-900">No Results Yet</h3>
                    <p className="text-sm text-gray-900">
                      Enter your citations on the left to see validation results here.
                    </p>
                  </div>
                </Card>
              )}
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return null;
};

export default Index;
