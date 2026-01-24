import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Upload, FileText, X, Loader2, CheckCircle2 } from "lucide-react";
import { extractTextFromPdf, formatFileSize, isValidPdf } from "@/services/pdfOcr";
import { useToast } from "@/hooks/use-toast";
import { cleanPdfText, isLikelyMetadataOnly } from "@/utils/pdfTextCleaner";

interface PdfUploadProps {
  onTextExtracted: (text: string, filename: string) => void;
  disabled?: boolean;
}

export const PdfUpload = ({ onTextExtracted, disabled = false }: PdfUploadProps) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!isValidPdf(file)) {
      toast({
        title: "Invalid File Type",
        description: "Please upload a PDF file.",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (10MB)
    const MAX_SIZE = 10 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      toast({
        title: "File Too Large",
        description: "PDF must be smaller than 10MB.",
        variant: "destructive",
      });
      return;
    }

    setSelectedFile(file);
    setIsSuccess(false);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsProcessing(true);
    setIsSuccess(false);

    try {
      const result = await extractTextFromPdf(selectedFile);
      
      // Check if we only got metadata (repeated case headers)
      const lines = result.text.split('\n').filter(l => l.trim());
      const metadataPattern = /^Case\s+\d+:\d+-[a-z]+-\d+-[A-Z]+\s+Document\s+\d+\s+Filed\s+\d{2}\/\d{2}\/\d{2}\s+Page\s+\d+\s+of\s+\d+$/i;
      const metadataLines = lines.filter(l => metadataPattern.test(l.trim()));
      
      // If 80%+ of lines are metadata, the extraction failed
      if (lines.length > 0 && (metadataLines.length / lines.length) > 0.8) {
        toast({
          title: "PDF Extraction Incomplete",
          description: "Only headers were extracted. The PDF may be scanned or have complex formatting. Please try a different PDF or paste text manually.",
          variant: "destructive",
        });
        setIsProcessing(false);
        return;
      }
      
      // Clean the extracted text (use basic cleaning, not extractMainContent which is too aggressive)
      const cleanedText = cleanPdfText(result.text);
      
      // If cleaning removed everything, use the raw text
      const finalText = cleanedText.length > 50 ? cleanedText : result.text;
      
      // Check if we got mostly metadata
      if (isLikelyMetadataOnly(finalText)) {
        toast({
          title: "Warning: Limited Content",
          description: "PDF appears to contain mostly headers/metadata. Extracted text may be incomplete.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "PDF Processed Successfully",
          description: `Extracted ${cleanedText.length.toLocaleString()} characters from ${result.filename}`,
        });
      }

      onTextExtracted(finalText, result.filename);
      setIsSuccess(true);
      
      // Clear file after successful extraction
      setTimeout(() => {
        setSelectedFile(null);
        setIsSuccess(false);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }, 2000);

    } catch (error) {
      toast({
        title: "PDF Processing Failed",
        description: error instanceof Error ? error.message : "Failed to extract text from PDF",
        variant: "destructive",
      });
      setIsSuccess(false);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setIsSuccess(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();

    const file = event.dataTransfer.files?.[0];
    if (!file) return;

    if (!isValidPdf(file)) {
      toast({
        title: "Invalid File Type",
        description: "Please upload a PDF file.",
        variant: "destructive",
      });
      return;
    }

    const MAX_SIZE = 10 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      toast({
        title: "File Too Large",
        description: "PDF must be smaller than 10MB.",
        variant: "destructive",
      });
      return;
    }

    setSelectedFile(file);
    setIsSuccess(false);
  };

  return (
    <Card className="p-4 bg-white border-gray-200">
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Upload className="h-5 w-5 text-primary" />
          <h3 className="text-sm font-semibold text-gray-900">Upload PDF Document</h3>
        </div>
        
        <p className="text-xs text-gray-600">
          Upload a PDF brief or document to automatically extract citations for validation.
        </p>

        {!selectedFile ? (
          <div
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary transition-colors cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600 mb-1">
              Click to upload or drag and drop
            </p>
            <p className="text-xs text-gray-500">
              PDF files only, max 10MB
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              onChange={handleFileSelect}
              className="hidden"
              disabled={disabled || isProcessing}
            />
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
              <FileText className="h-5 w-5 text-primary flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {selectedFile.name}
                </p>
                <p className="text-xs text-gray-500">
                  {formatFileSize(selectedFile.size)}
                </p>
              </div>
              {isSuccess ? (
                <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0" />
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRemoveFile}
                  disabled={isProcessing}
                  className="flex-shrink-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>

            <Button
              onClick={handleUpload}
              disabled={disabled || isProcessing || isSuccess}
              className="w-full"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Processing PDF...
                </>
              ) : isSuccess ? (
                <>
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Text Extracted
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Extract Text from PDF
                </>
              )}
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
};
