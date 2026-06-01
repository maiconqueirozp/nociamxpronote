// app/services/storage.ts
import { openDB, IDBPDatabase } from 'idb'
import type { Tab, AppSettings } from '@/app/types'

const DB_NAME = 'nociam-x-pro'
const DB_VERSION = 1

let db: IDBPDatabase | null = null

async function getDB() {
  if (db) return db
  db = await openDB(DB_NAME, DB_VERSION, {
    upgrade(database) {
      if (!database.objectStoreNames.contains('tabs')) {
        const tabStore = database.createObjectStore('tabs', { keyPath: 'id' })
        tabStore.createIndex('updatedAt', 'updatedAt')
      }
      if (!database.objectStoreNames.contains('notes')) {
        const noteStore = database.createObjectStore('notes', { keyPath: 'id' })
        noteStore.createIndex('updatedAt', 'updatedAt')
      }
      if (!database.objectStoreNames.contains('settings')) {
        database.createObjectStore('settings')
      }
    },
  })
  return db
}

export const StorageService = {
  async saveTabs(tabs: Tab[]): Promise<void> {
    try {
      const database = await getDB()
      const tx = database.transaction('tabs', 'readwrite')
      await Promise.all(tabs.map(tab => tx.store.put(tab)))
      await tx.done
    } catch (e) {
      console.warn('IndexedDB unavailable, falling back to localStorage')
      localStorage.setItem('nx-tabs', JSON.stringify(tabs))
    }
  },

  async loadTabs(): Promise<Tab[]> {
    try {
      const database = await getDB()
      return await database.getAll('tabs')
    } catch (e) {
      const raw = localStorage.getItem('nx-tabs')
      return raw ? JSON.parse(raw) : []
    }
  },

  async deleteTab(id: string): Promise<void> {
    try {
      const database = await getDB()
      await database.delete('tabs', id)
    } catch (e) {
      const tabs: Tab[] = JSON.parse(localStorage.getItem('nx-tabs') || '[]')
      localStorage.setItem('nx-tabs', JSON.stringify(tabs.filter(t => t.id !== id)))
    }
  },

  async saveSettings(settings: Partial<AppSettings>): Promise<void> {
    try {
      const database = await getDB()
      await database.put('settings', settings, 'app-settings')
    } catch (e) {
      localStorage.setItem('nx-settings', JSON.stringify(settings))
    }
  },

  async loadSettings(): Promise<Partial<AppSettings> | null> {
    try {
      const database = await getDB()
      return await database.get('settings', 'app-settings')
    } catch (e) {
      const raw = localStorage.getItem('nx-settings')
      return raw ? JSON.parse(raw) : null
    }
  },

  async saveActiveTab(id: string): Promise<void> {
    localStorage.setItem('nx-active-tab', id)
  },

  loadActiveTab(): string | null {
    return localStorage.getItem('nx-active-tab')
  },
}
