import { forwardRef, useEffect, useState } from 'react';
import { Card } from '@/types';
import { useCardGenerator } from '@/hooks/useCardGenerator';

interface PrintableCardsProps {
  cards: Card[];
  settings: {
    fontSize: string;
    layout: string;
    showNumbers: boolean;
  };
}

const cardStyles = {
  height: '400px', // Increased to accommodate more text
  overflow: 'hidden',
  position: 'relative' as const
};

const PrintableCards = forwardRef<HTMLDivElement, PrintableCardsProps>(
  ({ cards, settings }, ref) => {
    const [pageGroups, setPageGroups] = useState<Card[][]>([]);
    
    useEffect(() => {
      if (!cards || cards.length === 0) return;
      
      // Group cards by pageId
      const groupedCards: Record<number, Card[]> = {};
      
      cards.forEach(card => {
        const pageId = card.pageId || 1; // Default to page 1 if not specified
        if (!groupedCards[pageId]) {
          groupedCards[pageId] = [];
        }
        groupedCards[pageId].push(card);
      });
      
      // Sort cards within each page by position
      Object.values(groupedCards).forEach(pageCards => {
        pageCards.sort((a, b) => a.position - b.position);
      });
      
      // Convert to array of card arrays for rendering
      const sortedGroups = Object.keys(groupedCards)
        .map(Number)
        .sort((a, b) => a - b)
        .map(pageId => groupedCards[pageId]);
      
      setPageGroups(sortedGroups);
    }, [cards]);

    return (
      <div ref={ref} className="print-pages">
        <style>
          {`
            @page {
              size: A4;
              margin: 0;
            }
            
            .print-container {
              width: 21cm;
              height: 29.7cm; /* Always A4 portrait */
              page-break-after: always;
            }
            
            .print-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              grid-template-rows: ${settings.layout === '2x4' ? 'repeat(4, 1fr)' : 'repeat(3, 1fr)'};
              gap: 0.2cm;
              width: 21cm;
              height: 29.7cm; /* Always A4 portrait */
              padding: 1cm;
              box-sizing: border-box;
            }
            
            .print-card {
              border: 1px solid #d1d5db;
              padding: 0.4cm;
              padding-bottom: 0.6cm;
              position: relative;
              display: flex;
              flex-direction: column;
              overflow: hidden;
            }
            
            .print-card-content {
              overflow-wrap: break-word;
              word-wrap: break-word;
              word-break: break-word;
              hyphens: auto;
              max-height: ${settings.layout === '2x4' ? '4.3cm' : '7.3cm'};
              overflow: hidden;
            }
            
            .print-card-number {
              position: absolute;
              bottom: 0.2cm;
              right: 0.3cm;
              font-size: 0.8rem;
              color: #6B7280;
            }
            
            .text-xs { font-size: 0.75rem; line-height: 1.1rem; }
            .text-sm { font-size: 0.875rem; line-height: 1.3rem; }
            .text-base { font-size: 1rem; line-height: 1.6rem; }
          `}
        </style>
        
        {/* Render all pages */}
        {pageGroups.map((pageCards, pageIndex) => (
          <div key={pageIndex} className="print-container">
            <div className="print-grid">
              {pageCards.map((card, cardIndex) => (
                <div key={cardIndex} className="print-card">
                  <div className={`print-card-content flex-grow ${settings.fontSize}`} style={{ whiteSpace: 'pre-line' }}>
                    {card.content}
                  </div>
                  {settings.showNumbers && (
                    <div className="print-card-number">
                      {card.position}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
        
        {/* Fallback empty page if no cards */}
        {pageGroups.length === 0 && (
          <div className="print-container">
            <div className="print-grid">
              {Array.from({ length: settings.layout === '2x4' ? 8 : 6 }).map((_, index) => (
                <div key={index} className="print-card">
                  <div className={`print-card-content flex-grow ${settings.fontSize}`} style={{ whiteSpace: 'pre-line' }}>
                    {/* Empty card */}
                  </div>
                  {settings.showNumbers && (
                    <div className="print-card-number">
                      {index + 1}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }
);

PrintableCards.displayName = "PrintableCards";

export default PrintableCards;
