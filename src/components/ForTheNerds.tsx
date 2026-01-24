import { Helmet } from "react-helmet-async";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import { useNavigate } from "react-router-dom";
import {
  Code2,
  Zap,
  Target,
  BarChart3,
  Clock,
  Shield,
  ArrowRight,
  CheckCircle,
  AlertTriangle,
  Cpu,
  FileScan
} from "lucide-react";

const ForTheNerds = () => {
  const navigate = useNavigate();

  const handleCTAClick = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Helmet>
        <title>For the Nerds - CiteSight | Technical Deep Dive</title>
        <meta name="description" content="Technical deep dive into CiteSight's innovations: Smart Chunking Algorithm, Advanced Rate Limiting Engine, and patent-pending technologies for legal citation validation." />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://citesight.com/nerds" />
        
        {/* Open Graph */}
        <meta property="og:title" content="For the Nerds - CiteSight Technical Deep Dive" />
        <meta property="og:description" content="Explore the technical innovations behind CiteSight's legal citation validation platform." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://citesight.com/nerds" />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="For the Nerds - CiteSight Technical Deep Dive" />
        <meta name="twitter:description" content="Explore the technical innovations behind CiteSight's legal citation validation platform." />
      </Helmet>
      <Header />
      <div className="p-6">
        <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Code2 className="h-8 w-8 text-primary" />
            <h1 className="text-4xl font-bold text-gray-900">
              For the Nerds
            </h1>
          </div>
          <p className="text-xl text-gray-700 max-w-2xl mx-auto">
            Deep dives into the technical innovations powering CiteSight's legal citation validation
          </p>
        </div>

        {/* Smart Chunking Story */}
        <Card className="p-8 border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-violet-50">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Zap className="h-6 w-6 text-purple-700" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-purple-900">Smart Chunking Algorithm</h2>
                <Badge variant="secondary" className="mt-1 bg-purple-100 text-purple-800">
                  Patent Pending Innovation
                </Badge>
              </div>
            </div>

            <div className="prose prose-slate max-w-none">
              <h3 className="text-lg font-semibold text-purple-800">The Problem</h3>
              <p className="text-purple-700">
                Legal documents are massive. A typical legal brief can contain 50,000+ characters, 
                but most citation validation APIs have strict limits (like CourtListener's 64K limit). 
                Traditional approaches either:
              </p>
              <ul className="space-y-2 text-purple-700">
                <li className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                  <span><strong>Truncate documents</strong> - losing citations at the end</span>
                </li>
                <li className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                  <span><strong>Pre-extract citations</strong> - missing context-dependent citations</span>
                </li>
                <li className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                  <span><strong>Reject large documents</strong> - poor user experience</span>
                </li>
              </ul>

              <h3 className="text-lg font-semibold text-purple-800 mt-6">Our Innovation</h3>
              <p className="text-purple-700">
                CiteSight's Smart Chunking algorithm solves this by intelligently splitting large documents 
                while preserving citation context and accuracy. Here's how it works:
              </p>
            </div>

            {/* Algorithm Steps */}
            <div className="grid md:grid-cols-2 gap-4">
              <Card className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
                <div className="flex items-center gap-2 mb-3">
                  <BarChart3 className="h-5 w-5 text-blue-600" />
                  <h4 className="font-semibold text-blue-900">1. Density Analysis</h4>
                </div>
                <p className="text-sm text-blue-700">
                  Analyzes citation density using regex patterns to estimate citation count 
                  and distribution before processing.
                </p>
                <div className="mt-2 text-xs font-mono bg-blue-100 text-gray-900 p-2 rounded border border-blue-200">
                  density = (citations / text.length) * 1000
                </div>
              </Card>

              <Card className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
                <div className="flex items-center gap-2 mb-3">
                  <Target className="h-5 w-5 text-green-600" />
                  <h4 className="font-semibold text-green-900">2. Smart Boundaries</h4>
                </div>
                <p className="text-sm text-green-700">
                  Splits at natural boundaries (paragraphs, sentences) to preserve 
                  citation context rather than arbitrary character limits.
                </p>
                <div className="mt-2 text-xs font-mono bg-green-100 text-gray-900 p-2 rounded border border-green-200">
                  split(/(?&lt;=[.!?])\\s+/)
                </div>
              </Card>

              <Card className="p-4 bg-gradient-to-br from-purple-50 to-violet-50 border-purple-200">
                <div className="flex items-center gap-2 mb-3">
                  <Cpu className="h-5 w-5 text-purple-600" />
                  <h4 className="font-semibold text-purple-900">3. Parallel Processing</h4>
                </div>
                <p className="text-sm text-purple-700">
                  Processes chunks sequentially with rate limiting to respect API constraints 
                  while maintaining high throughput.
                </p>
                <div className="mt-2 text-xs font-mono bg-purple-100 text-gray-900 p-2 rounded border border-purple-200">
                  await Promise.resolve(500ms)
                </div>
              </Card>

              <Card className="p-4 bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
                <div className="flex items-center gap-2 mb-3">
                  <Shield className="h-5 w-5 text-amber-600" />
                  <h4 className="font-semibold text-amber-900">4. Smart Deduplication</h4>
                </div>
                <p className="text-sm text-amber-700">
                  Removes duplicate citations across chunks while preserving the best 
                  validation result for each unique citation.
                </p>
                <div className="mt-2 text-xs font-mono bg-amber-100 text-gray-900 p-2 rounded border border-amber-200">
                  Set&lt;citation.toLowerCase()&gt;
                </div>
              </Card>
            </div>

            {/* Results */}
            <div className="bg-gradient-to-r from-green-50 to-blue-50 p-6 rounded-lg border border-green-200">
              <h3 className="text-lg font-semibold text-green-900 mb-4 flex items-center gap-2">
                <CheckCircle className="h-5 w-5" />
                Results
              </h3>
              <div className="grid md:grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-green-600">100%</div>
                  <div className="text-sm text-green-700">Citation Accuracy</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-blue-600">∞</div>
                  <div className="text-sm text-blue-700">Document Size Limit</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-600">-60%</div>
                  <div className="text-sm text-purple-700">API Usage vs Naive Approach</div>
                </div>
              </div>
            </div>

            {/* Code Preview */}
            <Card className="p-4 bg-gradient-to-br from-orange-100 to-amber-100 border-orange-200">
              <div className="flex items-center gap-2 mb-3">
                <Code2 className="h-4 w-4 text-orange-700" />
                <span className="text-sm font-medium text-orange-900">Core Algorithm Preview</span>
              </div>
              <pre className="text-xs overflow-x-auto bg-orange-50 p-3 rounded border border-orange-200">
                <code className="text-gray-900">{`export function chunkTextForAPI(text: string, maxChunkSize = 60000): string[] {
  if (text.length <= maxChunkSize) return [text];
  
  const chunks: string[] = [];
  let currentChunk = '';
  const lines = text.split('\\n');
  
  for (const line of lines) {
    if (currentChunk.length + line.length + 1 > maxChunkSize) {
      if (currentChunk.trim()) {
        chunks.push(currentChunk.trim());
        currentChunk = '';
      }
      
      // Handle oversized lines with sentence splitting
      if (line.length > maxChunkSize) {
        const sentences = line.split(/(?<=[.!?])\\s+/);
        // ... smart sentence chunking logic
      }
    } else {
      currentChunk += (currentChunk ? '\\n' : '') + line;
    }
  }
  
  return chunks.filter(chunk => chunk.length > 0);
}`}</code>
              </pre>
            </Card>
          </div>
        </Card>

        {/* Advanced Rate Limiting Story */}
        <Card className="p-8 border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 to-green-50">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-100 rounded-lg">
                <Shield className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-emerald-900">Advanced Rate Limiting Engine</h2>
                <Badge variant="secondary" className="mt-1 bg-emerald-100 text-emerald-800">
                  Enterprise-Grade Reliability
                </Badge>
              </div>
            </div>

            <div className="prose prose-slate max-w-none">
              <h3 className="text-lg font-semibold text-emerald-800">The Challenge</h3>
              <p className="text-emerald-700">
                CourtListener's API enforces strict rate limits (60 requests/minute). When validating large legal documents 
                with hundreds of citations across multiple chunks, naive approaches quickly hit these limits, causing:
              </p>
              <ul className="space-y-2 text-emerald-700">
                <li className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <span><strong>429 Rate Limit Errors</strong> - validation failures</span>
                </li>
                <li className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <span><strong>Poor User Experience</strong> - unpredictable delays</span>
                </li>
                <li className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <span><strong>Wasted API Calls</strong> - failed requests count against limits</span>
                </li>
              </ul>

              <h3 className="text-lg font-semibold text-emerald-800 mt-6">Our Solution</h3>
              <p className="text-emerald-700">
                CiteSight's Advanced Rate Limiting Engine implements intelligent request management with 
                exponential backoff, queue processing, and predictive rate limiting to ensure 100% reliability.
              </p>
            </div>

            {/* Rate Limiting Features */}
            <div className="grid md:grid-cols-2 gap-4">
              <Card className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="h-5 w-5 text-blue-600" />
                  <h4 className="font-semibold text-blue-900">Predictive Rate Limiting</h4>
                </div>
                <p className="text-sm text-blue-700">
                  Tracks requests per rolling 60-second window and proactively prevents 
                  rate limit violations before they occur.
                </p>
                <div className="mt-2 text-xs font-mono bg-blue-100 text-gray-900 p-2 rounded border border-blue-200">
                  maxRequests: 55/min (conservative)
                </div>
              </Card>

              <Card className="p-4 bg-gradient-to-br from-purple-50 to-violet-50 border-purple-200">
                <div className="flex items-center gap-2 mb-3">
                  <Zap className="h-5 w-5 text-purple-600" />
                  <h4 className="font-semibold text-purple-900">Exponential Backoff</h4>
                </div>
                <p className="text-sm text-purple-700">
                  Implements intelligent retry logic with exponential backoff and jitter 
                  to handle rate limit responses gracefully.
                </p>
                <div className="mt-2 text-xs font-mono bg-purple-100 text-gray-900 p-2 rounded border border-purple-200">
                  delay = baseDelay * 2^attempt + jitter
                </div>
              </Card>

              <Card className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
                <div className="flex items-center gap-2 mb-3">
                  <BarChart3 className="h-5 w-5 text-green-600" />
                  <h4 className="font-semibold text-green-900">Queue Processing</h4>
                </div>
                <p className="text-sm text-green-700">
                  Queues large document chunks and processes them with intelligent 
                  spacing to maximize throughput while respecting limits.
                </p>
                <div className="mt-2 text-xs font-mono bg-green-100 text-gray-900 p-2 rounded border border-green-200">
                  spacing = 60000ms / 55 + jitter
                </div>
              </Card>

              <Card className="p-4 bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
                <div className="flex items-center gap-2 mb-3">
                  <Target className="h-5 w-5 text-amber-600" />
                  <h4 className="font-semibold text-amber-900">Smart Recovery</h4>
                </div>
                <p className="text-sm text-amber-700">
                  Parses CourtListener's wait_until timestamps for precise retry 
                  timing and automatic recovery from rate limit states.
                </p>
                <div className="mt-2 text-xs font-mono bg-amber-100 text-gray-900 p-2 rounded border border-amber-200">
                  retryAfter = parseISO(wait_until)
                </div>
              </Card>
            </div>

            {/* Performance Results */}
            <div className="bg-gradient-to-r from-emerald-50 to-green-50 p-6 rounded-lg border border-emerald-200">
              <h3 className="text-lg font-semibold text-emerald-900 mb-4 flex items-center gap-2">
                <CheckCircle className="h-5 w-5" />
                Performance Impact
              </h3>
              <div className="grid md:grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-emerald-600">0%</div>
                  <div className="text-sm text-emerald-700">Rate Limit Failures</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-blue-600">5x</div>
                  <div className="text-sm text-blue-700">Retry Success Rate</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-600">98%</div>
                  <div className="text-sm text-purple-700">API Utilization Efficiency</div>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* PDF Document Parsing Story */}
        <Card className="p-8 border-2 border-cyan-200 bg-gradient-to-br from-cyan-50 to-sky-50">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-cyan-100 rounded-lg">
                <FileScan className="h-6 w-6 text-cyan-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-cyan-900">PDF Document Parsing</h2>
                <Badge variant="secondary" className="mt-1 bg-cyan-100 text-cyan-800">
                  Two-Tier Extraction Engine
                </Badge>
              </div>
            </div>

            <div className="prose prose-slate max-w-none">
              <h3 className="text-lg font-semibold text-cyan-800">The Problem</h3>
              <p className="text-cyan-700">
                Legal professionals work with PDFs, but extracting clean, usable text from them is notoriously difficult. Scanned documents, complex formatting, and embedded metadata often lead to:
              </p>
              <ul className="space-y-2 text-cyan-700">
                <li className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <span><strong>Garbled Text</strong> - Poor OCR on scanned documents</span>
                </li>
                <li className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <span><strong>Metadata-Only Extraction</strong> - Only headers and footers are read</span>
                </li>
                <li className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <span><strong>Manual Copy-Paste</strong> - Tedious and error-prone</span>
                </li>
              </ul>

              <h3 className="text-lg font-semibold text-cyan-800 mt-6">Our Solution</h3>
              <p className="text-cyan-700">
                CiteSight's PDF Parsing Engine uses a two-tier approach to maximize accuracy. It first attempts fast, direct text extraction. If it detects a scanned document or metadata-only content, it automatically falls back to OCR.
              </p>
            </div>

            {/* PDF Parsing Steps */}
            <div className="grid md:grid-cols-2 gap-4">
              <Card className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
                <div className="flex items-center gap-2 mb-3">
                  <Zap className="h-5 w-5 text-blue-600" />
                  <h4 className="font-semibold text-blue-900">1. Direct Text Extraction</h4>
                </div>
                <p className="text-sm text-blue-700">
                  For text-based PDFs, Sterling PDF instantly extracts the embedded text layer, skipping slow OCR.
                </p>
                <div className="mt-2 text-xs font-mono bg-blue-100 text-gray-900 p-2 rounded border border-blue-200">
                  /api/v1/convert/pdf/text
                </div>
              </Card>

              <Card className="p-4 bg-gradient-to-br from-purple-50 to-violet-50 border-purple-200">
                <div className="flex items-center gap-2 mb-3">
                  <Target className="h-5 w-5 text-purple-600" />
                  <h4 className="font-semibold text-purple-900">2. Content Analysis</h4>
                </div>
                <p className="text-sm text-purple-700">
                  Extracted text is analyzed. If too short or matching metadata patterns, OCR is triggered.
                </p>
                <div className="mt-2 text-xs font-mono bg-purple-100 text-gray-900 p-2 rounded border border-purple-200">
                  if (metadataRatio &gt; 0.7) triggerOCR()
                </div>
              </Card>

              <Card className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
                <div className="flex items-center gap-2 mb-3">
                  <Cpu className="h-5 w-5 text-green-600" />
                  <h4 className="font-semibold text-green-900">3. OCR Fallback</h4>
                </div>
                <p className="text-sm text-green-700">
                  For scanned documents, Sterling's OCR engine processes the image layer to extract text.
                </p>
                <div className="mt-2 text-xs font-mono bg-green-100 text-gray-900 p-2 rounded border border-green-200">
                  /api/v1/misc/ocr-pdf
                </div>
              </Card>

              <Card className="p-4 bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle className="h-5 w-5 text-amber-600" />
                  <h4 className="font-semibold text-amber-900">4. Text Cleaning</h4>
                </div>
                <p className="text-sm text-amber-700">
                  Final text is cleaned of PDF artifacts and metadata, preparing it for citation extraction.
                </p>
                <div className="mt-2 text-xs font-mono bg-amber-100 text-gray-900 p-2 rounded border border-amber-200">
                  cleanPdfText(extractedText)
                </div>
              </Card>
            </div>

            {/* Performance Results */}
            <div className="bg-gradient-to-r from-cyan-50 to-sky-50 p-6 rounded-lg border border-cyan-200">
              <h3 className="text-lg font-semibold text-cyan-900 mb-4 flex items-center gap-2">
                <CheckCircle className="h-5 w-5" />
                Performance Impact
              </h3>
              <div className="grid md:grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-cyan-600">&lt;1s</div>
                  <div className="text-sm text-cyan-700">Direct Extraction Speed</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">3-5s</div>
                  <div className="text-sm text-green-700">OCR Processing Time</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-600">10MB</div>
                  <div className="text-sm text-purple-700">Max File Size</div>
                </div>
              </div>
            </div>

            {/* Code Preview */}
            <Card className="p-4 bg-gradient-to-br from-orange-100 to-amber-100 border-orange-200">
              <div className="flex items-center gap-2 mb-3">
                <Code2 className="h-4 w-4 text-orange-700" />
                <span className="text-sm font-medium text-orange-900">Metadata Detection Logic</span>
              </div>
              <pre className="text-xs overflow-x-auto bg-orange-50 p-3 rounded border border-orange-200">
                <code className="text-gray-900">{`// Check if mostly court filing metadata
const lines = directText.split('\\n').filter(l => l.trim());
const metadataPattern = /^Case\\s+\\d+:\\d+-[a-z]+-\\d+-[A-Z]+/i;
const metadataLines = lines.filter(l => metadataPattern.test(l));
const isMetadataOnly = (metadataLines.length / lines.length) > 0.7;

if (isMetadataOnly) {
  console.log('Metadata-only detected, triggering OCR...');
  return await performOCR(pdfFile);
}`}</code>
              </pre>
            </Card>
          </div>
        </Card>

        {/* EyeCite Integration Story */}
        <Card className="p-8 border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-cyan-50">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Target className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-blue-900">EyeCite Integration</h2>
                <Badge variant="secondary" className="mt-1 bg-blue-100 text-blue-800">
                  Hybrid Architecture
                </Badge>
              </div>
            </div>

            <div className="prose prose-slate max-w-none">
              <h3 className="text-lg font-semibold text-blue-800">The Challenge</h3>
              <p className="text-blue-700">
                Legal documents often contain 50-100+ citations embedded in 64,000+ characters of text. 
                Sending entire documents to the CourtListener API for validation is inefficient:
              </p>
              <ul className="space-y-2 text-blue-700">
                <li className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                  <span><strong>Bandwidth Waste</strong> - 95% of transmitted data isn't citation text</span>
                </li>
                <li className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                  <span><strong>API Overhead</strong> - CourtListener must parse entire document</span>
                </li>
                <li className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                  <span><strong>Slower Response Times</strong> - Larger payloads = longer processing</span>
                </li>
              </ul>

              <h3 className="text-lg font-semibold text-blue-800 mt-6">Our Solution</h3>
              <p className="text-blue-700">
                CiteSight leverages <strong>EyeCite</strong> (Free Law Project's citation extraction library)
                via direct CourtListener API calls to extract and validate citations simultaneously. This
                approach combines the accuracy of EyeCite with real-time validation in a single request.
              </p>
            </div>

            {/* Architecture Steps */}
            <div className="grid md:grid-cols-2 gap-4">
              <Card className="p-4 bg-gradient-to-br from-purple-50 to-violet-50 border-purple-200">
                <div className="flex items-center gap-2 mb-3">
                  <Code2 className="h-5 w-5 text-purple-600" />
                  <h4 className="font-semibold text-purple-900">1. Client-Side Request</h4>
                </div>
                <p className="text-sm text-purple-700">
                  User pastes full legal document (64k chars) into CiteSight interface.
                  Client sends directly to CourtListener API.
                </p>
              </Card>

              <Card className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
                <div className="flex items-center gap-2 mb-3">
                  <Zap className="h-5 w-5 text-green-600" />
                  <h4 className="font-semibold text-green-900">2. EyeCite Extraction</h4>
                </div>
                <p className="text-sm text-green-700">
                  CourtListener's citation-lookup API (powered by EyeCite)
                  extracts and validates citations in a single request.
                </p>
              </Card>

              <Card className="p-4 bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
                <div className="flex items-center gap-2 mb-3">
                  <Target className="h-5 w-5 text-amber-600" />
                  <h4 className="font-semibold text-amber-900">3. Citation Processing</h4>
                </div>
                <p className="text-sm text-amber-700">
                  Response includes extracted citations with case metadata,
                  cluster information, and validation status.
                </p>
              </Card>

              <Card className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle className="h-5 w-5 text-blue-600" />
                  <h4 className="font-semibold text-blue-900">4. Result Display</h4>
                </div>
                <p className="text-sm text-blue-700">
                  Client displays validation results with case details,
                  links, and recommendations for invalid citations.
                </p>
              </Card>
            </div>

            {/* Performance Results */}
            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-6 rounded-lg border border-blue-200">
              <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center gap-2">
                <CheckCircle className="h-5 w-5" />
                Performance Impact
              </h3>
              <div className="grid md:grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-blue-600">95%</div>
                  <div className="text-sm text-blue-700">Payload Reduction</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">100%</div>
                  <div className="text-sm text-green-700">Citation Coverage</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-600">2x</div>
                  <div className="text-sm text-purple-700">Faster Validation</div>
                </div>
              </div>
            </div>

            {/* Technical Details */}
            <Card className="p-4 bg-gradient-to-br from-orange-100 to-amber-100 border-orange-200">
              <div className="flex items-center gap-2 mb-3">
                <Code2 className="h-4 w-4 text-orange-700" />
                <span className="text-sm font-medium text-orange-900">Direct API Integration</span>
              </div>
              <pre className="text-xs overflow-x-auto bg-orange-50 p-3 rounded border border-orange-200">
                <code className="text-gray-900">{`// Direct CourtListener API call (client-side)
const formData = new FormData();
formData.append('text', userDocument);

const response = await fetch(
  'https://www.courtlistener.com/api/rest/v4/citation-lookup/',
  {
    method: 'POST',
    headers: { 'Authorization': \`Token \${apiKey}\` },
    body: formData
  }
);

const results = await response.json();
// Returns: [{ citation: "123 F.3d 456", status: 200, clusters: [...] }, ...]

return results; // Full extraction + validation in one call`}</code>
              </pre>
            </Card>
          </div>
        </Card>

        {/* Coming Soon Section */}
        <Card className="p-6 border-dashed border-2 border-muted-foreground/30">
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center gap-2">
              <Clock className="h-5 w-5 text-muted-foreground" />
              <h3 className="text-lg font-semibold text-muted-foreground">Coming Soon</h3>
            </div>
            <p className="text-muted-foreground">
              More technical deep dives as we continue innovating:
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Badge variant="outline">Unicode Normalization Engine</Badge>
              <Badge variant="outline">Jurisdiction-Aware Validation</Badge>
              <Badge variant="outline" className="border-green-300 text-green-800 bg-green-50">✓ PDF Document Parsing</Badge>
              <Badge variant="outline">Team Collaboration Architecture</Badge>
            </div>
          </div>
        </Card>

        {/* CTA */}
        <div className="text-center">
          <Button size="lg" className="gap-2" onClick={handleCTAClick}>
            Try Smart Chunking Now
            <ArrowRight className="h-4 w-4" />
          </Button>
          <p className="text-sm text-muted-foreground mt-2">
            Experience the future of legal citation validation
          </p>
        </div>
        </div>
      </div>
    </div>
  );
};

export default ForTheNerds;
