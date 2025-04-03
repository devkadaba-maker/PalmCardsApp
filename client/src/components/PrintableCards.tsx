import { forwardRef } from 'react';
import { Card } from '@/types';
import { cn } from '@/lib/utils';

interface PrintableCardsProps {
  cards: Card[];
  settings: {
    fontSize: string;
    layout: string;
    showNumbers: boolean;
  };
}

const PrintableCards = forwardRef<HTMLDivElement, PrintableCardsProps>(
  ({ cards, settings }, ref) => {
    return (
      <div ref={ref} className="print-container">
        <style>
          {`
            @page {
              size: A4;
              margin: 0;
            }
            
            .print-container {
              width: 21cm;
              height: ${settings.layout === '2x4' ? '29.7cm' : '21cm'};
              page-break-after: always;
            }
            
            .print-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              grid-template-rows: ${settings.layout === '2x4' ? 'repeat(4, 1fr)' : 'repeat(3, 1fr)'};
              gap: 0.2cm;
              width: 21cm;
              height: ${settings.layout === '2x4' ? '29.7cm' : '21cm'};
              padding: 1cm;
              box-sizing: border-box;
            }
            
            .print-card {
              border: 1px solid #d1d5db;
              padding: 0.5cm;
              position: relative;
              display: flex;
              flex-direction: column;
            }
            
            .print-card-number {
              position: absolute;
              bottom: 0.2cm;
              right: 0.3cm;
              font-size: 0.8rem;
              color: #6B7280;
            }
            
            .text-xs { font-size: 0.75rem; line-height: 1rem; }
            .text-sm { font-size: 0.875rem; line-height: 1.25rem; }
            .text-base { font-size: 1rem; line-height: 1.5rem; }
          `}
        </style>
        <div className="print-grid">
          {cards.map((card, index) => (
            <div key={index} className="print-card">
              <div className={`print-card-content flex-grow ${settings.fontSize}`}>
                {card.content}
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
    );
  }
);

PrintableCards.displayName = "PrintableCards";

export default PrintableCards;
