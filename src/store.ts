import { create } from 'zustand'
import { validations, type Role, type ValidationItem } from './data'

export type ChatMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
}

type ConsoleState = {
  role: Role
  activeView: 'conversation' | 'documents' | 'stocks' | 'validations' | 'activity' | 'settings'
  theme: 'light' | 'dark'
  messages: ChatMessage[]
  validations: ValidationItem[]
  setRole: (role: Role) => void
  setActiveView: (view: ConsoleState['activeView']) => void
  toggleTheme: () => void
  addMessage: (message: ChatMessage) => void
  updateMessage: (id: string, content: string) => void
  markValidation: (id: string, status: 'approved' | 'reviewed') => void
}

export const useConsoleStore = create<ConsoleState>((set) => ({
  role: 'employee',
  activeView: 'stocks',
  theme: 'light',
  messages: [
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Bonjour. Console agents DBS prête. Je peux aider sur stocks, documents et validations — aucune action engageante sans supervision.',
    },
  ],
  validations,
  setRole: (role) => set({ role, activeView: role === 'employee' ? 'stocks' : 'validations' }),
  setActiveView: (activeView) => set({ activeView }),
  toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  updateMessage: (id, content) =>
    set((state) => ({
      messages: state.messages.map((message) => (message.id === id ? { ...message, content } : message)),
    })),
  markValidation: (id, status) =>
    set((state) => ({
      validations: state.validations.map((item) => (item.id === id ? { ...item, status } : item)),
    })),
}))
