import { useCardGenerator } from '@/hooks/useCardGenerator';
import { useReactToPrint } from 'react-to-print';
import { useRef } from 'react';
import InputPanel from './InputPanel';
import CardPreview from './CardPreview';
import { Button } from '@/components/ui/button';
import { splitContentIntoCards } from '@/lib/utils';

export default function PalmCardGenerator() {
  const { 
    cards,
    isLoading,
    isEditMode,
    cardSettings,
    generateCardsFromText,
    updateCardContent,
    toggleEditMode,
    updateSettings,
  } = useCardGenerator();

  const printRef = useRef<HTMLDivElement>(null);

  const handleGenerateCards = (text: string) => {
    if (!text.trim()) return;
    
    const maxCards = cardSettings.layout === '2x4' ? 8 : 6;
    const cardContents = splitContentIntoCards(text, maxCards);
    
    // Format the content to be processed by the API
    const formattedText = cardContents.join('\n\n');
    generateCardsFromText(formattedText);
  };

  const handlePrint = useReactToPrint({
    content: () => printRef.current,
  });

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
              id="printButton" 
              onClick={handlePrint}
              disabled={cards.length === 0}
              className="flex items-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2">
                <polyline points="6 9 6 2 18 2 18 9" />
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                <rect width="12" height="8" x="6" y="14" />
              </svg>
              Print Cards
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
            cards={cards}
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
