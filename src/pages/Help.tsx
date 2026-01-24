import { Helmet } from "react-helmet-async";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useNavigate } from "react-router-dom";
import {
  FileText,
  Key,
  Github,
  CheckCircle,
  AlertTriangle,
  XCircle,
  ArrowRight,
  ExternalLink,
} from "lucide-react";

const Help = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Helmet>
        <title>Help - CiteSight | Citation Validation Tool</title>
        <meta name="description" content="Learn how to use CiteSight for legal citation validation. Get your CourtListener API key and start validating citations." />
      </Helmet>
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8 max-w-4xl">
        <div className="space-y-8">
          {/* Page Header */}
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-bold text-foreground">
              How CiteSight Works
            </h1>
            <p className="text-xl text-muted-foreground">
              Free, open-source legal citation validation
            </p>
          </div>

          {/* How It Works */}
          <Card className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <FileText className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-semibold">Citation Validation Process</h2>
            </div>
            <div className="space-y-4 text-muted-foreground">
              <p>
                CiteSight validates legal citations by checking them against the
                CourtListener database, maintained by the Free Law Project. Here's how it works:
              </p>
              <ol className="list-decimal list-inside space-y-2 ml-4">
                <li>Paste your legal text or upload a PDF document</li>
                <li>CiteSight extracts citations using pattern matching</li>
                <li>Each citation is validated against CourtListener's database</li>
                <li>Results are color-coded for quick review</li>
              </ol>
            </div>
          </Card>

          {/* Traffic Light System */}
          <Card className="p-6">
            <h2 className="text-2xl font-semibold mb-4">Validation Results</h2>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="flex items-start gap-3 p-4 rounded-lg bg-green-50 border border-green-200">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <h3 className="font-medium text-green-800">Valid</h3>
                  <p className="text-sm text-green-700">Citation found and verified in the database</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-lg bg-yellow-50 border border-yellow-200">
                <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                <div>
                  <h3 className="font-medium text-yellow-800">Warning</h3>
                  <p className="text-sm text-yellow-700">Found but may have discrepancies</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-lg bg-red-50 border border-red-200">
                <XCircle className="h-5 w-5 text-red-600 mt-0.5" />
                <div>
                  <h3 className="font-medium text-red-800">Invalid</h3>
                  <p className="text-sm text-red-700">Citation not found or incorrectly formatted</p>
                </div>
              </div>
            </div>
          </Card>

          {/* API Key Setup */}
          <Card className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <Key className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-semibold">Getting Your API Key</h2>
            </div>
            <div className="space-y-4 text-muted-foreground">
              <p>
                CiteSight requires a CourtListener API key to validate citations.
                The free tier provides 5,000 requests per hour.
              </p>
              <ol className="list-decimal list-inside space-y-2 ml-4">
                <li>
                  Visit{" "}
                  <a
                    href="https://www.courtlistener.com/help/api/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline inline-flex items-center gap-1"
                  >
                    CourtListener API Help
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
                <li>Create a free account or sign in</li>
                <li>Generate an API token from your profile</li>
                <li>Add the token to your <code className="bg-muted px-1 rounded">.env.local</code> file</li>
              </ol>
              <div className="mt-4 p-4 bg-muted rounded-lg">
                <code className="text-sm">
                  VITE_COURTLISTENER_API_KEY=your_api_key_here
                </code>
              </div>
            </div>
          </Card>

          {/* GitHub Link */}
          <Card className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <Github className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-semibold">Open Source</h2>
            </div>
            <div className="space-y-4 text-muted-foreground">
              <p>
                CiteSight is free and open source. View the code, report issues,
                or contribute on GitHub.
              </p>
              <Button variant="outline" asChild>
                <a
                  href="https://github.com/your-org/citesight"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2"
                >
                  <Github className="h-4 w-4" />
                  View on GitHub
                  <ExternalLink className="h-3 w-3" />
                </a>
              </Button>
            </div>
          </Card>

          {/* CTA */}
          <div className="text-center pt-4">
            <Button size="lg" onClick={() => navigate('/')}>
              Start Validating Citations
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Help;
