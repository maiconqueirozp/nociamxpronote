// app/components/TabBar.tsx
'use client'
import { useState, useRef } from 'react'
import { useAppStore } from '@/app/store/useAppStore'

export function TabBar() {
  const { tabs, activeTabId, addTab, closeTab, setActiveTab, renameTab } = useAppStore()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValue, setEditValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  function startRename(id: string, name: string) {
    setEditingId(id)
    setEditValue(name)
    setTimeout(() => inputRef.current?.select(), 50)
  }

  function commitRename() {
    if (editingId && editValue.trim()) {
      renameTab(editingId, editValue.trim())
    }
    setEditingId(null)
  }

  return (
    <div
      className="nx-tabs-scroll flex-shrink-0"
      style={{
        background: 'var(--nx-panel2)',
        borderBottom: '1px solid var(--nx-line)',
        height: 38,
      }}
    >
      {tabs.map(tab => {
        const isActive = tab.id === activeTabId
        return (
          <div
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            onDoubleClick={() => startRename(tab.id, tab.name)}
            className="relative flex h-full flex-shrink-0 cursor-pointer select-none items-center gap-2 px-4 text-xs transition-colors"
            style={{
              borderRight: '1px solid var(--nx-line)',
              color: isActive ? 'var(--nx-text)' : 'var(--nx-muted)',
              background: isActive ? 'rgba(46,216,255,0.04)' : 'transparent',
              maxWidth: 180,
              minWidth: 100,
            }}
          >
            {/* Active underline */}
            {isActive && (
              <div
                className="absolute bottom-0 left-0 right-0 h-0.5"
                style={{ background: 'var(--nx-glow)', boxShadow: '0 0 6px var(--nx-glow)' }}
              />
            )}

            {/* Dirty indicator */}
            {tab.isDirty && (
              <div
                className="h-1.5 w-1.5 flex-shrink-0 rounded-full"
                style={{ background: 'var(--nx-c3)' }}
              />
            )}

            {/* Tab name / rename input */}
            {editingId === tab.id ? (
              <input
                ref={inputRef}
                value={editValue}
                onChange={e => setEditValue(e.target.value)}
                onBlur={commitRename}
                onKeyDown={e => {
                  if (e.key === 'Enter') commitRename()
                  if (e.key === 'Escape') setEditingId(null)
                }}
                onClick={e => e.stopPropagation()}
                className="flex-1 rounded bg-transparent outline-none"
                style={{
                  border: '1px solid var(--nx-glow)',
                  color: 'var(--nx-text)',
                  padding: '1px 4px',
                  minWidth: 0,
                  fontSize: 12,
                }}
              />
            ) : (
              <span className="flex-1 overflow-hidden text-ellipsis whitespace-nowrap">
                {tab.name}
              </span>
            )}

            {/* Close button */}
            <button
              onClick={e => {
                e.stopPropagation()
                closeTab(tab.id)
              }}
              className="flex h-4 w-4 flex-shrink-0 items-center justify-center rounded text-xs opacity-0 transition-opacity group-hover:opacity-100"
              style={{ color: 'var(--nx-muted)' }}
              onMouseEnter={e => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.1)'
                e.currentTarget.style.color = 'var(--nx-text)'
                e.currentTarget.style.opacity = '1'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = 'transparent'
                e.currentTarget.style.color = 'var(--nx-muted)'
                e.currentTarget.style.opacity = ''
              }}
            >
              ✕
            </button>
          </div>
        )
      })}

      {/* New tab button */}
      <button
        onClick={() => addTab()}
        className="flex h-full flex-shrink-0 items-center px-4 text-lg transition-colors"
        style={{ color: 'var(--nx-muted)' }}
        onMouseEnter={e => (e.currentTarget.style.color = 'var(--nx-glow)')}
        onMouseLeave={e => (e.currentTarget.style.color = 'var(--nx-muted)')}
        title="Nova aba (Ctrl+N)"
      >
        +
      </button>
    </div>
  )
}
