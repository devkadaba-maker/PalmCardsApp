import { useState, useCallback } from 'react';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardSettings } from '@/types';

export const useCardGenerator = () => {
  const [cards, setCards] = useState<Card[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(true);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [cardSettings, setCardSettings] = useState<CardSettings>({
    fontSize: 'text-sm',
    layout: '2x4',
    showNumbers: true,
  });

  const generateCardsFromText = useCallback(async (text: string) => {
    if (!text.trim()) return;
    
    setIsLoading(true);
    try {
      const response = await apiRequest('POST', '/api/parse-document', { content: text });
      const data = await response.json();
      
      const cardsPerPage = cardSettings.layout === '2x4' ? 8 : 6;
      const allLines = data.lines.filter((line: string) => line.trim());
      const newCards: Card[] = [];
      
      // Create cards from all available content
      allLines.forEach((line: string, index: number) => {
        const pageId = Math.floor(index / cardsPerPage) + 1;
        const positionInPage = (index % cardsPerPage) + 1;
        
        newCards.push({
          content: line,
          position: positionInPage,
          pageId: pageId,
        });
      });
      
      // Fill the last page with empty cards if needed
      const lastPageId = newCards.length > 0 ? newCards[newCards.length - 1].pageId : 1;
      const cardsInLastPage = newCards.filter(card => card.pageId === lastPageId).length;
      
      if (cardsInLastPage < cardsPerPage) {
        for (let i = cardsInLastPage; i < cardsPerPage; i++) {
          newCards.push({
            content: '',
            position: i + 1,
            pageId: lastPageId,
          });
        }
      }

      // Create at least one page if no content
      if (newCards.length === 0) {
        for (let i = 0; i < cardsPerPage; i++) {
          newCards.push({
            content: '',
            position: i + 1,
            pageId: 1,
          });
        }
      }
      
      setCards(newCards);
      setCurrentPageIndex(0);
    } catch (error) {
      console.error('Failed to generate cards:', error);
    } finally {
      setIsLoading(false);
    }
  }, [cardSettings.layout]);

  const updateCardContent = useCallback((index: number, content: string) => {
    setCards(prevCards => {
      // Get current page's cards
      const cardsPerPage = cardSettings.layout === '2x4' ? 8 : 6;
      const startIndex = currentPageIndex * cardsPerPage;
      const endIndex = startIndex + cardsPerPage;
      const pageCards = prevCards.slice(startIndex, endIndex);
      
      // Update the specific card in the current page
      const globalIndex = startIndex + index;
      return prevCards.map((card, i) => 
        i === globalIndex ? { ...card, content } : card
      );
    });
  }, [currentPageIndex, cardSettings.layout]);

  const toggleEditMode = useCallback(() => {
    setIsEditMode(prev => !prev);
  }, []);

  const updateSettings = useCallback((settings: Partial<CardSettings>) => {
    setCardSettings(prev => ({ ...prev, ...settings }));
  }, []);

  const nextPage = useCallback(() => {
    const cardsPerPage = cardSettings.layout === '2x4' ? 8 : 6;
    const pageCount = Math.ceil(cards.length / cardsPerPage);
    
    if (currentPageIndex < pageCount - 1) {
      setCurrentPageIndex(curr => curr + 1);
    }
  }, [cards, currentPageIndex, cardSettings.layout]);

  const previousPage = useCallback(() => {
    if (currentPageIndex > 0) {
      setCurrentPageIndex(curr => curr - 1);
    }
  }, [currentPageIndex]);

  const getCurrentPageCards = useCallback(() => {
    const cardsPerPage = cardSettings.layout === '2x4' ? 8 : 6;
    const startIndex = currentPageIndex * cardsPerPage;
    const endIndex = startIndex + cardsPerPage;
    
    return cards.slice(startIndex, endIndex);
  }, [cards, currentPageIndex, cardSettings.layout]);

  const totalPages = useCallback(() => {
    if (cards.length === 0) return 0;
    const cardsPerPage = cardSettings.layout === '2x4' ? 8 : 6;
    return Math.ceil(cards.length / cardsPerPage);
  }, [cards, cardSettings.layout]);

  return {
    cards,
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
  };
};
