// app/components/LoadingScreen.tsx
'use client'
import { useEffect, useState } from 'react'

const BOOT_LINES = [
  'Inicializando Nociam X PRO...',
  'Carregando módulos de produtividade...',
  'Conectando ao armazenamento local...',
  'Aplicando tema futurista...',
  'Sistema pronto.',
]

export function LoadingScreen({ onDone }: { onDone: () => void }) {
  const [lines, setLines] = useState<string[]>([])
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let i = 0
    const interval = setInterval(() => {
      if (i < BOOT_LINES.length) {
        setLines(prev => [...prev, BOOT_LINES[i]])
        setProgress(Math.round(((i + 1) / BOOT_LINES.length) * 100))
        i++
      } else {
        clearInterval(interval)
        setTimeout(onDone, 400)
      }
    }, 220)
    return () => clearInterval(interval)
  }, [onDone])

  return (
    <div className="nx-boot-screen">
      {/* Scan line effect */}
      <div
        className="animate-scan pointer-events-none absolute inset-0 opacity-5"
        style={{ background: 'linear-gradient(to bottom, transparent 50%, var(--nx-glow) 50%)', backgroundSize: '100% 4px' }}
      />

      {/* Logo */}
      <div className="relative mb-10 flex flex-col items-center">
        <div
          className="animate-pulse-glow mb-4 flex h-20 w-20 items-center justify-center rounded-2xl text-3xl font-bold"
          style={{
            background: 'linear-gradient(135deg, #0a2a4a, #0e4a7a)',
            border: '1.5px solid var(--nx-glow)',
            color: 'var(--nx-glow)',
          }}
        >
          ✦
        </div>
        <div className="text-2xl font-semibold tracking-wide" style={{ color: 'var(--nx-text)' }}>
          Nociam X{' '}
          <span
            className="ml-1 rounded px-2 py-0.5 text-sm"
            style={{
              background: 'rgba(46,216,255,0.12)',
              border: '1px solid rgba(46,216,255,0.3)',
              color: 'var(--nx-glow)',
            }}
          >
            PRO
          </span>
        </div>
        <div className="mt-1 text-xs tracking-widest" style={{ color: 'var(--nx-muted)' }}>
          NEXT GENERATION SMART NOTES
        </div>
      </div>

      {/* Boot log */}
      <div
        className="font-mono mb-8 w-80 rounded-lg p-4 text-xs"
        style={{ background: 'var(--nx-panel)', border: '1px solid var(--nx-line)' }}
      >
        {lines.map((line, i) => (
          <div
            key={i}
            className="animate-fade-in py-0.5"
            style={{ color: i === lines.length - 1 ? 'var(--nx-glow)' : 'var(--nx-muted)' }}
          >
            <span style={{ color: 'var(--nx-c2)', marginRight: 8 }}>›</span>
            {line}
          </div>
        ))}
      </div>

      {/* Progress bar */}
      <div className="w-80 overflow-hidden rounded-full" style={{ height: 3, background: 'var(--nx-line)' }}>
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${progress}%`,
            background: 'var(--nx-glow)',
            boxShadow: '0 0 8px var(--nx-glow)',
          }}
        />
      </div>
      <div className="mt-2 font-mono text-xs" style={{ color: 'var(--nx-muted)' }}>
        {progress}%
      </div>
    </div>
  )
}
