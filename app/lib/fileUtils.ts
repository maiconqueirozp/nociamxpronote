// app/lib/fileUtils.ts
import { htmlToPlainText, computeStatsFromHtml } from './htmlUtils'
import type { Tab } from '@/app/types'

export function downloadFile(name: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href     = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader  = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsText(file)
  })
}

export function getFileNameWithoutExt(filename: string): string {
  return filename.replace(/\.[^/.]+$/, '')
}

// Re-export from htmlUtils so existing imports from fileUtils still work
export { computeStatsFromHtml as computeStats }

/**
 * Returns plain text content of a tab, stripping HTML if needed.
 */
export function getTabPlainText(tab: Tab): string {
  return tab.contentFormat === 'html'
    ? htmlToPlainText(tab.content)
    : tab.content
}
