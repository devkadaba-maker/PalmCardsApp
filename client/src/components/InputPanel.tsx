import TextInputCard from './TextInputCard';
import SettingsPanel from './SettingsPanel';
import { CardSettings } from '@/types';

interface InputPanelProps {
  onGenerateCards: (text: string) => void;
  isLoading: boolean;
  settings: CardSettings;
  onSettingsChange: (settings: Partial<CardSettings>) => void;
}

export default function InputPanel({ 
  onGenerateCards, 
  isLoading, 
  settings, 
  onSettingsChange 
}: InputPanelProps) {
  return (
    <div className="bg-gradient-to-b from-sky-50 to-white border-r border-sky-100 p-5 no-print">
      <div className="space-y-6">
        {/* Input Options */}
        <div>
          <h2 className="text-lg font-medium text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-cyan-600 mb-3">Input Your Content</h2>
          <div className="grid grid-cols-1 gap-4">
            <TextInputCard 
              onGenerateCards={onGenerateCards} 
              isLoading={isLoading} 
            />
          </div>
        </div>
        
        {/* Settings Panel */}
        <SettingsPanel 
          settings={settings}
          onSettingsChange={onSettingsChange}
        />
      </div>
    </div>
  );
}
