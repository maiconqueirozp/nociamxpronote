// app/components/FileImport.tsx
'use client'
import { useRef } from 'react'
import { useAppStore } from '@/app/store/useAppStore'
import { readFileAsText, getFileNameWithoutExt } from '@/app/lib/fileUtils'
import { sanitizePastedHtml } from '@/app/lib/htmlUtils'

export function FileImport() {
  const { importFile } = useAppStore()
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || [])
    for (const file of files) {
      try {
        const raw = await readFileAsText(file)
        const isHtmlFile = /\.html?$/i.test(file.name)
        const name = getFileNameWithoutExt(file.name)

        if (isHtmlFile) {
          // Sanitize pasted HTML — only allow safe color spans
          const sanitized = sanitizePastedHtml(raw)
          importFile(name, sanitized, 'html')
        } else {
          // Plain text — store as-is; Editor will upgrade to HTML on open
          importFile(name, raw, 'plain')
        }
      } catch (err) {
        console.error('Failed to read file', err)
      }
    }
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <input
      ref={inputRef}
      id="nx-file-input"
      type="file"
      className="hidden"
      multiple
      accept=".txt,.html,.htm,.md,.json,.csv,.xml,.js,.ts,.jsx,.tsx,.css,.py"
      onChange={handleChange}
    />
  )
}
