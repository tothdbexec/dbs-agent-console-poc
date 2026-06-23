import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  Activity,
  Bell,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Menu,
  Moon,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  User,
  Warehouse,
  X,
} from 'lucide-react'
import './App.css'
import { documents, stocks } from './data'
import { type ChatMessage, useConsoleStore } from './store'

type View = ReturnType<typeof useConsoleStore.getState>['activeView']

const navigation: { id: View; label: string; icon: typeof Bot; supervisorOnly?: boolean }[] = [
  { id: 'conversation', label: 'Conversation', icon: Bot },
  { id: 'documents', label: 'Documents', icon: FileText },
  { id: 'stocks', label: 'Stocks', icon: Warehouse },
  { id: 'validations', label: 'Validations', icon: ClipboardCheck, supervisorOnly: true },
  { id: 'activity', label: 'Activité', icon: Activity },
  { id: 'settings', label: 'Paramètres', icon: Settings },
]

function App() {
  const role = useConsoleStore((state) => state.role)
  const theme = useConsoleStore((state) => state.theme)
  const activeView = useConsoleStore((state) => state.activeView)
  const setRole = useConsoleStore((state) => state.setRole)
  const setActiveView = useConsoleStore((state) => state.setActiveView)
  const toggleTheme = useConsoleStore((state) => state.toggleTheme)
  const validations = useConsoleStore((state) => state.validations)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const metrics = useMemo(
    () => ({
      docsProcessed: documents.filter((doc) => doc.status === 'traité' || doc.status === 'classé').length,
      pending: validations.filter((item) => item.status === 'pending').length,
      stockAlerts: stocks.filter((item) => item.quantity <= item.threshold).length,
    }),
    [validations],
  )

  const visibleNavigation = navigation.filter((item) => !item.supervisorOnly || role === 'supervisor')

  return (
    <div className="shell">
      <header className="topbar">
        <button className="icon-button mobile-menu" type="button" onClick={() => setMobileOpen(true)} aria-label="Ouvrir le menu">
          <Menu size={20} />
        </button>
        <div className="brand" aria-label="DBS console agents">
          <div className="brand-mark">D</div>
          <div>
            <strong>Console Agents</strong>
            <span>DBS placeholder</span>
          </div>
        </div>
        <div className="topbar-actions">
          <label className="role-select">
            <span>Rôle</span>
            <select value={role} onChange={(event) => setRole(event.target.value as 'employee' | 'supervisor')}>
              <option value="employee">Employé</option>
              <option value="supervisor">Superviseur</option>
            </select>
          </label>
          <button className="icon-button" type="button" onClick={toggleTheme} aria-label="Basculer clair sombre">
            {theme === 'light' ? <Moon size={19} /> : <Sun size={19} />}
          </button>
          <div className="avatar" aria-label="Utilisateur démo">
            <User size={18} />
          </div>
        </div>
      </header>

      {mobileOpen && <button className="backdrop" aria-label="Fermer le menu" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-head">
          <span>Navigation</span>
          <button className="icon-button mobile-only" type="button" onClick={() => setMobileOpen(false)} aria-label="Fermer le menu">
            <X size={18} />
          </button>
        </div>
        <nav>
          {visibleNavigation.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                className={activeView === item.id ? 'nav-item active' : 'nav-item'}
                type="button"
                onClick={() => {
                  setActiveView(item.id)
                  setMobileOpen(false)
                }}
              >
                <Icon size={18} />
                {item.label}
              </button>
            )
          })}
        </nav>
        <div className="security-note">
          <ShieldCheck size={18} />
          <span>Clés côté serveur. Données POC factices.</span>
        </div>
      </aside>

      <main className="content">
        {role === 'supervisor' && (
          <section className="metrics" aria-label="Métriques superviseur">
            <Metric label="Docs traités" value={metrics.docsProcessed} />
            <Metric label="À valider" value={metrics.pending} tone="warning" />
            <Metric label="Alertes stock" value={metrics.stockAlerts} tone="danger" />
          </section>
        )}
        <section className="workspace">
          <div className="main-panel">
            <ViewRenderer activeView={activeView} />
          </div>
          <ChatPanel />
        </section>
      </main>
    </div>
  )
}

