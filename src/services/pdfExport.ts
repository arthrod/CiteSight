/**
 * PDF Export Service
 * Generates PDF reports for citation validation results
 */

import jsPDF from 'jspdf';
import { type CitationResult } from './courtListener';

export class PDFExportService {
  /**
   * Generate and download PDF report for citation validation results
   */
  static exportToPDF(results: CitationResult[]): void {
    const validCount = results.filter(r => r.status === 'valid').length;
    const warningCount = results.filter(r => r.status === 'warning').length;
    const invalidCount = results.filter(r => r.status === 'invalid').length;

    // Calculate total instances
    const validInstances = results.filter(r => r.status === 'valid').reduce((sum, r) => sum + (r.instanceCount || 1), 0);
    const warningInstances = results.filter(r => r.status === 'warning').reduce((sum, r) => sum + (r.instanceCount || 1), 0);
    const invalidInstances = results.filter(r => r.status === 'invalid').reduce((sum, r) => sum + (r.instanceCount || 1), 0);
    const totalInstances = validInstances + warningInstances + invalidInstances;
    const totalUnique = results.length;

    const timestamp = new Date();
    const dateStr = timestamp.toLocaleDateString();
    const timeStr = timestamp.toLocaleTimeString();

    // Create PDF using jsPDF
    const doc = new jsPDF();
    let yPosition = 20;
    const pageHeight = doc.internal.pageSize.height;
    const margin = 20;
    const lineHeight = 7;

    // Helper function to add new page if needed
    const checkPageBreak = (neededSpace: number) => {
      if (yPosition + neededSpace > pageHeight - margin) {
        doc.addPage();
        yPosition = margin;
      }
    };

    // Header
    doc.setFontSize(20);
    doc.setTextColor(37, 99, 235); // Blue color
    doc.text('CiteSight', margin, yPosition);
    yPosition += 10;
    
    doc.setFontSize(14);
    doc.setTextColor(102, 102, 102);
    doc.text('Professional Citation Validation Report', margin, yPosition);
    yPosition += 8;
    
    doc.setFontSize(10);
    doc.text(`Generated: ${dateStr} ${timeStr}`, margin, yPosition);
    yPosition += 15;

    // Build summary text
    let summaryText = `Summary: ${validCount} Valid, ${warningCount} Need Review, ${invalidCount} Invalid`;
    if (totalInstances > totalUnique) {
      summaryText += ` (${totalInstances} total instances)`;
    }

    // Simple summary text without boxes
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text(summaryText, margin, yPosition);
    yPosition += 15;

    // Detailed results
    doc.setFontSize(16);
    doc.text('Detailed Results', margin, yPosition);
    yPosition += 10;

    results.forEach((result, index) => {
      checkPageBreak(40); // Check if we need space for this citation

      // Citation header
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      
      // Small colored status icon next to citation - using simple shapes
      const statusColor: [number, number, number] = result.status === 'valid' ? [34, 197, 94] : 
                         result.status === 'warning' ? [234, 179, 8] : [239, 68, 68];
      
      // Draw colored circle for status
      doc.setFillColor(...statusColor);
      const circleSize = 3;
      doc.circle(margin - 8, yPosition + 4, circleSize, 'F');
      
      // Reset to black for citation text
      doc.setTextColor(0, 0, 0);
      
      // Citation text (wrap if too long)
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      const citationLines = doc.splitTextToSize(result.originalCitation, 150);
      doc.text(citationLines, margin, yPosition + 7);
      yPosition += 7 + (citationLines.length * lineHeight);
      
      // Reset to normal font
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);

      // Instance count (for deduplicated citations)
      if (result.instanceCount && result.instanceCount > 1) {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);
        doc.text(`[Found ${result.instanceCount} times in document]`, margin, yPosition);
        doc.setTextColor(0, 0, 0);
        yPosition += lineHeight;
      }

      // Case name if available
      if (result.caseName) {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(10);
        doc.text(`Found: ${result.caseName}`, margin, yPosition);
        doc.setFont('helvetica', 'normal');
        yPosition += lineHeight;
      }

      // Court and date info from courtListenerData
      if (result.courtListenerData?.clusters?.[0]) {
        const cluster = result.courtListenerData.clusters[0];
        
        if (cluster.court?.full_name) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(10);
          doc.text(`Court: ${cluster.court.full_name}`, margin, yPosition);
          yPosition += lineHeight;
        }
        
        if (cluster.date_filed) {
          const dateStr = new Date(cluster.date_filed).toLocaleDateString();
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(10);
          doc.text(`Date Filed: ${dateStr}`, margin, yPosition);
          yPosition += lineHeight;
        }
        
        // Normalized citation
        if (result.courtListenerData.normalized_citations?.length > 0) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(10);
          doc.text(`Normalized Citation: ${result.courtListenerData.normalized_citations[0]}`, margin, yPosition);
          yPosition += lineHeight;
        }
        
