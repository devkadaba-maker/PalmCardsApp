import { useCardGenerator } from '@/hooks/useCardGenerator';
import InputPanel from './InputPanel';
import CardPreview from './CardPreview';
import { Button } from '@/components/ui/button';
import { PdfDownload } from './PdfDocument';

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

  const handleGenerateCards = (text: string) => {
    if (!text.trim()) return;
    generateCardsFromText(text);
  };



  // Get cards for the current page
  const currentPageCards = getCurrentPageCards();
  const totalPageCount = totalPages();
  const hasCards = totalPageCount > 0;

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-sky-50 to-white">
      {/* Header */}
      <header className="bg-gradient-to-r from-sky-100 to-teal-50 shadow-sm no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex justify-between items-center">
          <h1 className="text-xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-cyan-600 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 text-primary">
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
              id="downloadPdfButton" 
              disabled={!hasCards}
              className="flex items-center bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600"
              asChild
            >
              <PdfDownload 
                cards={allCards}
                settings={cardSettings}
              />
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
        <div className="lg:w-2/3 flex-grow p-4 relative flex flex-col">
          {/* Pagination Controls - Moved to top */}
          {hasCards && totalPageCount > 1 && (
            <div className="flex justify-center items-center mb-4 py-2 space-x-5 bg-gradient-to-r from-sky-50 to-teal-50 rounded-md border border-sky-100 shadow-sm">
              <Button 
                variant="outline" 
                onClick={previousPage} 
                disabled={currentPageIndex === 0}
                className="flex items-center px-4 py-1.5 border-sky-200 text-teal-600 hover:bg-sky-50 hover:text-teal-700 shadow-sm font-medium"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
                  <path d="m15 18-6-6 6-6"/>
                </svg>
                Previous
              </Button>
              
              <span className="px-4 py-1.5 text-sm font-medium text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-cyan-600 border border-sky-200 rounded-md shadow-sm">
                Page {currentPageIndex + 1} of {totalPageCount}
              </span>
              
              <Button 
                variant="outline" 
                onClick={nextPage} 
                disabled={currentPageIndex >= totalPageCount - 1}
                className="flex items-center px-4 py-1.5 border-sky-200 text-teal-600 hover:bg-sky-50 hover:text-teal-700 shadow-sm font-medium"
              >
                Next
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-1">
                  <path d="m9 18 6-6-6-6"/>
                </svg>
              </Button>
            </div>
          )}
          
          <CardPreview
            cards={currentPageCards}
            isEditMode={isEditMode}
            onToggleEditMode={toggleEditMode}
            onUpdateCard={updateCardContent}
            settings={cardSettings}
          />
        </div>
      </main>
    </div>
  );
}
