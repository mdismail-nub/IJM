export interface ToolGuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface ToolGuideExample {
  label: string;
  input: string;
  output: string;
  note?: string;
}

export interface ToolGuideFaq {
  question: string;
  answer: string;
}

export interface ToolGuide {
  slug: string;
  summary: string;
  whenToUse: string;
  steps: string[];
  inputsAndOutputs: string[];
  example?: ToolGuideExample;
  sections?: ToolGuideSection[];
  limitations: string[];
  privacyNote: string;
  faqs?: ToolGuideFaq[];
}

export type ToolGuideMap = Record<string, ToolGuide>;
