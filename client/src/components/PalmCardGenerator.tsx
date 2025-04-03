import { useRef, useState } from 'react';
import { useCardGenerator } from '@/hooks/useCardGenerator';
import InputPanel from './InputPanel';
import CardPreview from './CardPreview';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import PrintableCards from './PrintableCards';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function PalmCardGenerator() {
  const { 
    cards: allCards,
    isLoading,
    isEditMode,
    cardSettings,
    currentPageIndex,
    generateCardsFromText,
    updateCardContent,
    toggleEditMode,
    updateSettings,
    nextPage,
    previousPage,
    getCurrentPageCards,
    totalPages,
  } = useCardGenerator();

  const [isPrintPreviewOpen, setIsPrintPreviewOpen] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  const handleGenerateCards = (text: string) => {
    if (!text.trim()) return;
    generateCardsFromText(text);
  };

  // State for PDF generation
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  
  // Generate PDF function
  const generatePDF = async () => {
    if (!printRef.current || allCards.length === 0) return;
    
    try {
      setIsGeneratingPDF(true);
      
      // Show the dialog to make the element visible for capture
      setIsPrintPreviewOpen(true);
      
      // Wait a bit for the dialog to render completely
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const element = printRef.current;
      const canvas = await html2canvas(element, {
        scale: 2, // Higher scale for better quality
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      
      // A4 dimensions in mm (landscape due to card layout)
      const imgData = canvas.toDataURL('image/png');
      const imgWidth = 297; // A4 width
      const imgHeight = 210; // A4 height
      
      const pdf = new jsPDF('landscape', 'mm', 'a4');
      
      // Calculate the number of pages needed
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      // Calculate the aspect ratio
      const aspectRatio = canvas.width / canvas.height;
      
      // Calculate the height of the image on the PDF
      const pdfImgWidth = pdfWidth;
      const pdfImgHeight = pdfImgWidth / aspectRatio;
      
      // Add the image to the PDF
      let heightLeft = canvas.height;
      let position = 0;
      let page = 1;
      
      // Add first page
      pdf.addImage(imgData, 'PNG', 0, position, pdfImgWidth, pdfImgHeight);
      heightLeft -= pdfHeight;
      
      // Add subsequent pages if content is longer than one page
      while (heightLeft >= 0) {
        position = -pdfHeight * page;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, pdfImgWidth, pdfImgHeight);
        heightLeft -= pdfHeight;
        page++;
      }
      
      // Save the PDF
      pdf.save('palm-cards.pdf');
      
      setIsGeneratingPDF(false);
      setIsPrintPreviewOpen(false);
      
      console.log('PDF generated successfully');
    } catch (error) {
      console.error('Error generating PDF:', error);
      setIsGeneratingPDF(false);
    }
  };

  // Open the PDF preview dialog
  const handlePreviewForPDF = () => {
    setIsPrintPreviewOpen(true);
  };

  // Get cards for the current page
  const currentPageCards = getCurrentPageCards();
  const totalPageCount = totalPages();
  const hasCards = totalPageCount > 0;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-xl font-semibold text-gray-800 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 text-primary">
              <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
              <path d="M15 2H9a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1Z" />
              <path d="M12 11h4" />
              <path d="M12 16h4" />
              <path d="M8 11h.01" />
              <path d="M8 16h.01" />
            </svg>
            Palm Card Generator
          </h1>
          <div>
            <Button 
              id="generatePdfButton" 
              onClick={generatePDF}
              disabled={!hasCards || isGeneratingPDF}
              className="flex items-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2">
                <path d="M14 3v4a1 1 0 0 0 1 1h4"></path>
                <path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z"></path>
                <path d="M9 17h6"></path>
                <path d="M9 13h6"></path>
              </svg>
              {isGeneratingPDF ? 'Generating PDF...' : 'Generate PDF'}
            </Button>
          </div>
        </div>
      </header>
      
      {/* Main Content */}
      <main className="flex-grow flex flex-col lg:flex-row">
        {/* Input Panel - Left Side */}
        <div className="lg:w-1/3">
          <InputPanel 
            onGenerateCards={handleGenerateCards} 
            isLoading={isLoading}
            settings={cardSettings}
            onSettingsChange={updateSettings}
          />
        </div>
        
        {/* Preview Panel - Right Side */}
        <div className="lg:w-2/3 flex-grow p-4 relative">
          <CardPreview
            cards={currentPageCards}
            isEditMode={isEditMode}
            onToggleEditMode={toggleEditMode}
            onUpdateCard={updateCardContent}
            settings={cardSettings}
          />
          
          {/* Pagination Controls */}
          {hasCards && totalPageCount > 1 && (
            <div className="flex justify-center items-center mt-4 space-x-4">
              <Button 
                variant="outline" 
                onClick={previousPage} 
                disabled={currentPageIndex === 0}
                className="flex items-center"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
                  <path d="m15 18-6-6 6-6"/>
                </svg>
                Previous
              </Button>
              
              <span className="text-sm text-gray-600">
                Page {currentPageIndex + 1} of {totalPageCount}
              </span>
              
              <Button 
                variant="outline" 
                onClick={nextPage} 
                disabled={currentPageIndex >= totalPageCount - 1}
                className="flex items-center"
              >
                Next
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-1">
                  <path d="m9 18 6-6-6-6"/>
                </svg>
              </Button>
            </div>
          )}
        </div>
      </main>

      {/* PDF Preview Dialog - only shown during PDF generation */}
      <Dialog open={isPrintPreviewOpen} onOpenChange={setIsPrintPreviewOpen}>
        <DialogContent className="max-w-[95vw] max-h-[90vh] h-auto w-auto overflow-auto" aria-describedby="pdf-preview-description">
          <DialogHeader>
            <DialogTitle>Generating PDF</DialogTitle>
            <DialogDescription id="pdf-preview-description">
              {isGeneratingPDF ? 'Creating your PDF, please wait...' : 'Preview of cards that will be included in your PDF.'}
            </DialogDescription>
          </DialogHeader>
          <div className="print-preview-container">
            <PrintableCards
              ref={printRef}
              cards={allCards}
              settings={cardSettings}
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
