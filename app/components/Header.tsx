// app/components/Header.tsx
'use client'
import { useState, useRef, useEffect } from 'react'
import { useAppStore } from '@/app/store/useAppStore'
import { THEMES } from '@/app/lib/themes'
import { downloadFile, getTabPlainText } from '@/app/lib/fileUtils'
import { wrapInHtmlDocument, plainTextToHtml } from '@/app/lib/htmlUtils'
import type { ThemeId } from '@/app/types'

interface MenuItemProps {
  label: string
  shortcut?: string
  onClick: () => void
}
function MenuItem({ label, shortcut, onClick }: MenuItemProps) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center justify-between gap-8 px-4 py-2.5 text-left text-sm transition-colors"
      style={{ color: 'var(--nx-text)', background: 'transparent' }}
      onMouseEnter={e => (e.currentTarget.style.background = 'var(--nx-accent)')}
      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
    >
      <span>{label}</span>
      {shortcut && <span className="font-mono text-xs" style={{ color: 'var(--nx-muted)' }}>{shortcut}</span>}
    </button>
  )
}

interface DropdownMenuProps {
  label: string
  items: MenuItemProps[]
}
function DropdownMenu({ label, items }: DropdownMenuProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="rounded-md px-3 py-1.5 text-sm transition-colors"
        style={{
          color: open ? 'var(--nx-text)' : 'var(--nx-muted)',
          background: open ? 'var(--nx-accent)' : 'transparent',
        }}
      >
        {label}
      </button>
      {open && (
        <div
          className="nx-dropdown absolute left-0 top-full z-50 mt-1 min-w-48 overflow-hidden rounded-xl py-1"
          style={{
            background: 'var(--nx-panel2)',
            border: '1px solid var(--nx-line)',
            boxShadow: '0 16px 48px rgba(0,0,0,0.6)',
          }}
        >
          {items.map((item, i) => (
            <div key={i} onClick={() => setOpen(false)}>
              <MenuItem {...item} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function Header() {
  const store = useAppStore()
  const activeTab = store.tabs.find(t => t.id === store.activeTabId)

  function handleSaveTxt() {
    if (!activeTab) return
    const content = getTabPlainText(activeTab)
    downloadFile(activeTab.name + '.txt', content, 'text/plain')
    store.markSaved(activeTab.id)
  }
  function handleSaveHtml() {
    if (!activeTab) return
    const innerHtml = activeTab.contentFormat === 'html'
      ? activeTab.content
      : plainTextToHtml(activeTab.content)
    downloadFile(activeTab.name + '.html', wrapInHtmlDocument(innerHtml, activeTab.name), 'text/html')
  }

  return (
    <header
      className="flex h-13 flex-shrink-0 items-center gap-2 px-4"
      style={{
        height: 52,
        background: 'var(--nx-panel)',
        borderBottom: '1px solid var(--nx-line)',
      }}
    >
      {/* Logo */}
      <div
        className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-base font-bold"
        style={{
          background: 'linear-gradient(135deg, #0a2a4a, #0e4a7a)',
          border: '1px solid var(--nx-glow)',
          color: 'var(--nx-glow)',
          boxShadow: '0 0 12px rgba(46,216,255,0.2)',
        }}
      >
        ✦
      </div>

      {/* Title */}
      <div className="mr-3 flex items-baseline gap-1">
        <span className="text-sm font-semibold" style={{ color: 'var(--nx-text)' }}>
          Nociam X
        </span>
        <span
          className="rounded px-1.5 py-0.5 text-xs font-medium"
          style={{
            background: 'rgba(46,216,255,0.1)',
            border: '1px solid rgba(46,216,255,0.25)',
            color: 'var(--nx-glow)',
          }}
        >
          PRO
        </span>
      </div>

      {/* Menus */}
      <div className="flex items-center gap-0.5">
        <DropdownMenu
          label="Arquivo"
          items={[
            { label: 'Nova aba', shortcut: 'Ctrl+N', onClick: () => store.addTab() },
            { label: 'Abrir arquivo', shortcut: 'Ctrl+O', onClick: () => document.getElementById('nx-file-input')?.click() },
            { label: 'Salvar TXT', shortcut: 'Ctrl+S', onClick: handleSaveTxt },
            { label: 'Salvar HTML', onClick: handleSaveHtml },
            { label: 'Exportar PDF', onClick: () => window.print() },
          ]}
        />
        <DropdownMenu
          label="Editar"
          items={[
            { label: 'Desfazer', shortcut: 'Ctrl+Z', onClick: () => document.execCommand('undo') },
            { label: 'Refazer', shortcut: 'Ctrl+Y', onClick: () => document.execCommand('redo') },
            { label: 'Selecionar tudo', shortcut: 'Ctrl+A', onClick: () => {
              const el = document.querySelector<HTMLTextAreaElement>('.nx-editor-area')
              el?.select()
            }},
          ]}
        />
        <DropdownMenu
          label="Ver"
          items={[
            { label: 'Alternar nº de linhas', onClick: () => store.updateSettings({ showLineNumbers: !store.settings.showLineNumbers }) },
            { label: 'Aumentar fonte', shortcut: 'Ctrl++', onClick: () => store.updateSettings({ fontSize: Math.min(22, store.settings.fontSize + 1) }) },
            { label: 'Diminuir fonte', shortcut: 'Ctrl+-', onClick: () => store.updateSettings({ fontSize: Math.max(10, store.settings.fontSize - 1) }) },
          ]}
        />
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Theme selector */}
      <div className="hidden items-center gap-2 sm:flex">
        <select
          value={store.settings.theme}
          onChange={e => store.updateSettings({ theme: e.target.value as ThemeId })}
          className="rounded-lg px-2 py-1 text-xs outline-none"
          style={{
            background: 'var(--nx-panel2)',
            border: '1px solid var(--nx-line)',
            color: 'var(--nx-muted)',
          }}
        >
          {Object.values(THEMES).map(t => (
            <option key={t.id} value={t.id}>{t.label}</option>
          ))}
        </select>
      </div>

      {/* Online indicator */}
      <div
        className="h-2 w-2 flex-shrink-0 rounded-full"
        style={{
          background: store.isOnline ? 'var(--nx-c2)' : 'var(--nx-c5)',
          boxShadow: store.isOnline ? '0 0 6px var(--nx-c2)' : '0 0 6px var(--nx-c5)',
        }}
        title={store.isOnline ? 'Online' : 'Offline'}
      />
    </header>
  )
}
