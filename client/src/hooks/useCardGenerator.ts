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
      const response = await apiRequest('POST', '/api/parse-document', { 
        content: text,
        layout: cardSettings.layout
      });
      const data = await response.json();
      
      const cardsPerPage = cardSettings.layout === '2x4' ? 8 : 6;
      // Our API now returns exactly the number of cards we need for the first page
      const lines = data.lines || [];
      const newCards: Card[] = [];
      
      // Create cards for the current layout
      for (let i = 0; i < cardsPerPage; i++) {
        const content = i < lines.length ? lines[i] : '';
        newCards.push({
          content,
          position: i + 1,
          pageId: 1, // All cards are on first page with the new approach
        });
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
    const oldLayout = cardSettings.layout;
    const newLayout = settings.layout || oldLayout;
    const layoutChanged = oldLayout !== newLayout;
    
    setCardSettings(prev => ({ ...prev, ...settings }));
    
    // If we have cards and the layout changed, regenerate cards to match new layout
    if (layoutChanged && cards.length > 0) {
      // Extract all card content
      const allContent = cards.map(card => card.content).join('\n\n');
      
      // Re-generate cards with new layout if we have content
      if (allContent.trim()) {
        setTimeout(() => generateCardsFromText(allContent), 0);
      }
    }
  }, [cardSettings.layout, cards, generateCardsFromText]);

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
