'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { getSessionId } from '@/lib/session'
import {
  ArrowRight,
  BadgeCheck,
  Bell,
  BookOpen,
  Check,
  ChevronRight,
  Clipboard,
  FileText,
  FolderOpen,
  HelpCircle,
  Home,
  Landmark,
  LayoutGrid,
  Menu,
  MessageCircle,
  Mic,
  MoreHorizontal,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from 'lucide-react'

const navItems = ['Home', 'Rights Navigator', 'RTI Assistant', 'Scheme Eligibility', 'Document Explainer', 'Civic Services']
const pagePaths: Record<string, string> = {
  Home: '/',
  'Rights Navigator': '/rights-navigator',
  'RTI Assistant': '/rti-assistant',
  'Scheme Eligibility': '/scheme-eligibility',
  'Document Explainer': '/document-explainer',
  'Civic Services': '/civic-services',
  'My Cases': '/my-cases',
}
const suggestions = [
  ['Tenant & Housing', 'Home'],
  ['Consumer Complaint', 'Scale'],
  ['RTI', 'FileText'],
  ['Government Schemes', 'Landmark'],
  ['Workplace Rights', 'BriefcaseBusiness'],
  ['Government Notice', 'Bell'],
]

const iconMap: Record<string, typeof Home> = { Home, Scale, FileText, Landmark, Bell }

export function NyayaApp({ initialActive = 'Home' }: { initialActive?: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const [active, setActive] = useState(initialActive)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [analysis, setAnalysis] = useState(false)
  const [draftOpen, setDraftOpen] = useState(false)
  const [completed, setCompleted] = useState<number[]>([])
const [sessionId, setSessionId] = useState('')
const [caseId, setCaseId] = useState<string | null>(null)

useEffect(() => {
  setSessionId(getSessionId())
}, [])

  const navigateTo = (item: string) => {
    setActive(item)
    setAnalysis(false)
    setMobileOpen(false)
    router.push(pagePaths[item] ?? '/')
  }

const runAnalysis = async (value = query) => {
  const finalQuery = value.trim()

  if (!finalQuery) return

  setQuery(value)
  setAnalysis(true)
  setActive('Rights Navigator')
  window.scrollTo({ top: 0, behavior: 'smooth' })

  try {
    const currentSessionId = sessionId || getSessionId()

    if (!sessionId) {
      setSessionId(currentSessionId)
    }

    const response = await fetch('/api/cases', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        session_id: currentSessionId,
        title:
          finalQuery.length > 50
            ? finalQuery.substring(0, 50) + '...'
            : finalQuery,
        category: 'Rights Navigator',
        description: finalQuery,
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      console.error('Case creation failed:', data)
      return
    }

    setCaseId(data.id)
    console.log('Case created:', data)
  } catch (error) {
    console.error('Failed to create case:', error)
  }
}

  const toggleStep = (index: number) => setCompleted((current) => current.includes(index) ? current.filter((item) => item !== index) : [...current, index])

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between px-5 lg:px-8">
          <button onClick={() => navigateTo('Home')} className="flex items-center gap-3" aria-label="Nyaya home">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm"><Scale size={21} /></span>
            <span className="font-serif text-[23px] font-semibold tracking-tight">Nyaya</span>
          </button>
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary navigation">
            {navItems.map((item) => <button key={item} onClick={() => navigateTo(item)} className={`text-[13px] transition-colors ${active === item ? 'font-semibold text-primary' : 'text-muted-foreground hover:text-foreground'}`}>{item}</button>)}
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={() => navigateTo('My Cases')} className="hidden items-center gap-2 rounded-full border border-border px-3 py-2 text-xs font-medium text-muted-foreground sm:flex"><FolderOpen size={15} /> My Cases</button>
            <button className="flex size-9 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground" aria-label="Open profile">AS</button>
            <button className="flex size-9 items-center justify-center rounded-lg border border-border lg:hidden" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">{mobileOpen ? <X size={18} /> : <Menu size={18} />}</button>
          </div>
        </div>
        {mobileOpen && <nav className="flex flex-col gap-1 border-t border-border px-5 py-3 lg:hidden">{navItems.map((item) => <button key={item} onClick={() => { setActive(item); setMobileOpen(false) }} className="rounded-lg px-3 py-3 text-left text-sm text-muted-foreground hover:bg-muted">{item}</button>)}</nav>}
      </header>

      <main>
        {active === 'Home' && !analysis && <HomeView onStart={runAnalysis} setActive={setActive} />}
        {(active === 'Rights Navigator' || analysis) && <NavigatorView query={query} setQuery={setQuery} onAnalyze={runAnalysis} onDraft={() => setDraftOpen(true)} completed={completed} toggleStep={toggleStep} />}
        {active === 'RTI Assistant' && <RtiView />}
        {active === 'Scheme Eligibility' && <SchemeView />}
        {active === 'Document Explainer' && <DocumentView />}
        {active === 'Civic Services' && <ServicesView />}
        {active === 'My Cases' && <CasesView sessionId={sessionId} />}
      </main>

      {draftOpen && <DraftModal onClose={() => setDraftOpen(false)} />}
      <footer className="border-t border-border bg-card"><div className="mx-auto flex max-w-[1240px] flex-col gap-4 px-5 py-7 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between lg:px-8"><span className="font-serif text-base font-semibold text-foreground">Nyaya</span><span>AI guidance for a more informed India. Always verify with official sources.</span><span className="flex gap-4"><a href="/about" className="hover:text-foreground">About</a><a href="/privacy" className="hover:text-foreground">Privacy</a><a href="/help" className="hover:text-foreground">Help</a></span></div></footer>
    </div>
  )
}

function HomeView({ onStart, setActive }: { onStart: (value: string) => void; setActive: (value: string) => void }) {
  return <>
    <section className="mx-auto grid max-w-[1240px] gap-12 px-5 pb-20 pt-16 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:px-8 lg:pb-28 lg:pt-24">
      <div><div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground"><span className="size-1.5 rounded-full bg-primary" /> Built for citizens, powered by clarity</div><h1 className="max-w-xl font-serif text-5xl font-semibold leading-[1.05] tracking-[-0.04em] text-balance sm:text-6xl">Know your rights.<br /><span className="text-primary">Know your next step.</span></h1><p className="mt-6 max-w-lg text-lg leading-8 text-muted-foreground">AI that turns confusing government and legal information into simple, actionable guidance.</p><div className="mt-9 flex flex-wrap gap-3"><button onClick={() => onStart('')} className="group inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90">Understand My Rights <ArrowRight size={17} className="transition group-hover:translate-x-0.5" /></button><button onClick={() => setActive('Civic Services')} className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-3.5 text-sm font-semibold hover:bg-muted">Explore Civic Services <ChevronRight size={16} /></button></div><p className="mt-6 flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheck size={14} className="text-primary" /> Clear guidance. Official sources. No legal jargon.</p></div>
      <div className="relative"><div className="absolute -inset-4 -z-10 rounded-[2rem] bg-accent/50" /><div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xl"><div className="flex items-center justify-between border-b border-border px-5 py-4"><div className="flex items-center gap-2"><span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary"><Sparkles size={16} /></span><div><p className="text-sm font-semibold">Nyaya Assistant</p><p className="text-[11px] text-muted-foreground">Here to help you understand</p></div></div><span className="flex items-center gap-1.5 text-[11px] text-primary"><span className="size-1.5 rounded-full bg-primary" /> Online</span></div><div className="flex flex-col gap-5 bg-muted/30 p-5"><div className="max-w-[82%] self-end rounded-2xl rounded-br-sm bg-primary px-4 py-3 text-sm leading-6 text-primary-foreground">My landlord hasn&apos;t returned my security deposit after I moved out.</div><div className="max-w-[89%] rounded-2xl rounded-bl-sm border border-border bg-card px-4 py-3 text-sm leading-6">You may have options to recover your deposit. Let&apos;s check your situation.</div><div className="rounded-xl border border-border bg-card p-4"><p className="mb-3 text-xs font-semibold text-muted-foreground">Your next steps</p>{['Understand your rights', 'Check applicable rules', 'Prepare a written request', 'Find the right authority'].map((step) => <div key={step} className="flex items-center gap-2.5 border-t border-border py-2.5 text-xs"><span className="flex size-5 items-center justify-center rounded-full bg-primary/10 text-primary"><Check size={12} /></span>{step}</div>)}</div></div><div className="flex items-center gap-2 border-t border-border p-4"><span className="flex-1 rounded-lg border border-border px-3 py-2.5 text-xs text-muted-foreground">Describe your situation...</span><span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground"><ArrowRight size={15} /></span></div></div></div>
    </section>
    <section className="border-y border-border bg-card"><div className="mx-auto max-w-[1240px] px-5 py-14 lg:px-8"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-semibold uppercase tracking-[.16em] text-primary">Start anywhere</p><h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight">What can we help you with?</h2></div><p className="max-w-sm text-sm leading-6 text-muted-foreground">Choose a service or describe your problem in your own words.</p></div><div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{suggestions.map(([label, icon]) => { const Icon = iconMap[icon] || HelpCircle; return <button key={label} onClick={() => onStart(label)} className="group flex items-center justify-between rounded-xl border border-border bg-background p-4 text-left transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"><span className="flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-lg bg-accent text-primary"><Icon size={17} /></span><span className="text-sm font-medium">{label}</span></span><ArrowRight size={16} className="text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary" /></button> })}</div></div></section>
    <section className="mx-auto max-w-[1240px] px-5 py-16 lg:px-8"><div className="grid gap-8 md:grid-cols-3"><Value icon={ShieldCheck} title="Built for trust" text="We separate verified information from AI guidance, so you always know what to rely on." /><Value icon={BookOpen} title="Made simple" text="Understand complex rights, rules and forms in language that makes sense." /><Value icon={MessageCircle} title="Always actionable" text="Every answer ends with a clear next step you can take today." /></div></section>
  </>
}

function Value({ icon: Icon, title, text }: { icon: typeof ShieldCheck; title: string; text: string }) { return <div className="flex gap-4"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary"><Icon size={19} /></span><div><h3 className="text-sm font-semibold">{title}</h3><p className="mt-1 text-sm leading-6 text-muted-foreground">{text}</p></div></div> }

function NavigatorView({ query, setQuery, onAnalyze, onDraft, completed, toggleStep }: { query: string; setQuery: (value: string) => void; onAnalyze: (value?: string) => void; onDraft: () => void; completed: number[]; toggleStep: (index: number) => void }) {
  return <div className="mx-auto max-w-[1240px] px-5 py-10 lg:px-8 lg:py-14"><div className="max-w-3xl"><p className="text-xs font-semibold uppercase tracking-[.16em] text-primary">Rights Navigator</p><h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">Let&apos;s understand your situation.</h1><p className="mt-4 text-base leading-7 text-muted-foreground">Describe what happened in your own words. You don&apos;t need to know the legal terms.</p><div className="mt-7 flex gap-2 rounded-2xl border border-border bg-card p-2 shadow-sm"><textarea value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Example: My landlord hasn't returned my security deposit..." className="min-h-[72px] flex-1 resize-none bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground" aria-label="Describe your situation" /><div className="flex flex-col justify-between"><button className="flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted" aria-label="Use microphone"><Mic size={17} /></button><button onClick={() => onAnalyze()} className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground" aria-label="Analyze situation"><ArrowRight size={17} /></button></div></div><div className="mt-3 flex flex-wrap gap-2">{['Tenant & Housing', 'Consumer Complaint', 'RTI', 'Workplace Rights'].map((item) => <button key={item} onClick={() => onAnalyze(item)} className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground hover:border-primary/40 hover:text-primary">{item}</button>)}</div></div><div className="mt-12 grid gap-7 lg:grid-cols-[1fr_350px]"><div className="flex flex-col gap-6"><section className="rounded-2xl border border-border bg-card p-6"><div className="flex items-start justify-between gap-4"><div><div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.12em] text-primary"><Sparkles size={14} /> AI analysis</div><h2 className="mt-3 font-serif text-2xl font-semibold">Your situation</h2></div><span className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-primary">Guidance</span></div><p className="mt-4 leading-7 text-muted-foreground">{query || 'Your landlord has not returned your security deposit after you moved out.'}</p><div className="mt-6 rounded-xl border border-primary/15 bg-accent/50 p-4 text-sm leading-6"><p className="font-semibold text-foreground">In simple terms</p><p className="mt-1 text-muted-foreground">You may have a right to receive your deposit back, subject to legitimate deductions. The best first step is to make a written request and keep a record of it.</p></div></section><section className="rounded-2xl border border-border bg-card p-6"><div className="flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-[.12em] text-primary">Recommended path</p><h2 className="mt-2 font-serif text-2xl font-semibold">Your action plan</h2></div><span className="text-xs text-muted-foreground">{completed.length}/4 complete</span></div><div className="mt-6 flex flex-col">{['Collect your rental agreement and payment records', 'Send a written request to your landlord', 'Give a reasonable response period', 'Escalate to the appropriate authority'].map((step, index) => <button key={step} onClick={() => toggleStep(index)} className="group flex gap-4 border-l border-border pb-6 text-left last:pb-0"><span className={`-ml-[13px] flex size-6 shrink-0 items-center justify-center rounded-full border-2 bg-card text-[11px] font-bold ${completed.includes(index) ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground'}`}>{completed.includes(index) ? <Check size={13} /> : index + 1}</span><span className="-mt-0.5 flex-1"><span className={`block text-sm font-medium ${completed.includes(index) ? 'text-muted-foreground line-through' : ''}`}>{step}</span><span className="mt-1 block text-xs text-muted-foreground">{index === 0 ? 'Agreement, receipt, bank statement' : index === 1 ? 'A clear written notice' : index === 2 ? 'Usually 7–15 days' : 'If your request is ignored'}</span></span><ChevronRight size={16} className="text-muted-foreground opacity-0 transition group-hover:opacity-100" /></button>)}</div><button onClick={onDraft} className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground"><FileText size={15} /> Generate written request</button></section></div><aside className="flex flex-col gap-5"><section className="rounded-2xl border border-border bg-card p-5"><div className="flex items-center gap-2"><BadgeCheck size={17} className="text-primary" /><h3 className="text-sm font-semibold">Possible rights</h3></div><div className="mt-4 flex flex-col gap-3"><RightItem title="Security deposit" text="May be returned after valid deductions." /><RightItem title="Written explanation" text="You can ask for a clear breakdown." /></div></section><section className="rounded-2xl border border-border bg-card p-5"><div className="flex items-center gap-2"><Landmark size={17} className="text-primary" /><h3 className="text-sm font-semibold">Recommended authority</h3></div><p className="mt-3 text-sm font-medium">District Consumer Commission</p><p className="mt-1 text-xs leading-5 text-muted-foreground">A possible escalation route if a written request does not resolve the issue.</p><button className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary">View official portal <ArrowRight size={13} /></button></section><section className="rounded-2xl border border-border bg-muted/50 p-5"><p className="text-xs font-semibold">Documents you may need</p><div className="mt-3 flex flex-wrap gap-2">{['Rental agreement', 'Deposit receipt', 'Bank statement', 'Messages'].map((doc) => <span key={doc} className="rounded-md border border-border bg-card px-2.5 py-1.5 text-[11px] text-muted-foreground">{doc}</span>)}</div></section></aside></div><p className="mt-8 text-center text-[11px] text-muted-foreground">Nyaya provides general information, not legal advice. Verify important details with an official source or qualified professional.</p></div>
}