function Metric({ label, value, tone = 'default' }: { label: string; value: number; tone?: 'default' | 'warning' | 'danger' }) {
  return (
    <article className={`metric ${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  )
}

function ViewRenderer({ activeView }: { activeView: View }) {
  if (activeView === 'documents') return <DocumentsView />
  if (activeView === 'validations') return <ValidationsView />
  if (activeView === 'activity') return <ActivityView />
  if (activeView === 'settings') return <SettingsView />
  if (activeView === 'conversation') return <ConversationIntro />
  return <StocksView />
}

function StocksView() {
  const [query, setQuery] = useState('')
  const filtered = stocks.filter((item) => `${item.cuvee} ${item.vintage} ${item.location}`.toLowerCase().includes(query.toLowerCase()))
  return (
    <section>
      <PanelTitle title="Stocks viticoles" subtitle="Jeu de données factice — cuvées, millésimes, quantités, emplacements et seuils." />
      <label className="search-box">
        <Search size={17} />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher une cuvée, un chai..." />
      </label>
      <div className="table-card">
        {filtered.map((item) => (
          <article className="stock-row" key={item.id}>
            <div>
              <strong>{item.cuvee}</strong>
              <span>{item.vintage} · {item.location}</span>
            </div>
            <div className="stock-qty">
              <strong>{item.quantity.toLocaleString('fr-FR')}</strong>
              <span>{item.unit}</span>
            </div>
            <span className={`status ${item.status}`}>Seuil {item.threshold}</span>
          </article>
        ))}
      </div>
    </section>
  )
}

function DocumentsView() {
  return (
    <section>
      <PanelTitle title="Documents" subtitle="Documents de démonstration anonymisés. Aucun fichier Massa réel." />
      <div className="doc-grid">
        {documents.map((doc) => (
          <article className="doc-card" key={doc.id}>
            <FileText size={20} />
            <strong>{doc.title}</strong>
            <span>{doc.type} · {doc.date}</span>
            <small>{doc.owner}</small>
            <em>{doc.status}</em>
          </article>
        ))}
      </div>
    </section>
  )
}

function ValidationsView() {
  const validations = useConsoleStore((state) => state.validations)
  const markValidation = useConsoleStore((state) => state.markValidation)
  return (
    <section>
      <PanelTitle title="File à valider" subtitle="Human-in-the-loop : aucune action engageante n’est exécutée sans validation superviseur." />
      <div className="validation-list">
        {validations.map((item) => (
          <article className="validation-card" key={item.id}>
            <div>
              <strong>{item.title}</strong>
              <p>{item.description}</p>
              <span>Impact : {item.impact}</span>
            </div>
            <div className="validation-actions">
              <span className={`risk ${item.risk}`}>Risque {item.risk}</span>
              <span className="status neutral">{item.status}</span>
              <button type="button" onClick={() => markValidation(item.id, 'reviewed')}>Voir</button>
              <button type="button" className="primary" onClick={() => markValidation(item.id, 'approved')} disabled={item.status === 'approved'}>
                Valider
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

function ActivityView() {
  return (
    <section>
      <PanelTitle title="Activité" subtitle="Journal POC des événements agentiques visibles par l’équipe." />
      <div className="timeline">
        <p><Bell size={16} /> Alerte seuil Cuvée Prestige créée en mode brouillon.</p>
        <p><CheckCircle2 size={16} /> Document inventaire analysé avec données factices.</p>
        <p><Bot size={16} /> Session agent mock démarrée via proxy OpenAI-compatible.</p>
      </div>
    </section>
  )
}

function SettingsView() {
  return (
    <section>
      <PanelTitle title="Paramètres" subtitle="Configuration POC. Les secrets restent uniquement côté serveur." />
      <div className="settings-card">
        <code>VITE_API_BASE=/api</code>
        <code>HERMES_BASE_URL=http://localhost:8000</code>
        <code>USE_MOCK_HERMES=true</code>
      </div>
    </section>
  )
}

function ConversationIntro() {
  return (
    <section>
      <PanelTitle title="Conversation agent" subtitle="Le volet chat reste disponible à droite sur desktop et en dessous sur mobile." />
      <div className="empty-state">
        <Bot size={42} />
        <p>Pose une question sur le stock, les documents ou les validations. Le streaming est servi par le proxy local.</p>
      </div>
    </section>
  )
}

function PanelTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="panel-title">
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </div>
  )
}

function ChatPanel() {
  const messages = useConsoleStore((state) => state.messages)
  const addMessage = useConsoleStore((state) => state.addMessage)
  const updateMessage = useConsoleStore((state) => state.updateMessage)
  const [input, setInput] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!input.trim() || isStreaming) return

    const userMessage: ChatMessage = { id: crypto.randomUUID(), role: 'user', content: input.trim() }
    const assistantId = crypto.randomUUID()
    addMessage(userMessage)
    addMessage({ id: assistantId, role: 'assistant', content: '' })
    setInput('')
    setIsStreaming(true)

    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ messages: [...messages, userMessage].map(({ role, content }) => ({ role, content })) }),
    })

    if (!response.body) {
      updateMessage(assistantId, 'Erreur : réponse streaming indisponible.')
      setIsStreaming(false)
      return
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let fullText = ''
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const events = buffer.split('\n\n')
      buffer = events.pop() || ''
      for (const eventText of events) {
        const line = eventText.split('\n').find((line) => line.startsWith('data: '))
        if (!line) continue
        const payload = line.slice(6)
        if (payload === '[DONE]') continue
        try {
          const parsed = JSON.parse(payload)
          const token = parsed.choices?.[0]?.delta?.content || ''
          fullText += token
          updateMessage(assistantId, fullText)
        } catch {
          // Ignore malformed SSE frames from mock/upstream.
        }
      }
    }
    setIsStreaming(false)
  }

  return (
    <aside className="chat-panel" aria-label="Conversation agent DBS">
      <div className="chat-head">
        <div>
          <strong>Agent DBS</strong>
          <span>Streaming OpenAI-compatible</span>
        </div>
        <span className="live-dot">live</span>
      </div>
      <div className="messages">
        {messages.map((message) => (
          <div className={`message ${message.role}`} key={message.id}>
            {message.content || '…'}
          </div>
        ))}
      </div>
      <form className="chat-form" onSubmit={submit}>
        <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Demander à l’agent…" aria-label="Message agent" />
        <button type="submit" disabled={isStreaming}>{isStreaming ? '...' : 'Envoyer'}</button>
      </form>
    </aside>
  )
}

export default App
