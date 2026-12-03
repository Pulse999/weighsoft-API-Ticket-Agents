
import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Clock3,
  FileText,
  GitBranch,
  LayoutDashboard,
  ShieldCheck,
  TestTube2,
  TriangleAlert,
  Server,
  Search,
  ArrowUpRight,
  Plus,
  Trash2,
  Lock,
  Database,
  Workflow,
} from 'lucide-react'

type Status = 'Passed' | 'Pending' | 'Needs review'
type Page = 'Overview' | 'Test verification' | 'Evidence register' | 'Safeguards'

type TestItem = {
  id: number
  name: string
  description: string
  category: string
  status: Status
  evidence: string
}

type EvidenceItem = {
  id: number
  title: string
  type: string
  reference: string
  date: string
}

const initialTests: TestItem[] = [
  { id: 1, name: 'API health endpoint', description: 'Verify the REST API health response.', category: 'API', status: 'Passed', evidence: '11 API tests passed' },
  { id: 2, name: 'Ticket creation and validation', description: 'Validate gross, tare and calculated net weights.', category: 'API', status: 'Passed', evidence: 'API test suite' },
  { id: 3, name: 'PostgreSQL test isolation', description: 'Confirm tests use the isolated test database.', category: 'Database', status: 'Passed', evidence: 'Test database configuration' },
  { id: 4, name: 'Orchestrator unit tests', description: 'Run the orchestrator automated test suite.', category: 'AI orchestration', status: 'Passed', evidence: '128 orchestrator tests passed' },
  { id: 5, name: 'Provider fallback', description: 'Verify provider retry and fallback behaviour.', category: 'AI orchestration', status: 'Needs review', evidence: 'Attach provider test evidence' },
  { id: 6, name: 'Independent reviewer safeguards', description: 'Review budget, execution guard and audit coverage.', category: 'Security', status: 'Needs review', evidence: 'Reviewer guard gap documented' },
  { id: 7, name: 'GitHub issue integration', description: 'Verify issue retrieval and processing workflow.', category: 'GitHub', status: 'Pending', evidence: 'End-to-end verification outstanding' },
  { id: 8, name: 'Branch and pull request automation', description: 'Verify automated branch, commit and PR creation.', category: 'GitHub', status: 'Pending', evidence: 'Not fully implemented' },
  { id: 9, name: 'API production health', description: 'Check the deployed API health endpoint.', category: 'Deployment', status: 'Passed', evidence: 'Previously recorded Railway health check' },
  { id: 10, name: 'Orchestrator production health', description: 'Check deployment and confirm agent execution is disabled.', category: 'Deployment', status: 'Passed', evidence: 'Previously recorded Railway health check' },
  { id: 11, name: 'AI-initiated deployment', description: 'Verify autonomous deployment workflow.', category: 'Deployment', status: 'Pending', evidence: 'Not implemented' },
  { id: 12, name: 'Final demonstration evidence', description: 'Capture genuine screenshots and demo results.', category: 'WIL submission', status: 'Pending', evidence: 'Evidence still to be organised' },
]

const initialEvidence: EvidenceItem[] = [
  { id: 1, title: 'API automated test results', type: 'Test report', reference: '11 passing API tests', date: '2026-12-03' },
  { id: 2, title: 'Orchestrator automated test results', type: 'Test report', reference: '128 passing orchestrator tests', date: '2026-12-03' },
  { id: 3, title: 'GitHub Actions CI checks', type: 'CI/CD', reference: '4 successful workflow checks on PR #4', date: '2026-12-03' },
  { id: 4, title: 'Railway deployment health', type: 'Deployment', reference: 'API and orchestrator health checks previously verified', date: '2026-12-02' },
]

const statusStyles: Record<Status, string> = {
  Passed: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  Pending: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
  'Needs review': 'bg-amber-500/10 text-amber-400 border-amber-500/20',
}

