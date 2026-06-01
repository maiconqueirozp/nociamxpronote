// app/components/AppShell.tsx
'use client'
import { useEffect, useState } from 'react'
import { useAppStore } from '@/app/store/useAppStore'
import { useAutoSave } from '@/app/hooks/useAutoSave'
import { useKeyboardShortcuts } from '@/app/hooks/useKeyboardShortcuts'
import { LoadingScreen } from './LoadingScreen'
import { Header } from './Header'
import { TabBar } from './TabBar'
import { Editor } from './Editor'
import { Toolbar } from './Toolbar'
import { StatusBar } from './StatusBar'
import { FileImport } from './FileImport'

export function AppShell() {
  const { initStore, isLoading, setOnline } = useAppStore()
  const [booting, setBooting] = useState(true)
  const [bootDone, setBootDone] = useState(false)

  useAutoSave()
  useKeyboardShortcuts()

  useEffect(() => {
    initStore()
  }, [initStore])

  useEffect(() => {
    function handleOnline() { setOnline(true) }
    function handleOffline() { setOnline(false) }
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    setOnline(navigator.onLine)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [setOnline])

  // Show loading until both boot animation AND data load are done
  useEffect(() => {
    if (bootDone && !isLoading) setBooting(false)
  }, [bootDone, isLoading])

  if (booting) {
    return <LoadingScreen onDone={() => setBootDone(true)} />
  }

  return (
    <div
      className="nx-app-shell flex flex-col"
      style={{ height: '100dvh', background: 'var(--nx-bg)' }}
    >
      {/* Subtle background grid */}
      <div
        className="pointer-events-none fixed inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(var(--nx-glow) 1px, transparent 1px),
            linear-gradient(90deg, var(--nx-glow) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />

      {/* App UI */}
      <Header />
      <TabBar />
      <div className="relative flex flex-1 overflow-hidden">
        <Editor />
      </div>
      <Toolbar />
      <StatusBar />

      {/* Hidden file input */}
      <FileImport />
    </div>
  )
}
