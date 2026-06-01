// app/components/StatusBar.tsx
'use client'
import { useMemo } from 'react'
import { useAppStore } from '@/app/store/useAppStore'
import { computeStats } from '@/app/lib/fileUtils'
import { THEMES } from '@/app/lib/themes'

export function StatusBar() {
  const activeTabId = useAppStore(s => s.activeTabId)
  const tabs        = useAppStore(s => s.tabs)
  const settings    = useAppStore(s => s.settings)
  const isOnline    = useAppStore(s => s.isOnline)
  const saveStatus  = useAppStore(s => s.saveStatus)

  const activeTab = useMemo(
    () => tabs.find(t => t.id === activeTabId),
    [tabs, activeTabId]
  )

  // computeStats now strips HTML tags automatically (bug fix #11)
  const stats = useMemo(
    () => activeTab ? computeStats(activeTab.content) : { lines: 0, words: 0, chars: 0 },
    [activeTab]
  )

  const themeName = THEMES[settings.theme]?.label || settings.theme

  return (
    <footer
      className="safe-bottom flex flex-shrink-0 items-center gap-4 overflow-hidden px-4"
      style={{
        height:      30,
        background:  'var(--nx-panel)',
        borderTop:   '1px solid var(--nx-line)',
        fontSize:    11,
        color:       'var(--nx-muted)',
        fontFamily:  "'JetBrains Mono', monospace",
        flexShrink:  0,
      }}
    >
      {/* Left */}
      <div className="flex items-center gap-3 overflow-hidden">
        <span className="text-base" style={{ flexShrink: 0 }}>📁</span>
        <span className="hidden sm:inline" style={{ flexShrink: 0 }}>Nociam-X PRO</span>
        <span style={{ color: 'var(--nx-line)', flexShrink: 0 }}>│</span>
        <span style={{ flexShrink: 0, color: isOnline ? 'var(--nx-c2)' : 'var(--nx-c5)' }}>
          {isOnline ? '● Online' : '○ Offline'}
        </span>
        {saveStatus === 'saving' && (
          <span style={{ color: 'var(--nx-c3)', flexShrink: 0 }}>⟳ Salvando</span>
        )}
        {saveStatus === 'saved' && (
          <span style={{ color: 'var(--nx-c2)', flexShrink: 0 }}>✓ Salvo</span>
        )}
      </div>

      {/* Right */}
      <div className="ml-auto flex flex-shrink-0 items-center gap-4">
        <span>Linhas: {stats.lines}</span>
        <span className="hidden sm:inline">Palavras: {stats.words}</span>
        <span className="hidden md:inline">Chars: {stats.chars}</span>
        <span style={{ color: 'var(--nx-line)' }}>│</span>
        <span>Tema: {themeName}</span>
      </div>
    </footer>
  )
}
