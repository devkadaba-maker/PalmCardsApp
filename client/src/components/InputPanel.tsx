import TextInputCard from './TextInputCard';
import FileUploadCard from './FileUploadCard';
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
    <div className="bg-white border-r border-gray-200 p-4 no-print">
      <div className="space-y-6">
        {/* Input Options */}
        <div>
          <h2 className="text-lg font-medium text-gray-800 mb-3">Input Your Content</h2>
          <div className="grid grid-cols-1 gap-4">
            <TextInputCard 
              onGenerateCards={onGenerateCards} 
              isLoading={isLoading} 
            />
            
            <FileUploadCard 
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
