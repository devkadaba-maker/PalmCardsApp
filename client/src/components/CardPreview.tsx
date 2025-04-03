import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/types';
import { cn } from '@/lib/utils';
import PrintableCards from './PrintableCards';
import { useReactToPrint } from 'react-to-print';

interface CardPreviewProps {
  cards: Card[];
  isEditMode: boolean;
  onToggleEditMode: () => void;
  onUpdateCard: (index: number, content: string) => void;
  settings: {
    fontSize: string;
    layout: string;
    showNumbers: boolean;
  };
}

export default function CardPreview({ 
  cards, 
  isEditMode, 
  onToggleEditMode, 
  onUpdateCard,
  settings
}: CardPreviewProps) {
  const [hasCards, setHasCards] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    setHasCards(cards.length > 0 && cards.some(card => card.content.trim() !== ''));
  }, [cards]);

  // Using proper type definition for react-to-print
  const handlePrint = useReactToPrint({
    content: () => printRef.current,
    documentTitle: 'Palm Cards',
    onAfterPrint: () => console.log('Printed successfully'),
  } as any);

  // Determine number of cards based on layout
  const numCards = settings.layout === '2x4' ? 8 : 6;
  const cardsToRender = cards.slice(0, numCards);
  
  // Fill with empty cards if needed
  while (cardsToRender.length < numCards) {
    cardsToRender.push({
      content: '',
      position: cardsToRender.length + 1,
      pageId: 1,
    });
  }

  return (
    <>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 h-full flex flex-col">
        {/* Tabs */}
        <div className="border-b border-gray-200 px-4 py-3 flex items-center no-print">
          <h2 className="text-lg font-medium text-gray-800 mr-auto">Card Preview</h2>
          <div className="flex space-x-2">
            <Button
              variant={isEditMode ? "default" : "outline"}
              size="sm"
              onClick={onToggleEditMode}
              className={isEditMode ? "" : "bg-gray-100 text-gray-700"}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
                <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3Z" />
              </svg>
              Edit Mode
            </Button>
            <Button
              variant={!isEditMode ? "default" : "outline"}
              size="sm"
              onClick={onToggleEditMode}
              className={!isEditMode ? "" : "bg-gray-100 text-gray-700"}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
                <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              Preview
            </Button>
          </div>
        </div>
        
        {/* Preview Area */}
        <div className="flex-grow overflow-auto p-4 flex justify-center items-start">
          {!hasCards ? (
            <div className="text-center py-16">
              <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mx-auto text-gray-300">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
              <p className="text-gray-500 mt-2">Generate cards to see the preview</p>
            </div>
          ) : (
            <div id="cardPreviewContainer" className="mx-auto">
              {/* A4 Page Preview */}
              <div className={cn(
                "bg-white shadow-lg mx-auto transform scale-[0.65] origin-top",
                "grid grid-cols-2 gap-[0.2cm] w-[21cm] p-[1cm] box-border",
                settings.layout === '2x4' ? "grid-rows-4 h-[29.7cm]" : "grid-rows-3 h-[29.7cm]"
              )}>
                {cardsToRender.map((card, index) => (
                  <div
                    key={index}
                    className="border border-gray-300 p-[0.4cm] pb-[0.6cm] relative flex flex-col"
                  >
                    <div
                      className={cn(
                        "card-content flex-grow min-h-[200px] whitespace-pre-line",
                        settings.fontSize,
                        isEditMode && "hover:bg-blue-50"
                      )}
                      contentEditable={isEditMode}
                      suppressContentEditableWarning={true}
                      onBlur={(e) => onUpdateCard(index, e.currentTarget.textContent || '')}
                      style={{ 
                        height: settings.layout === '2x4' ? '190px' : '310px',
                        maxHeight: settings.layout === '2x4' ? '190px' : '310px',
                        overflowY: 'hidden' // Changed from 'auto' to prevent scrolling
                      }}
                    >
                      {card.content}
                    </div>
                    {settings.showNumbers && (
                      <div className="absolute bottom-[0.2cm] right-[0.3cm] text-sm text-gray-500">
                        {card.position}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Hidden element for printing */}
      <div className="hidden">
        <PrintableCards
          ref={printRef}
          cards={cardsToRender}
          settings={settings}
        />
      </div>

      {/* Print button - outside preview card */}
      <div className="fixed bottom-4 right-4 print:hidden">
        <Button 
          onClick={handlePrint as any}
          disabled={!hasCards}
          className="flex items-center"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
            <polyline points="6 9 6 2 18 2 18 9" />
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
            <rect width="12" height="8" x="6" y="14" />
          </svg>
          Print Cards
        </Button>
      </div>
    </>
  );
}
