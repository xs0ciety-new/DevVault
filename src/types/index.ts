export type ToolCategory =
  | 'json'
  | 'encoder'
  | 'text'
  | 'developer'
  | 'web'
  | 'converter'
  | 'security';

export interface ToolOption {
  key: string;
  label: string;
  type: 'select' | 'toggle' | 'number' | 'text';
  defaultValue: string | boolean | number;
  choices?: { label: string; value: string }[];
  min?: number;
  max?: number;
  placeholder?: string;
}

export interface ToolExecutionResult {
  output: string;
  error?: string;
  statusMessage?: string;
  meta?: Record<string, string | number>;
}

export type ToolCustomView =
  | 'json-tree'
  | 'diff-view'
  | 'markdown-preview'
  | 'html-preview'
  | 'css-gradient'
  | 'qr-code'
  | 'favicon-gen'
  | 'open-graph'
  | 'color-converter'
  | 'cron-helper'
  | 'jwt-inspector'
  | 'csv-viewer'
  | 'user-agent'
  | 'password-strength';

export interface ToolDefinition {
  id: string;
  name: string;
  category: ToolCategory;
  description: string;
  keywords: string[];
  inputLabel?: string;
  outputLabel?: string;
  secondaryInputLabel?: string;
  secondaryInputPlaceholder?: string;
  secondarySample?: string;
  inputPlaceholder?: string;
  sampleInput: string;
  language?: 'json' | 'text' | 'html' | 'css' | 'javascript' | 'xml' | 'markdown' | 'csv';
  options?: ToolOption[];
  customView?: ToolCustomView;
  autoRun?: boolean;
  execute: (
    input: string,
    options: Record<string, string | boolean | number>,
    secondaryInput?: string
  ) => ToolExecutionResult | Promise<ToolExecutionResult>;
}

export interface CategoryMeta {
  id: ToolCategory;
  name: string;
  shortName: string;
  description: string;
  iconName: string;
}

export interface SnippetItem {
  id: string;
  title: string;
  language: string;
  category: string;
  content: string;
  toolId?: string;
  createdAt: number;
  updatedAt: number;
}

export interface HistoryItem {
  id: string;
  toolId: string;
  toolName: string;
  inputPreview: string;
  outputPreview: string;
  input: string;
  output: string;
  timestamp: number;
}

export interface UserPreferences {
  theme: 'dark' | 'dim' | 'contrast';
  accent: string;
  editorFontSize: number;
  wordWrap: boolean;
  lineNumbers: boolean;
  autoSaveHistory: boolean;
  autoRun: boolean;
  maxInputChars: number;
}

export interface WorkspaceTab {
  toolId: string;
  input: string;
  secondaryInput?: string;
  output: string;
  options: Record<string, string | boolean | number>;
}
