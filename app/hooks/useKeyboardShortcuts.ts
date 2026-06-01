// app/hooks/useKeyboardShortcuts.ts
import { useEffect } from 'react'
import { useAppStore } from '@/app/store/useAppStore'
import { downloadFile, getTabPlainText } from '@/app/lib/fileUtils'

export function useKeyboardShortcuts() {
  const store = useAppStore()

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      const ctrl = e.ctrlKey || e.metaKey

      // Ctrl+N → new tab
      if (ctrl && e.key === 'n') {
        e.preventDefault()
        store.addTab()
        return
      }

      // Ctrl+S → save active tab as TXT (HTML-aware)
      if (ctrl && e.key === 's') {
        e.preventDefault()
        const active = store.tabs.find(t => t.id === store.activeTabId)
        if (active) {
          const content = getTabPlainText(active)
          downloadFile(active.name + '.txt', content, 'text/plain')
          store.markSaved(active.id)
        }
        return
      }

      // Ctrl+W → close active tab
      if (ctrl && e.key === 'w') {
        e.preventDefault()
        store.closeTab(store.activeTabId)
        return
      }

      // Ctrl+O → open file
      if (ctrl && e.key === 'o') {
        e.preventDefault()
        document.getElementById('nx-file-input')?.click()
        return
      }

      // Alt+C → toggle color picker
      if (e.altKey && e.key === 'c') {
        e.preventDefault()
        const btn = document.querySelector<HTMLButtonElement>('[title="Cor da fonte (Alt+C)"]')
        btn?.click()
        return
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [store])
}
