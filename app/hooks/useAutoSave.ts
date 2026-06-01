// app/hooks/useAutoSave.ts
import { useEffect, useRef } from 'react'
import { useAppStore } from '@/app/store/useAppStore'

export function useAutoSave() {
  const { settings, tabs, saveTabs } = useAppStore()
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!settings.autoSave) return
    const hasDirty = tabs.some(t => t.isDirty)
    if (!hasDirty) return

    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      saveTabs()
    }, settings.autoSaveDelay)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [tabs, settings.autoSave, settings.autoSaveDelay, saveTabs])
}