const navigation: { label: Page; icon: typeof LayoutDashboard }[] = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Test verification', icon: TestTube2 },
  { label: 'Evidence register', icon: FileText },
  { label: 'Safeguards', icon: ShieldCheck },
]

const safeguards = [
  {
    name: 'Production agent execution disabled',
    description: 'Production orchestrator reports agentExecutionEnabled=false.',
    status: 'Implemented',
    icon: Lock,
  },
  {
    name: 'Dry-run default',
    description: 'Issue workflow uses dry-run mode by default.',
    status: 'Implemented',
    icon: Workflow,
  },
  {
    name: 'Execution approval gate',
    description: 'Separate approval gate exists before protected execution.',
    status: 'Implemented',
    icon: ShieldCheck,
  },
  {
    name: 'Database test isolation',
    description: 'Tests are guarded to use the dedicated local test database.',
    status: 'Implemented',
    icon: Database,
  },
  {
    name: 'Independent reviewer central safeguards',
    description: 'Reviewer invocation currently bypasses the AgentExecutor central budget, execution guard and audit logger.',
    status: 'Needs attention',
    icon: TriangleAlert,
  },
  {
    name: 'GitHub write operations',
    description: 'Full automated branch creation, file commits and pull request creation are not implemented.',
    status: 'Not implemented',
    icon: GitBranch,
  },
  {
    name: 'AI-initiated deployment',
    description: 'Autonomous deployment initiation by the AI workflow is not implemented.',
    status: 'Not implemented',
    icon: Server,
  },
]

function readStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) as T : fallback
  } catch {
    return fallback
  }
}

