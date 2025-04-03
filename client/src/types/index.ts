export interface Card {
  id?: number;
  content: string;
  position: number;
  pageId: number;
}

export interface CardPage {
  id?: number;
  title: string;
  layout: "2x4" | "2x3";
  showNumbers: boolean;
  fontSize: "text-xs" | "text-sm" | "text-base";
}

export interface CardSettings {
  fontSize: "text-xs" | "text-sm" | "text-base";
  layout: "2x4" | "2x3";
  showNumbers: boolean;
}
