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
  if (!content) return Array(maxCards).fill('');
  
  // Try to split by paragraphs first
  let chunks = content.split(/\n\s*\n/);
  
  // If we have too few paragraphs, split by newlines
  if (chunks.length < maxCards) {
    chunks = content.split(/\n+/);
  }
  
  // If we still have too few chunks, we might need to split sentences
  if (chunks.length < maxCards) {
    const sentences = content.split(/[.!?]+\s+/);
    if (sentences.length > chunks.length) {
      chunks = sentences;
    }
  }
  
  // Trim and take only the first maxCards chunks
  const result = chunks.map(chunk => chunk.trim()).filter(chunk => chunk).slice(0, maxCards);
  
  // Pad the array if necessary
  while (result.length < maxCards) {
    result.push('');
  }
  
  return result;
}
