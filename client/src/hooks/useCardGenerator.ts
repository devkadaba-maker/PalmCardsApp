import { useState, useCallback } from 'react';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardSettings } from '@/types';

export const useCardGenerator = () => {
  const [cards, setCards] = useState<Card[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(true);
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
      const newCards: Card[] = [];
      
      // Create cards from the text content
      data.lines.forEach((line: string, index: number) => {
        if (index < cardsPerPage) {
          newCards.push({
            content: line,
            position: index + 1,
            pageId: 1, // Default page ID
          });
        }
      });
      
      // Fill remaining cards with empty content if needed
      for (let i = newCards.length; i < cardsPerPage; i++) {
        newCards.push({
          content: '',
          position: i + 1,
          pageId: 1,
        });
      }
      
      setCards(newCards);
    } catch (error) {
      console.error('Failed to generate cards:', error);
    } finally {
      setIsLoading(false);
    }
  }, [cardSettings.layout]);

  const updateCardContent = useCallback((index: number, content: string) => {
    setCards(prevCards => 
      prevCards.map((card, i) => 
        i === index ? { ...card, content } : card
      )
    );
  }, []);

  const toggleEditMode = useCallback(() => {
    setIsEditMode(prev => !prev);
  }, []);

  const updateSettings = useCallback((settings: Partial<CardSettings>) => {
    setCardSettings(prev => ({ ...prev, ...settings }));
  }, []);

  return {
    cards,
    isLoading,
    isEditMode,
    cardSettings,
    generateCardsFromText,
    updateCardContent,
    toggleEditMode,
    updateSettings,
  };
};