function RightItem({ title, text }: { title: string; text: string }) { return <div className="rounded-xl bg-muted/60 p-3"><p className="text-xs font-semibold">{title}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{text}</p></div> }

function RtiView() { return <FeatureShell eyebrow="RTI Assistant" title="Ask the government. Clearly." description="Turn your question into a properly structured Right to Information application." icon={FileText}><div className="grid gap-7 lg:grid-cols-[1fr_310px]"><div className="rounded-2xl border border-border bg-card p-6"><p className="text-sm font-semibold">What information do you want?</p><textarea defaultValue="I want to know how much money was spent on road construction in my area during the last 3 years." className="mt-3 min-h-32 w-full rounded-xl border border-border bg-background p-3 text-sm leading-6 outline-none focus:ring-2 focus:ring-ring" /><div className="mt-5 grid gap-3 sm:grid-cols-2"><SmallField label="Location" value="Ward 14, Bengaluru" /><SmallField label="Time period" value="2023 – 2026" /><SmallField label="Department" value="Not sure yet" /><SmallField label="Your email" value="citizen@example.com" /></div><button className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-3 text-xs font-semibold text-primary-foreground">Generate RTI application <Sparkles size={14} /></button></div><div className="rounded-2xl border border-border bg-card p-5"><p className="flex items-center gap-2 text-sm font-semibold"><Landmark size={16} className="text-primary" /> Suggested department</p><p className="mt-4 text-sm font-medium">Public Works Department</p><p className="mt-2 text-xs leading-5 text-muted-foreground">This department typically holds records related to road construction spending and tenders.</p><span className="mt-4 inline-flex rounded-full bg-accent px-2.5 py-1 text-[11px] font-medium text-primary">Likely match</span></div></div></FeatureShell> }
function SmallField({ label, value }: { label: string; value: string }) { return <label className="flex flex-col gap-1.5 text-xs text-muted-foreground">{label}<span className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground">{value}</span></label> }
function SchemeView() { return <FeatureShell eyebrow="Scheme Eligibility" title="Find support you can access." description="Answer a few simple questions to discover government schemes that may fit your situation." icon={Landmark}><div className="max-w-2xl rounded-2xl border border-border bg-card p-6"><div className="grid gap-4 sm:grid-cols-2"><SmallField label="Your age" value="28" /><SmallField label="State" value="Karnataka" /><SmallField label="Occupation" value="Self-employed" /><SmallField label="Monthly income" value="₹20,000 – ₹30,000" /></div><button className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-3 text-xs font-semibold text-primary-foreground">Check eligibility <ArrowRight size={14} /></button></div><div className="mt-6 max-w-2xl rounded-2xl border border-primary/20 bg-accent/40 p-6"><span className="rounded-full bg-primary px-2.5 py-1 text-[11px] font-semibold text-primary-foreground">Possibly eligible</span><h3 className="mt-4 font-serif text-2xl font-semibold">PM SVANidhi Scheme</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">Based on your answers, you may qualify for working capital support. Confirm your street-vendor status and review the official criteria before applying.</p><div className="mt-5 flex flex-wrap gap-2 text-xs"><span className="rounded-md bg-card px-3 py-2">Aadhaar card</span><span className="rounded-md bg-card px-3 py-2">Address proof</span><span className="rounded-md bg-card px-3 py-2">Vending certificate</span></div></div></FeatureShell> }
function DocumentView() { return <FeatureShell eyebrow="Document Explainer" title="Make every notice understandable." description="Upload a government notice and get a plain-language explanation of what it means and what to do next." icon={Upload}><div className="max-w-2xl rounded-2xl border-2 border-dashed border-border bg-card p-12 text-center"><span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-accent text-primary"><Upload size={21} /></span><h3 className="mt-4 text-sm font-semibold">Upload PDF or image</h3><p className="mt-2 text-xs leading-5 text-muted-foreground">Drop a document here, or browse your files. Your document stays private.</p><button className="mt-5 rounded-lg border border-border px-4 py-2.5 text-xs font-semibold hover:bg-muted">Choose a file</button></div><div className="mt-6 max-w-2xl rounded-2xl border border-border bg-card p-6"><div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.12em] text-primary"><Sparkles size={14} /> Example explanation</div><div className="mt-5 grid gap-4 sm:grid-cols-2"><div><p className="text-xs font-semibold">What is this?</p><p className="mt-1 text-sm leading-6 text-muted-foreground">A notice asking you to respond to a property tax assessment.</p></div><div><p className="text-xs font-semibold">Important deadline</p><p className="mt-1 text-sm font-semibold text-primary">30 September 2026</p></div></div></div></FeatureShell> }
function ServicesView() { return <FeatureShell eyebrow="Civic Services" title="A clearer path through public services." description="Explore common tasks, understand the process, and find the right place to begin." icon={LayoutGrid}><div className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground"><Search size={16} /> Search services...</div><div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{['Tenant disputes', 'Security deposit', 'Refund issues', 'RTI applications', 'Government schemes', 'Unpaid salary', 'Public grievances', 'Certificates', 'Government notices'].map((item, index) => <button key={item} className="group rounded-2xl border border-border bg-card p-5 text-left hover:border-primary/40 hover:shadow-sm"><span className="flex items-center justify-between"><span className="flex size-9 items-center justify-center rounded-lg bg-accent text-primary"><BookOpen size={16} /></span><ArrowRight size={15} className="text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary" /></span><p className="mt-5 text-sm font-semibold">{item}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Understand the process and documents needed.</p></button>)}</div></FeatureShell> }
function CasesView({ sessionId }: { sessionId: string }) {
  const [cases, setCases] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!sessionId) return

    const loadCases = async () => {
      try {
        const response = await fetch(
          `/api/cases?session_id=${encodeURIComponent(sessionId)}`
        )

        const data = await response.json()

        if (response.ok) {
          setCases(data)
        } else {
          console.error(data.error)
        }
      } catch (error) {
        console.error('Failed to load cases:', error)
      } finally {
        setLoading(false)
      }
    }

    loadCases()
  }, [sessionId])

  return (
    <FeatureShell
      eyebrow="My Cases"
      title="Keep your next steps in sight."
      description="Your saved guidance, drafts, and open civic tasks in one place."
      icon={FolderOpen}
    >
      {loading ? (
        <div className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
          Loading your cases...
        </div>
      ) : cases.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-8 text-center">
          <FolderOpen
            className="mx-auto text-muted-foreground"
            size={28}
          />

          <h2 className="mt-4 font-serif text-xl font-semibold">
            No cases yet
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            Start by describing a civic or legal problem.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {cases.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-border bg-card p-5"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-9 items-center justify-center rounded-lg bg-accent text-primary">
                  <FolderOpen size={16} />
                </span>

                <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-semibold text-muted-foreground">
                  {item.status}
                </span>
              </div>

              <p className="mt-5 text-sm font-semibold">
                {item.title}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                {item.category}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                Updated {new Date(item.updated_at).toLocaleDateString()}
              </p>

              <button className="mt-5 flex items-center gap-1 text-xs font-semibold text-primary">
                Open case
                <ArrowRight size={13} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="mt-7 rounded-2xl border border-border bg-card p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-semibold">
            Saved drafts
          </h2>

          <MoreHorizontal
            size={18}
            className="text-muted-foreground"
          />
        </div>

        <div className="mt-5 border-t border-border pt-4 text-sm text-muted-foreground">
          Your generated drafts will appear here.
        </div>
      </div>
    </FeatureShell>
  )
}
function FeatureShell({ eyebrow, title, description, icon: Icon, children }: { eyebrow: string; title: string; description: string; icon: typeof FileText; children: React.ReactNode }) { return <div className="mx-auto max-w-[1240px] px-5 py-10 lg:px-8 lg:py-14"><div className="max-w-2xl"><div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.16em] text-primary"><Icon size={15} /> {eyebrow}</div><h1 className="mt-4 font-serif text-4xl font-semibold tracking-tight text-balance sm:text-5xl">{title}</h1><p className="mt-4 text-base leading-7 text-muted-foreground">{description}</p></div><div className="mt-10">{children}</div></div> }
function DraftModal({ onClose }: { onClose: () => void }) { return <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/30 p-4 backdrop-blur-sm"><div role="dialog" aria-modal="true" aria-labelledby="draft-title" className="max-h-[90vh] w-full max-w-2xl overflow-auto rounded-2xl border border-border bg-card shadow-2xl"><div className="flex items-center justify-between border-b border-border p-5"><div><p className="text-xs font-semibold uppercase tracking-[.12em] text-primary">AI-generated draft</p><h2 id="draft-title" className="mt-1 font-serif text-2xl font-semibold">Request for security deposit return</h2></div><button onClick={onClose} className="flex size-9 items-center justify-center rounded-lg hover:bg-muted" aria-label="Close draft"><X size={18} /></button></div><div className="p-6"><div className="rounded-xl border border-border bg-background p-5 text-sm leading-7"><p>To,<br />The Landlord<br /><br /><strong>Subject: Request for return of security deposit</strong><br /><br />Dear Sir/Madam,<br /><br />I am writing to request the return of my security deposit for the premises at the address mentioned in our rental agreement. I moved out on the agreed date and have returned the keys. Please share a written breakdown of any lawful deductions and arrange the balance return within 7 days of receiving this request.<br /><br />I would appreciate your confirmation in writing.<br /><br />Sincerely,<br />[Your name]</p></div><div className="mt-5 flex flex-wrap gap-2"><button className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground"><Clipboard size={14} /> Copy application</button><button className="rounded-lg border border-border px-4 py-2.5 text-xs font-semibold hover:bg-muted">Edit draft</button><button onClick={onClose} className="rounded-lg border border-border px-4 py-2.5 text-xs font-semibold hover:bg-muted">Done</button></div><p className="mt-5 text-[11px] leading-5 text-muted-foreground">Review and personalize this draft before sending. This is general guidance, not legal advice.</p></div></div></div> }

export default NyayaApp
