import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { CardSettings } from '@/types';

interface SettingsPanelProps {
  settings: CardSettings;
  onSettingsChange: (settings: Partial<CardSettings>) => void;
}

export default function SettingsPanel({ settings, onSettingsChange }: SettingsPanelProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-medium text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-cyan-600 mb-3">Card Settings</h2>
      
      <Card className="border border-sky-100 shadow-md hover:border-primary transition-colors">
        <CardContent className="p-5 space-y-5">
          <div>
            <Label htmlFor="fontSizeSelect" className="block text-sm font-medium text-gray-700 mb-1">Font Size</Label>
            <Select
              value={settings.fontSize}
              onValueChange={(value) => onSettingsChange({ fontSize: value as CardSettings['fontSize'] })}
            >
              <SelectTrigger id="fontSizeSelect" className="w-full border border-sky-200 rounded-md shadow-sm">
                <SelectValue placeholder="Select font size" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="text-xs">Small</SelectItem>
                <SelectItem value="text-sm">Medium</SelectItem>
                <SelectItem value="text-base">Large</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="layoutSelect" className="block text-sm font-medium text-gray-700 mb-1">Card Layout</Label>
            <Select
              value={settings.layout}
              onValueChange={(value) => onSettingsChange({ layout: value as CardSettings['layout'] })}
            >
              <SelectTrigger id="layoutSelect" className="w-full border border-sky-200 rounded-md shadow-sm">
                <SelectValue placeholder="Select layout" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2x4">2×4 (Standard A4)</SelectItem>
                <SelectItem value="2x3">2×3 (Larger cards)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="showNumbers" 
              checked={settings.showNumbers}
              onCheckedChange={(checked) => onSettingsChange({ showNumbers: checked === true })}
              className="text-cyan-500 border-sky-200"
            />
            <Label htmlFor="showNumbers" className="block text-sm text-gray-700">Show card numbers</Label>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
