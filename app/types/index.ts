// app/types/index.ts

export interface Tab {
  id: string
  name: string
  content: string
  contentFormat?: 'plain' | 'html'   // NEW: 'plain' = textarea legacy, 'html' = rich editor
  isDirty: boolean
  createdAt: number
  updatedAt: number
  language?: string
}

export type ThemeId = 'dark' | 'light' | 'midnight' | 'neon' | 'amoled'

export interface Theme {
  id: ThemeId
  label: string
  vars: Record<string, string>
}

export interface AppSettings {
  theme: ThemeId
  showLineNumbers: boolean
  fontSize: number
  fontFamily: string
  wordWrap: boolean
  autoSave: boolean
  autoSaveDelay: number
}

export interface Note {
  id: string
  name: string
  content: string
  createdAt: number
  updatedAt: number
  tags?: string[]
}

export interface EditorStats {
  lines: number
  words: number
  chars: number
  selectedChars: number
}