        // CourtListener URL as clickable link
        if (cluster.absolute_url) {
          const fullUrl = `https://www.courtlistener.com${cluster.absolute_url}`;
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(10);
          doc.setTextColor(37, 99, 235); // Blue color for links
          doc.textWithLink('View Case Details', margin, yPosition, { url: fullUrl });
          doc.setTextColor(0, 0, 0); // Reset to black
          yPosition += lineHeight;
        }
      } else {
        // Fallback to basic info if courtListenerData not available
        if (result.courtName) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(10);
          doc.text(`Court: ${result.courtName}`, margin, yPosition);
          yPosition += lineHeight;
        }
        
        if (result.filingDate) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(10);
          doc.text(`Date Filed: ${result.filingDate}`, margin, yPosition);
          yPosition += lineHeight;
        }
        
        if (result.courtListenerUrl) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(10);
          doc.setTextColor(37, 99, 235); // Blue color for links
          doc.textWithLink('View Case Details', margin, yPosition, { url: result.courtListenerUrl });
          doc.setTextColor(0, 0, 0); // Reset to black
          yPosition += lineHeight;
        }
      }

      // Details
      if (result.details) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        const detailLines = doc.splitTextToSize(`Details: ${result.details}`, 150);
        doc.text(detailLines, margin, yPosition);
        yPosition += detailLines.length * lineHeight;
      }

      // Recommendations with styled box
      if (result.recommendations) {
        doc.setFillColor(249, 250, 251); // Very light gray background
        const recLines = doc.splitTextToSize(result.recommendations, 140);
        const recHeight = recLines.length * lineHeight + 8;

        // Draw background rectangle with border
        doc.rect(margin - 2, yPosition - 2, 154, recHeight, 'F');
        doc.setDrawColor(209, 213, 219); // Light gray border
        doc.rect(margin - 2, yPosition - 2, 154, recHeight, 'S');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text('Recommendation:', margin, yPosition);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        yPosition += lineHeight;

        const contentLines = doc.splitTextToSize(result.recommendations, 140);
        doc.text(contentLines, margin, yPosition);
        yPosition += contentLines.length * lineHeight + 4;
      }

      // Show variations if multiple instances
      if (result.instances && result.instances.length > 1) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(80, 80, 80);
        doc.text('Seen as:', margin, yPosition);
        yPosition += lineHeight - 2;

        for (const instance of result.instances.slice(0, 5)) {
          const variantText = `• ${instance.originalText}`;
          const variantLines = doc.splitTextToSize(variantText, 145);
          doc.text(variantLines, margin + 5, yPosition);
          yPosition += variantLines.length * (lineHeight - 2);
        }

        if (result.instances.length > 5) {
          doc.text(`... and ${result.instances.length - 5} more variations`, margin + 5, yPosition);
          yPosition += lineHeight - 2;
        }

        doc.setTextColor(0, 0, 0);
        yPosition += 2;
      }

      yPosition += 12; // Increased space between citations for better readability
    });

    // Footer disclaimer
    checkPageBreak(30);
    doc.setFontSize(10);
    doc.setTextColor(102, 102, 102);
    const disclaimerText = 'Disclaimer: This report is generated by CiteSight, a beta citation validation tool. Always verify critical citations manually. This tool is not intended as a replacement for professional legal research.';
    const disclaimerLines = doc.splitTextToSize(disclaimerText, 150);
    doc.text(disclaimerLines, margin, yPosition);

    // Generate PDF blob
    const pdfBlob = doc.output('blob');

    // Create filename
    const fileName = `CiteSight_Report_${timestamp.toISOString().split('T')[0]}_${timestamp.getTime()}.pdf`;

    // Download the PDF via browser
    const url = URL.createObjectURL(pdfBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
