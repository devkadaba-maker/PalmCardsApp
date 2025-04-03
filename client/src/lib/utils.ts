import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Parse uploaded file content
export async function parseFile(file: File): Promise<string> {
  // Basic text file parsing
  if (file.type === 'text/plain') {
    return await file.text();
  }
  
  // For PDF, DOC, DOCX files in a real implementation, 
  // we would use libraries like pdf.js, mammoth, etc.
  // For this implementation, we'll just return a placeholder message
  
  if (file.type === 'application/pdf') {
    return `Content from PDF file: ${file.name}\n\nIn a production app, we would parse the actual PDF content here using a library like pdf.js.`;
  }
  
  if (file.type.includes('word') || file.name.endsWith('.doc') || file.name.endsWith('.docx')) {
    return `Content from Word document: ${file.name}\n\nIn a production app, we would parse the actual Word document content here using a library like mammoth.js.`;
  }
  
  // Default case
  return `Content from file: ${file.name}\n\nUnsupported file format. Please use TXT, PDF, DOC, or DOCX files.`;
}

// Split text content into card chunks
export function splitContentIntoCards(content: string, maxCards: number = 8): string[] {
  if (!content || !content.trim()) {
    return Array(maxCards).fill('');
  }

  // Normalize line breaks
  const normalizedText = content
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\n{3,}/g, '\n\n');

  // First, identify paragraphs while preserving their structure
  const paragraphs = normalizedText.split(/\n\s*\n/).filter(p => p.trim());
  
  // Then break paragraphs into sentences while tracking paragraph boundaries
  const allSentences: string[] = [];
  const paragraphBreaks: number[] = []; // Indexes where paragraphs end
  
  paragraphs.forEach(paragraph => {
    // Split the paragraph into sentences
    const sentences = paragraph
      .replace(/([.!?])\s+/g, '$1|||')
      .split('|||')
      .filter(s => s.trim());
    
    // Mark paragraph boundaries
    if (sentences.length > 0) {
      if (allSentences.length > 0) {
        paragraphBreaks.push(allSentences.length);
      }
      allSentences.push(...sentences);
    }
  });
  
  // If no proper sentences are found, fall back to the original content
  if (allSentences.length === 0) {
    allSentences.push(normalizedText);
  }
  
  // Prepare the result array
  const result: string[] = [];
  
  // Calculate an approximate target for characters per card based on layout and font size
  // Using more conservative limits to ensure text fits without scrolling
  let CHARS_PER_CARD: number;
  
  if (maxCards === 8) { // 2x4 layout
    CHARS_PER_CARD = 220; // Even more conservative for 2x4 layout
  } else { // 2x3 layout
    CHARS_PER_CARD = 320; // More conservative for 2x3 layout
  }
  
  if (allSentences.length <= maxCards) {
    // If we have fewer sentences than cards, distribute one per card
    result.push(...allSentences);
    
    // Fill remaining cards with empty content
    while (result.length < maxCards) {
      result.push('');
    }
  } else {
    // Create cards based on character count target rather than fixed sentences per card
    let currentCard = '';
    let currentCardCharCount = 0;
    let sentenceIndex = 0;
    
    // Function to add a sentence to the current card or create a new card
    const addSentenceToCard = (sentenceIdx: number) => {
      const sentence = allSentences[sentenceIdx];
      const spacingNeeded = paragraphBreaks.includes(sentenceIdx) ? '\n\n' : 
                            (currentCard ? ' ' : '');
      
      const sentenceWithSpacing = spacingNeeded + sentence;
      const newCharCount = currentCardCharCount + sentenceWithSpacing.length;
      
      // If adding this sentence would exceed target char count and we already have content,
      // push current card and start a new one (unless it's the first sentence)
      if (newCharCount > CHARS_PER_CARD && currentCardCharCount > 0) {
        result.push(currentCard);
        currentCard = sentence;
        currentCardCharCount = sentence.length;
      } else {
        // Add to current card
        currentCard += sentenceWithSpacing;
        currentCardCharCount = newCharCount;
      }
    };
    
    // Process all sentences
    while (sentenceIndex < allSentences.length) {
      addSentenceToCard(sentenceIndex);
      sentenceIndex++;
    }
    
    // Add the last card if it has content
    if (currentCard) {
      result.push(currentCard);
    }
    
    // Fill remaining cards with empty content to match maxCards
    // This is primarily for the UI to display the right number of cards initially
    while (result.length < maxCards) {
      result.push('');
    }
  }

  return result;
}
