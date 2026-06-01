// app/store/useAppStore.ts
import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import type { Tab, AppSettings, ThemeId } from '@/app/types'
import { StorageService } from '@/app/services/storage'
import { DEFAULT_SETTINGS, THEMES } from '@/app/lib/themes'

function generateId(): string {
  return `tab-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

function createTab(name: string, content = ''): Tab {
  const now = Date.now()
  return {
    id: generateId(),
    name,
    content,
    contentFormat: 'plain',
    isDirty: false,
    createdAt: now,
    updatedAt: now,
  }
}

interface AppState {
  tabs: Tab[]
  activeTabId: string
  settings: AppSettings
  isLoading: boolean
  saveStatus: 'idle' | 'saving' | 'saved' | 'error'
  isOnline: boolean

  // Rainbow paragraph mode — persisted in settings
  rainbowMode: boolean

  // Actions
  initStore: () => Promise<void>
  addTab: (name?: string, content?: string) => void
  closeTab: (id: string) => void
  setActiveTab: (id: string) => void
  updateTabContent: (id: string, content: string) => void
  updateTabFormat: (id: string, format: 'plain' | 'html') => void
  renameTab: (id: string, name: string) => void
  markSaved: (id: string) => void
  saveTabs: () => Promise<void>
  updateSettings: (settings: Partial<AppSettings>) => void
  applyTheme: (themeId: ThemeId) => void
  setOnline: (online: boolean) => void
  setSaveStatus: (status: AppState['saveStatus']) => void
  importFile: (name: string, content: string, format?: 'plain' | 'html') => void
  toggleRainbowMode: () => void
}

export const useAppStore = create<AppState>()(
  subscribeWithSelector((set, get) => ({
    tabs: [],
    activeTabId: '',
    settings: DEFAULT_SETTINGS as AppSettings,
    isLoading: true,
    saveStatus: 'idle',
    isOnline: true,
    rainbowMode: false,

    initStore: async () => {
      try {
        const [savedTabs, savedSettings] = await Promise.all([
          StorageService.loadTabs(),
          StorageService.loadSettings(),
        ])
        const activeId = StorageService.loadActiveTab()
        const mergedSettings = { ...DEFAULT_SETTINGS, ...(savedSettings || {}) } as AppSettings

        let tabs = savedTabs.sort((a, b) => a.createdAt - b.createdAt)
        if (tabs.length === 0) {
          const welcome = createTab('Bem-vindo',
            `✦ Nociam X PRO — Next Generation Smart Notes\n\nSeja bem-vindo ao editor do futuro.\n\nAtalhos:\n  Ctrl+N    → Nova aba\n  Ctrl+S    → Salvar TXT\n  Ctrl+O    → Abrir arquivo\n  Ctrl+W    → Fechar aba\n\nDica: Clique em + para criar novas abas.\nDica: Duplo clique no nome da aba para renomear.\n`
          )
          tabs = [welcome]
        }

        const resolvedActiveId =
          (activeId && tabs.find(t => t.id === activeId)) ? activeId : tabs[0].id

        set({ tabs, activeTabId: resolvedActiveId, settings: mergedSettings, isLoading: false })
        get().applyTheme(mergedSettings.theme)
      } catch {
        const welcome = createTab('Sem título 1')
        set({ tabs: [welcome], activeTabId: welcome.id, isLoading: false })
      }
    },

    addTab: (name, content = '') => {
      const count = get().tabs.length + 1
      const tab = createTab(name || `Sem título ${count}`, content)
      set(state => ({ tabs: [...state.tabs, tab], activeTabId: tab.id }))
      StorageService.saveActiveTab(tab.id)
    },

    closeTab: (id) => {
      const { tabs, activeTabId } = get()
      if (tabs.length === 1) return
      const idx = tabs.findIndex(t => t.id === id)
      const newTabs = tabs.filter(t => t.id !== id)
      const newActive = activeTabId === id
        ? (newTabs[Math.max(0, idx - 1)]?.id || newTabs[0].id)
        : activeTabId
      StorageService.deleteTab(id)
      set({ tabs: newTabs, activeTabId: newActive })
    },

    setActiveTab: (id) => {
      set({ activeTabId: id })
      StorageService.saveActiveTab(id)
    },

    updateTabContent: (id, content) => {
      set(state => ({
        tabs: state.tabs.map(t =>
          t.id === id ? { ...t, content, isDirty: true, updatedAt: Date.now() } : t
        ),
      }))
    },

    updateTabFormat: (id, format) => {
      set(state => ({
        tabs: state.tabs.map(t => t.id === id ? { ...t, contentFormat: format } : t),
      }))
    },

    renameTab: (id, name) => {
      set(state => ({ tabs: state.tabs.map(t => t.id === id ? { ...t, name } : t) }))
    },

    markSaved: (id) => {
      set(state => ({ tabs: state.tabs.map(t => t.id === id ? { ...t, isDirty: false } : t) }))
    },

    saveTabs: async () => {
      set({ saveStatus: 'saving' })
      try {
        await StorageService.saveTabs(get().tabs)
        set({ saveStatus: 'saved' })
        setTimeout(() => set({ saveStatus: 'idle' }), 2000)
      } catch {
        set({ saveStatus: 'error' })
      }
    },

    updateSettings: (partial) => {
      const settings = { ...get().settings, ...partial }
      set({ settings })
      StorageService.saveSettings(settings)
      if (partial.theme) get().applyTheme(partial.theme)
    },

    applyTheme: (themeId) => {
      if (typeof document === 'undefined') return
      const theme = THEMES[themeId]
      if (!theme) return
      const root = document.documentElement
      Object.entries(theme.vars).forEach(([k, v]) => root.style.setProperty(k, v))
    },

    setOnline: (online) => set({ isOnline: online }),
    setSaveStatus: (saveStatus) => set({ saveStatus }),

    importFile: (name, content, format = 'plain') => {
      const tab = { ...createTab(name, content), contentFormat: format as 'plain' | 'html' }
      set(state => ({ tabs: [...state.tabs, tab], activeTabId: tab.id }))
    },

    toggleRainbowMode: () => {
      set(state => ({ rainbowMode: !state.rainbowMode }))
    },
  }))
)
