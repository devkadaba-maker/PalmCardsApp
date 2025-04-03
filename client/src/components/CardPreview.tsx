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
      <div className="bg-white rounded-lg shadow-md border border-sky-100 h-full flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-sky-50 to-teal-50 border-b border-sky-100 px-5 py-4 flex items-center no-print">
          <h2 className="text-lg font-medium text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-cyan-600 mr-auto">Card Preview</h2>
          <div className="flex space-x-2">
            <Button
              variant={isEditMode ? "default" : "outline"}
              size="sm"
              onClick={onToggleEditMode}
              className={isEditMode 
                ? "bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600" 
                : "border-teal-200 text-teal-700 hover:bg-teal-50"}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
                <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3Z" />
              </svg>
              {isEditMode ? "Editing" : "Edit Cards"}
            </Button>
          </div>
        </div>
        
        {/* Preview Area */}
        <div className="flex-grow overflow-auto p-4 flex justify-center items-start">
          {!hasCards ? (
            <div className="text-center py-16">
              <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mx-auto text-sky-200">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
              <p className="text-sky-500 mt-2 font-medium">Generate cards to see the preview</p>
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
                    className="border border-sky-200 rounded-sm shadow-sm p-[0.3cm] pb-[0.5cm] relative flex flex-col bg-gradient-to-b from-white to-sky-50"
                  >
                    <div
                      className={cn(
                        "card-content flex-grow min-h-[200px] whitespace-pre-line",
                        settings.fontSize,
                        isEditMode && "hover:bg-cyan-50"
                      )}
                      contentEditable={isEditMode}
                      suppressContentEditableWarning={true}
                      onBlur={(e) => onUpdateCard(index, e.currentTarget.textContent || '')}
                      style={{ 
                        height: settings.layout === '2x4' ? '190px' : '310px',
                        maxHeight: settings.layout === '2x4' ? '190px' : '310px',
                        overflowY: 'hidden', // Changed from 'auto' to prevent scrolling
                        lineHeight: '1.4'    // Added to match PDF line height for consistency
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


    </>
  );
}