function downloadCsv(
  filename: string,
  rows: Record<string, string | number>[]
) {
  if (rows.length === 0) {
    alert('There is no data to export.')
    return
  }

  const headers = Object.keys(rows[0])
  const escapeCsv = (value: string | number) =>
    `"${String(value).replace(/"/g, '""')}"`

  const csv = [
    headers.map(escapeCsv).join(','),
    ...rows.map(row =>
      headers.map(header => escapeCsv(row[header] ?? '')).join(',')
    ),
  ].join('\\n')

  const blob = new Blob(['\\uFEFF' + csv], {
    type: 'text/csv;charset=utf-8;',
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

function App() {
  const [activePage, setActivePage] = useState<Page>('Overview')
  const [tests, setTests] = useState<TestItem[]>(() =>
    readStorage('weighsoft-tests', initialTests)
  )
  const [evidence, setEvidence] = useState<EvidenceItem[]>(() =>
    readStorage('weighsoft-evidence', initialEvidence)
  )
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [evidenceTitle, setEvidenceTitle] = useState('')
  const [evidenceType, setEvidenceType] = useState('Screenshot')
  const [evidenceReference, setEvidenceReference] = useState('')

  useEffect(() => {
    localStorage.setItem('weighsoft-tests', JSON.stringify(tests))
  }, [tests])

  useEffect(() => {
    localStorage.setItem('weighsoft-evidence', JSON.stringify(evidence))
  }, [evidence])

  const categories = ['All', ...Array.from(new Set(tests.map(test => test.category)))]

  const filteredTests = useMemo(() => tests.filter(test =>
    (filter === 'All' || test.category === filter) &&
    `${test.name} ${test.description}`.toLowerCase().includes(search.toLowerCase())
  ), [tests, filter, search])

  const passed = tests.filter(test => test.status === 'Passed').length
  const pending = tests.filter(test => test.status === 'Pending').length
  const review = tests.filter(test => test.status === 'Needs review').length
  const progress = Math.round((passed / tests.length) * 100)

  function updateStatus(id: number, status: Status) {
    setTests(current => current.map(test =>
      test.id === id ? { ...test, status } : test
    ))
  }

  function addEvidence() {
    if (!evidenceTitle.trim() || !evidenceReference.trim()) return

    const item: EvidenceItem = {
      id: Date.now(),
      title: evidenceTitle.trim(),
      type: evidenceType,
      reference: evidenceReference.trim(),
      date: new Date().toISOString().slice(0, 10),
    }

    setEvidence(current => [item, ...current])
    setEvidenceTitle('')
    setEvidenceReference('')
  }

  function removeEvidence(id: number) {
    setEvidence(current => current.filter(item => item.id !== id))
  }

  function exportTests() {
    downloadCsv(
      'weighsoft-verification-checklist.csv',
      tests.map(({ id, name, description, category, status, evidence }) => ({
        id,
        name,
        description,
        category,
        status,
        evidence,
      }))
    )
  }

  function exportEvidence() {
    downloadCsv(
      'weighsoft-evidence-register.csv',
      evidence.map(({ id, title, type, reference, date }) => ({
        id,
        title,
        type,
        reference,
        date,
      }))
    )
  }

  const pageDescriptions: Record<Page, string> = {
    Overview: 'Monitor project readiness and outstanding verification work.',
    'Test verification': 'Review test cases and update their verification status.',
    'Evidence register': 'Record the evidence supporting your WIL project.',
    Safeguards: 'Review execution controls, security measures and known limitations.',
  }

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100">

      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-white/5 bg-[#0d1320] lg:flex lg:flex-col">
        <div className="flex h-20 items-center gap-3 border-b border-white/5 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
            <ShieldCheck size={23} />
          </div>
          <div>
            <p className="font-semibold tracking-wide">WEIGHTSOFT</p>
            <p className="text-xs text-slate-500">Verification Centre</p>
          </div>
        </div>

        <div className="px-4 py-6">
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-600">
            Workspace
          </p>

          {navigation.map(({ label, icon: Icon }) => (
            <button
              key={label}
              onClick={() => setActivePage(label)}
              className={`mb-2 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${
                activePage === label
                  ? 'bg-violet-500/10 font-medium text-violet-300'
                  : 'text-slate-500 hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </div>

        <div className="mt-auto border-t border-white/5 p-5">
          <div className="rounded-xl border border-emerald-500/15 bg-emerald-500/5 p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
              <Circle size={8} fill="currentColor" /> LOCAL WORKSPACE
            </div>
            <p className="mt-2 text-xs leading-5 text-slate-500">
              Manual verification tracking. No production actions are performed.
            </p>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="lg:ml-64">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/5 px-6 py-5 lg:px-10">
          <div>
            <p className="text-xs text-slate-500">Weighsoft / Project workspace</p>
            <h1 className="mt-1 text-xl font-semibold">{activePage}</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-400">
              Local environment
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-500/20 text-sm font-semibold text-violet-300">
              TK
            </div>
          </div>
        </header>

        <div className="space-y-8 px-6 py-8 lg:px-10">

          {/* Page heading */}
          <section>
            <p className="text-sm text-violet-400">WIL · Final verification</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">{activePage === 'Overview' ? 'Project readiness' : activePage}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
              {pageDescriptions[activePage]}
            </p>
          </section>

          {/* Overview */}
          {activePage === 'Overview' && (
            <>
              <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: 'Verified checks', value: passed, icon: CheckCircle2, color: 'text-emerald-400' },
                  { label: 'Pending checks', value: pending, icon: Clock3, color: 'text-slate-400' },
                  { label: 'Needs review', value: review, icon: TriangleAlert, color: 'text-amber-400' },
                  { label: 'Total checks', value: tests.length, icon: ClipboardCheck, color: 'text-violet-400' },
                ].map(item => (
                  <div key={item.label} className="rounded-2xl border border-white/5 bg-[#111827] p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-slate-400">{item.label}</p>
                      <item.icon size={19} className={item.color} />
                    </div>
                    <p className="mt-4 text-3xl font-semibold">{item.value}</p>
                  </div>
                ))}
              </section>

              <section className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
                <div className="rounded-2xl border border-white/5 bg-[#111827] p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">Verification progress</h3>
                      <p className="mt-1 text-xs text-slate-500">Based on manually passed checks</p>
                    </div>
                    <Activity className="text-violet-400" size={20} />
                  </div>
                  <div className="mt-7 flex items-end justify-between">
                    <p className="text-4xl font-semibold">{progress}%</p>
                    <p className="text-xs text-slate-500">{passed} of {tests.length} checks passed</p>
                  </div>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
                    <div className="h-full rounded-full bg-violet-500 transition-all" style={{ width: `${progress}%` }} />
                  </div>
                  <p className="mt-4 text-xs text-slate-500">
                    Manual tracking indicator, not a live system health measurement.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/5 bg-[#111827] p-6">
                  <h3 className="font-semibold">Automated test baseline</h3>
                  <p className="mt-1 text-xs text-slate-500">Previously recorded test results</p>
                  <p className="mt-6 text-3xl font-semibold">139 / 139</p>
                  <p className="mt-2 text-xs text-emerald-400">Automated tests passing</p>
                  <div className="mt-4 h-2 rounded-full bg-slate-800">
                    <div className="h-full w-full rounded-full bg-emerald-500" />
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-white/5 bg-[#111827] p-6">
                <h3 className="font-semibold">Deployment services</h3>
                <p className="mt-1 text-xs text-slate-500">Previously recorded health checks</p>
                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  {[
                    { name: 'REST API', description: 'Railway deployment' },
                    { name: 'Orchestrator', description: 'Agent execution disabled' },
                  ].map(service => (
                    <div key={service.name} className="flex items-center justify-between rounded-xl border border-white/5 bg-[#0d1320] p-4">
                      <div className="flex items-center gap-3">
                        <Server size={19} className="text-slate-400" />
                        <div>
                          <p className="text-sm font-medium">{service.name}</p>
                          <p className="text-xs text-slate-500">{service.description}</p>
                        </div>
                      </div>
                      <span className="text-xs text-emerald-400">Healthy · recorded</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-white/5 bg-[#111827] p-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">Outstanding work</h3>
                  <button onClick={() => setActivePage('Test verification')} className="flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300">
                    View checks <ArrowUpRight size={14} />
                  </button>
                </div>
                <div className="mt-5 space-y-3">
                  {tests.filter(test => test.status !== 'Passed').slice(0, 5).map(test => (
                    <div key={test.id} className="flex items-center justify-between gap-3 border-b border-white/5 pb-3">
                      <div>
                        <p className="text-sm">{test.name}</p>
                        <p className="mt-1 text-xs text-slate-500">{test.category}</p>
                      </div>
                      <span className={`rounded-full border px-2.5 py-1 text-xs ${statusStyles[test.status]}`}>
                        {test.status}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {/* Test verification */}
          {activePage === 'Test verification' && (
            <section className="overflow-hidden rounded-2xl border border-white/5 bg-[#111827]">
              <div className="flex flex-col justify-between gap-4 border-b border-white/5 p-6 md:flex-row md:items-center">
                <div>
                  <h3 className="font-semibold">Verification checklist</h3>
                  <p className="mt-1 text-xs text-slate-500">Update checks as you collect and verify evidence.</p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    onClick={exportTests}
                    className="flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-[#0d1320] px-3 py-2 text-xs text-slate-300 transition hover:border-violet-500/50 hover:text-violet-300"
                  >
                    <FileText size={14} /> Export checklist CSV
                  </button>
                  <div className="relative">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search checks..."
                    className="w-full rounded-lg border border-white/10 bg-[#0d1320] py-2 pl-9 pr-3 text-sm outline-none focus:border-violet-500 md:w-56"
                  />
                  </div>
                </div>
              </div>

              <div className="flex gap-2 overflow-x-auto border-b border-white/5 px-6 py-3">
                {categories.map(category => (
                  <button
                    key={category}
                    onClick={() => setFilter(category)}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs transition ${
                      filter === category ? 'bg-violet-500/15 text-violet-300' : 'text-slate-500 hover:bg-white/5 hover:text-slate-200'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>

              <div className="divide-y divide-white/5">
                {filteredTests.map(test => (
                  <div key={test.id} className="flex flex-col justify-between gap-4 px-6 py-5 md:flex-row md:items-center">
                    <div className="flex gap-3">
                      <div className="mt-1 text-slate-500"><CheckCircle2 size={18} /></div>
                      <div>
                        <p className="text-sm font-medium">{test.name}</p>
                        <p className="mt-1 text-xs text-slate-500">{test.description}</p>
                        <p className="mt-2 text-xs text-slate-600">Evidence: {test.evidence}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 md:justify-end">
                      <span className="text-xs text-slate-500">{test.category}</span>
                      <span className={`rounded-full border px-2.5 py-1 text-xs ${statusStyles[test.status]}`}>
                        {test.status}
                      </span>
                      <select
                        value={test.status}
                        onChange={e => updateStatus(test.id, e.target.value as Status)}
                        className="rounded-lg border border-white/10 bg-[#0d1320] px-2 py-2 text-xs text-slate-300 outline-none focus:border-violet-500"
                      >
                        <option>Pending</option>
                        <option>Passed</option>
                        <option>Needs review</option>
                      </select>
                    </div>
                  </div>
                ))}
                {filteredTests.length === 0 && (
                  <p className="p-8 text-center text-sm text-slate-500">No matching checks found.</p>
                )}
              </div>
            </section>
          )}

          {/* Evidence register */}
          {activePage === 'Evidence register' && (
            <>
              <section className="rounded-2xl border border-white/5 bg-[#111827] p-6">
                <div className="mb-5 flex items-center gap-3">
                  <div className="rounded-xl bg-violet-500/10 p-3 text-violet-400"><Plus size={20} /></div>
                  <div>
                    <h3 className="font-semibold">Add evidence record</h3>
                    <p className="text-xs text-slate-500">Record a screenshot, report, document or repository reference.</p>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-xs text-slate-400">Evidence title</label>
                    <input
                      value={evidenceTitle}
                      onChange={e => setEvidenceTitle(e.target.value)}
                      placeholder="e.g. GitHub Actions successful workflow"
                      className="w-full rounded-lg border border-white/10 bg-[#0d1320] px-3 py-3 text-sm outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-xs text-slate-400">Evidence type</label>
                    <select
                      value={evidenceType}
                      onChange={e => setEvidenceType(e.target.value)}
                      className="w-full rounded-lg border border-white/10 bg-[#0d1320] px-3 py-3 text-sm outline-none focus:border-violet-500"
                    >
                      <option>Screenshot</option>
                      <option>Test report</option>
                      <option>CI/CD</option>
                      <option>Deployment</option>
                      <option>Documentation</option>
                      <option>Diagram</option>
                      <option>Repository link</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-2 block text-xs text-slate-400">Reference or description</label>
                    <input
                      value={evidenceReference}
                      onChange={e => setEvidenceReference(e.target.value)}
                      placeholder="Describe the evidence or paste a reference..."
                      className="w-full rounded-lg border border-white/10 bg-[#0d1320] px-3 py-3 text-sm outline-none focus:border-violet-500"
                    />
                  </div>
                </div>

                <button
                  onClick={addEvidence}
                  disabled={!evidenceTitle.trim() || !evidenceReference.trim()}
                  className="mt-5 flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus size={16} /> Add evidence
                </button>
                <p className="mt-3 text-xs text-slate-600">This records evidence descriptions and references; it does not upload files.</p>
              </section>

              <section className="overflow-hidden rounded-2xl border border-white/5 bg-[#111827]">
                <div className="flex flex-col gap-4 border-b border-white/5 p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-semibold">Evidence records ({evidence.length})</h3>
                    <p className="mt-1 text-xs text-slate-500">Your locally saved evidence register.</p>
                  </div>
                  <button
                    onClick={exportEvidence}
                    disabled={evidence.length === 0}
                    className="flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-[#0d1320] px-3 py-2 text-xs text-slate-300 transition hover:border-violet-500/50 hover:text-violet-300 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <FileText size={14} /> Export evidence CSV
                  </button>
                </div>

                <div className="divide-y divide-white/5">
                  {evidence.map(item => (
                    <div key={item.id} className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
                      <div className="flex items-start gap-3">
                        <div className="rounded-lg bg-violet-500/10 p-2 text-violet-400"><FileText size={18} /></div>
                        <div>
                          <p className="text-sm font-medium">{item.title}</p>
                          <p className="mt-1 text-xs text-slate-400">{item.reference}</p>
                          <p className="mt-2 text-xs text-slate-600">{item.type} · {item.date}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => removeEvidence(item.id)}
                        className="flex items-center gap-2 self-start rounded-lg px-3 py-2 text-xs text-slate-500 hover:bg-red-500/10 hover:text-red-400 sm:self-center"
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                  ))}
                  {evidence.length === 0 && (
                    <p className="p-8 text-center text-sm text-slate-500">No evidence records yet. Add your first record above.</p>
                  )}
                </div>
              </section>
            </>
          )}

          {/* Safeguards */}
          {activePage === 'Safeguards' && (
            <>
              <section className="grid gap-4 sm:grid-cols-3">
                {[
                  { label: 'Implemented controls', value: safeguards.filter(item => item.status === 'Implemented').length, color: 'text-emerald-400' },
                  { label: 'Needs attention', value: safeguards.filter(item => item.status === 'Needs attention').length, color: 'text-amber-400' },
                  { label: 'Not implemented', value: safeguards.filter(item => item.status === 'Not implemented').length, color: 'text-slate-400' },
                ].map(item => (
                  <div key={item.label} className="rounded-2xl border border-white/5 bg-[#111827] p-5">
                    <p className="text-sm text-slate-400">{item.label}</p>
                    <p className={`mt-4 text-3xl font-semibold ${item.color}`}>{item.value}</p>
                  </div>
                ))}
              </section>

              <section className="rounded-2xl border border-white/5 bg-[#111827]">
                <div className="border-b border-white/5 p-6">
                  <h3 className="font-semibold">Security and execution controls</h3>
                  <p className="mt-1 text-xs text-slate-500">Recorded implementation status and known limitations.</p>
                </div>
                <div className="divide-y divide-white/5">
                  {safeguards.map(item => (
                    <div key={item.name} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex gap-3">
                        <div className="rounded-lg bg-white/5 p-2 text-slate-400"><item.icon size={18} /></div>
                        <div>
                          <p className="text-sm font-medium">{item.name}</p>
                          <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">{item.description}</p>
                        </div>
                      </div>
                      <span className={`whitespace-nowrap self-start rounded-full border px-3 py-1 text-xs ${
                        item.status === 'Implemented'
                          ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400'
                          : item.status === 'Needs attention'
                            ? 'border-amber-500/20 bg-amber-500/10 text-amber-400'
                            : 'border-slate-500/20 bg-slate-500/10 text-slate-400'
                      }`}>
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-amber-500/15 bg-amber-500/5 p-6">
                <div className="flex gap-3">
                  <TriangleAlert className="shrink-0 text-amber-400" size={20} />
                  <div>
                    <h3 className="font-semibold text-amber-300">Important implementation limitation</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-400">
                      Production agent execution remains disabled. The independent reviewer does not currently pass through the central AgentExecutor budget, execution guard and audit logger. Do not enable production agent execution as part of this verification exercise.
                    </p>
                  </div>
                </div>
              </section>
            </>
          )}

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pb-8 pt-5 text-xs text-slate-600">
            <span>Weighsoft Agentic SDLC with AI Safeguards</span>
            <span className="flex items-center gap-2"><GitBranch size={14} /> Local verification workspace <ArrowUpRight size={13} /></span>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default App
