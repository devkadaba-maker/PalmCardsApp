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
  
  if (allSentences.length <= maxCards) {
    // If we have fewer sentences than cards, distribute one per card
    result.push(...allSentences);
    
    // Fill remaining cards with empty content
    while (result.length < maxCards) {
      result.push('');
    }
  } else {
    // We have more sentences than cards, distribute evenly
    const sentencesPerCard = Math.ceil(allSentences.length / maxCards);
    
    for (let i = 0; i < maxCards; i++) {
      const startIdx = i * sentencesPerCard;
      const endIdx = Math.min(startIdx + sentencesPerCard, allSentences.length);
      
      if (startIdx < allSentences.length) {
        let cardContent = '';
        
        // Combine sentences for this card
        for (let j = startIdx; j < endIdx; j++) {
          // Check if we need to add a paragraph break
          if (paragraphBreaks.includes(j) && cardContent) {
            cardContent += '\n\n';
          } else if (j > startIdx && cardContent) {
            // Add space between sentences in the same paragraph
            cardContent += ' ';
          }
          
          cardContent += allSentences[j];
        }
        
        result.push(cardContent);
      } else {
        result.push('');
      }
    }
  }

  return result;
}
