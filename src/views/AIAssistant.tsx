import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { ArrowUp, CarFront, Hourglass, MessageSquareText, RotateCcw, Sparkles, Target, TrendingUp, Trophy } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { currentUser } from '../components/navigation';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { DetailList } from '../components/ui/Details';
import { Page } from '../components/ui/Page';
import { answer, greeting } from '../data/assistant';
import { appointments, kpiData, leads, salespeople, vehicles } from '../data/mockData';
import { cn } from '../lib/cn';
import { compactMoney } from '../lib/format';

interface ChatMessage { id: string; role: 'user' | 'assistant'; content: string; time: Date }

const suggestions: { icon: LucideIcon; text: string }[] = [
  { icon: Target, text: 'Summarize my hottest leads right now' },
  { icon: Trophy, text: 'Who are my top-performing salespeople this month?' },
  { icon: Hourglass, text: 'Which vehicles have been on lot the longest?' },
  { icon: CarFront, text: 'What inventory is most likely to sell this week?' },
  { icon: TrendingUp, text: "What's my conversion rate this month?" },
  { icon: MessageSquareText, text: "Draft a follow-up SMS for a lead who hasn't responded" },
];

/** Renders **bold** segments as <strong> using React nodes, so no text is ever treated as HTML. */
function renderInline(line: string): ReactNode[] {
  return line.split(/\*\*(.*?)\*\*/g).map((part, i) => (i % 2 === 1 ? <strong key={i} className="font-semibold text-ink">{part}</strong> : part));
}

function Reply({ content }: { content: string }) {
  return content.split('\n').map((line, i) => line
    ? <p key={i} className={cn(/^(•|\d+\.)/.test(line) && 'pl-3')}>{renderInline(line)}</p>
    : <div key={i} className="h-2" />);
}

function AssistantMark() {
  return <span aria-hidden className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent-ink"><Sparkles className="size-4" /></span>;
}

let nextId = 1;
const message = (role: ChatMessage['role'], content: string): ChatMessage => ({ id: `m${nextId++}`, role, content, time: new Date() });

export function AIAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [message('assistant', greeting)]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' }); }, [messages, loading]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const send = (text: string) => {
    const question = text.trim();
    if (!question || loading) return;
    setInput('');
    setMessages(m => [...m, message('user', question)]);
    setLoading(true);
    timer.current = setTimeout(() => {
      setMessages(m => [...m, message('assistant', answer(question))]);
      setLoading(false);
    }, 1100);
  };

  const clear = () => { clearTimeout(timer.current); setLoading(false); setMessages(m => m.slice(0, 1)); };

  return (
    <Page title="Assistant" description="Ask about your leads, stock and team. Demo answers come from the dashboard data." fill
      actions={<Button icon={RotateCcw} disabled={messages.length === 1} onClick={clear}>New chat</Button>}>
      <div className="grid gap-4 md:h-[calc(100dvh-180px)] md:min-h-120 lg:grid-cols-[1fr_300px]">
        <Card flush className="flex min-h-0 flex-col max-md:h-[calc(100dvh-310px)] max-md:min-h-96">
          <div ref={listRef} aria-live="polite" className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5 max-md:p-4">
            {messages.map(m => (
              <motion.div key={m.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className={cn('flex items-start gap-3', m.role === 'user' && 'flex-row-reverse')}>
                {m.role === 'user' ? <Avatar name={currentUser.name} /> : <AssistantMark />}
                <div className={cn('max-w-[min(75%,60ch)] max-md:max-w-[85%]', m.role === 'user' ? 'rounded-2xl rounded-tr-md bg-ink px-4 py-2.5 whitespace-pre-wrap text-white' : 'pt-1 text-base text-ink-2')}>
                  {m.role === 'user' ? m.content : <Reply content={m.content} />}
                  <div className={cn('mt-1 text-2xs', m.role === 'user' ? 'text-right text-white/65' : 'text-ink-3')}>{m.time.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</div>
                </div>
              </motion.div>
            ))}
            {loading && (
              <div className="flex items-center gap-3" role="status" aria-label="The assistant is writing">
                <AssistantMark />
                <span className="flex gap-1">{[0, 1, 2].map(i => <span key={i} className="size-1.5 animate-typing rounded-full bg-accent" style={{ animationDelay: `${i * 150}ms` }} />)}</span>
              </div>
            )}
          </div>

          <div className="slide-x flex gap-2 px-4 pb-2 lg:hidden">
            {suggestions.map(s => <button key={s.text} type="button" disabled={loading} onClick={() => send(s.text)} className="h-10 shrink-0 rounded-full bg-white px-3 text-xs text-ink-2 ring-1 ring-line-strong ring-inset hover:bg-panel disabled:opacity-50">{s.text}</button>)}
          </div>
          <form onSubmit={e => { e.preventDefault(); send(input); }} className="m-3 mt-1 flex items-end gap-2 rounded-xl p-1.5 ring-1 ring-line-strong transition-shadow ring-inset focus-within:ring-2 focus-within:ring-accent">
            <textarea value={input} onChange={e => setInput(e.target.value)} maxLength={500} rows={1} aria-label="Message the assistant" placeholder="Ask about leads, inventory or performance…"
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input); } }}
              className="field-sizing-content max-h-32 min-h-9 flex-1 resize-none bg-transparent px-2.5 py-2 text-sm outline-none placeholder:text-ink-3" />
            <button type="submit" aria-label="Send" disabled={!input.trim() || loading} className="flex size-9 shrink-0 max-md:size-11 items-center justify-center rounded-control bg-accent text-white transition-[opacity,transform] active:scale-95 disabled:opacity-30">
              <ArrowUp className="size-4" />
            </button>
          </form>
        </Card>

        <div className="space-y-4 overflow-y-auto max-lg:hidden">
          <Card className="p-4!">
            <CardHeader title="Try asking" />
            <ul className="-mx-2">
              {suggestions.map(s => (
                <li key={s.text}>
                  <button type="button" disabled={loading} onClick={() => send(s.text)} className="flex w-full items-start gap-2.5 rounded-control p-2 text-left text-ink-2 transition-colors hover:bg-panel hover:text-ink disabled:opacity-50">
                    <s.icon className="mt-0.5 size-4 shrink-0 text-ink-3" />{s.text}
                  </button>
                </li>
              ))}
            </ul>
          </Card>
          <Card className="p-4!">
            <CardHeader title="What it can see" />
            <DetailList items={[
              { label: 'Vehicles', value: vehicles.length },
              { label: 'Leads', value: leads.length },
              { label: 'Salespeople', value: salespeople.length },
              { label: 'Appointments', value: appointments.length },
              { label: 'Revenue this month', value: compactMoney(kpiData.totalRevenueMTD) },
            ]} />
          </Card>
        </div>
      </div>
    </Page>
  );
}
