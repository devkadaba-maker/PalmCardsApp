import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

interface TextInputCardProps {
  onGenerateCards: (text: string) => void;
  isLoading: boolean;
}

export default function TextInputCard({ onGenerateCards, isLoading }: TextInputCardProps) {
  const [text, setText] = useState('');

  const handleGenerate = () => {
    if (text.trim()) {
      onGenerateCards(text);
    }
  };

  return (
    <Card className="border border-sky-100 shadow-md hover:border-primary transition-colors">
      <CardContent className="p-5">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-medium text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-cyan-600">Paste Text</h3>
            <p className="text-sm text-gray-600 mt-1">Type or paste your text directly</p>
          </div>
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-cyan-500">
            <path d="M14 3v4a1 1 0 0 0 1 1h4" />
            <path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2Z" />
            <path d="M9 9h1" />
            <path d="M9 13h6" />
            <path d="M9 17h6" />
          </svg>
        </div>
        <div className="mt-4">
          <Textarea
            id="textInput"
            className="w-full border border-sky-200 rounded-md p-3 h-36 focus-visible:ring-primary resize-none shadow-sm"
            placeholder="Enter or paste your text here..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>
        <div className="mt-3 flex justify-end">
          <Button 
            onClick={handleGenerate}
            disabled={!text.trim() || isLoading}
            className="flex items-center bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
                  <path d="m12 2-5.5 9h11L12 2z"/>
                  <path d="m6.5 11 3.8 6.6a2 2 0 0 0 3.4 0l3.8-6.6H6.5z"/>
                </svg>
                Generate Cards
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
