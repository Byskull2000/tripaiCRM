import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, MailOpen, Send } from 'lucide-react';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Button, IconButton } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/Details';
import { FilterSelect, SearchInput } from '../components/ui/Field';
import { Page, SummaryLink } from '../components/ui/Page';
import { Segmented } from '../components/ui/Segmented';
import { demoToast } from '../components/ui/toast';
import { openMessage, sendReply, useInbox } from '../data/inbox';
import { messages } from '../data/mockData';
import type { Message } from '../data/mockData';
import { cn } from '../lib/cn';
import { counted } from '../lib/format';
import { useBackToClose, useUrlState } from '../lib/history';
import { channelIcon } from '../lib/icons';
import { channelLabel } from '../lib/status';
import { useMediaQuery } from '../lib/useMediaQuery';

type Channel = Message['channel'];
const channels = Object.keys(channelLabel) as Channel[];

const quickReplies = [
  "Thanks for reaching out! I'd love to help.",
  "Let's schedule a test drive!",
  "I'll send you our current inventory.",
  'I can offer you a great deal today.',
];

export function CustomerInbox() {
  const [selected, setSelected] = useState<Message>(messages[0]);
  const [search, setSearch] = useUrlState<string>('q', '');
  const [channel, setChannel] = useUrlState<Channel | 'all'>('via', 'all', ['all', ...channels]);
  const [show, setShow] = useUrlState<'all' | 'waiting'>('show', 'all', ['all', 'waiting']);
  const [reply, setReply] = useState('');
  const [replyChannel, setReplyChannel] = useState<Channel>(messages[0].channel);
  /** Phones show either the list or the open message. */
  const [reading, setReading] = useState(false);
  const phone = useMediaQuery('(max-width: 767px)');
  useBackToClose(phone && reading, () => setReading(false));

  const { isRead, waiting, replies } = useInbox();
  const waitingIds = new Set(waiting.map(m => m.id));
  const sent = replies[selected.id] ?? [];

  // A message counts as read once it is on screen: on a phone, only after it is opened.
  const onScreen = !phone || reading;
  useEffect(() => { if (onScreen) openMessage(selected.id); }, [onScreen, selected.id]);

  const thread = useRef<HTMLDivElement>(null);
  useEffect(() => { const box = thread.current; if (box) box.scrollTop = box.scrollHeight; }, [sent.length]);

  const q = search.trim().toLowerCase();
  const filtered = messages.filter(m =>
    `${m.from} ${m.subject}`.toLowerCase().includes(q) && (channel === 'all' || m.channel === channel) && (show === 'all' || waitingIds.has(m.id)));

  const open = (m: Message) => { setSelected(m); setReplyChannel(m.channel); setReply(''); setReading(true); };
  const send = () => {
    sendReply(selected.id, { text: reply.trim(), channel: replyChannel });
    demoToast(`Reply by ${channelLabel[replyChannel]}`);
    setReply('');
  };

  const ChannelIcon = channelIcon[selected.channel];

  return (
    <Page title="Inbox" fill
      description={waiting.length
        ? <><SummaryLink to={{ view: 'inbox', query: { show: 'waiting' } }}>{counted(waiting.length, 'customer is', 'customers are')} waiting</SummaryLink> for a first reply.</>
        : 'Every customer has an answer.'}>
      <Card flush className="flex min-h-0 flex-1 overflow-hidden md:h-[calc(100dvh-180px)] md:min-h-120 md:flex-none">
        <div className={cn('flex w-80 shrink-0 flex-col border-r border-line max-md:w-full max-md:border-0 lg:w-90', reading && 'max-md:hidden')}>
          <div className="space-y-2 border-b border-line p-3">
            <SearchInput value={search} onChange={setSearch} placeholder="Search messages" />
            <div className="flex items-center gap-2">
              <Segmented label="Show" value={show} onChange={setShow} className="flex-1" options={[{ value: 'all', label: 'All' }, { value: 'waiting', label: 'Waiting', count: waiting.length }]} />
              <FilterSelect label="Via" value={channel} onChange={setChannel} options={[{ value: 'all', label: 'All' }, ...channels.map(c => ({ value: c, label: channelLabel[c] }))]} />
            </div>
          </div>
          <ul className="min-h-0 flex-1 overflow-y-auto p-1.5">
            {filtered.map(m => {
              const Icon = channelIcon[m.channel];
              const active = m.id === selected.id;
              const read = isRead(m);
              return (
                <li key={m.id}>
                  <button type="button" onClick={() => open(m)} aria-current={active || undefined}
                    className={cn('flex w-full gap-3 rounded-control p-2.5 text-left transition-colors focus-visible:-outline-offset-2', active ? 'md:bg-panel' : 'hover:bg-panel/70')}>
                    <Avatar name={m.from} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className={cn('flex-1 truncate', read ? 'text-ink-2' : 'font-semibold')}>{m.from}</span>
                        <span className="text-2xs text-ink-3">{m.time}</span>
                      </span>
                      <span className="flex items-center gap-2">
                        <span className={cn('flex-1 truncate text-xs', read ? 'text-ink-3' : 'font-medium')}>{m.subject}</span>
                        {read ? <Icon aria-label={channelLabel[m.channel]} className="size-3 text-ink-3" /> : <span aria-label="Unread" role="img" className="size-2 rounded-full bg-accent" />}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
            {!filtered.length && <li className="p-2">{show === 'waiting' && !waiting.length
              ? <EmptyState icon={MailOpen} title="Nobody is waiting" hint="Every customer has an answer." />
              : <EmptyState icon={MailOpen} title="No messages" hint="Nothing matches these filters." />}</li>}
          </ul>
        </div>

        <article className={cn('flex min-w-0 flex-1 flex-col', !reading && 'max-md:hidden')}>
          <header className="flex items-center gap-3 border-b border-line p-4">
            <IconButton icon={ArrowLeft} label="Back" onClick={() => setReading(false)} className="-ml-2 md:hidden" />
            <Avatar name={selected.from} size="lg" className="max-md:hidden" />
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-medium">{selected.subject}</h2>
              <p className="truncate text-xs text-ink-3">{selected.from} · {selected.time}</p>
            </div>
            <Badge icon={ChannelIcon}>{channelLabel[selected.channel]}</Badge>
          </header>

          <div key={selected.id} ref={thread} className="min-h-0 flex-1 animate-rise space-y-3 overflow-y-auto p-6 text-base text-ink-2 max-md:p-4">
            <p className="max-w-[65ch]">{selected.preview}</p>
            <p>Best regards,<br /><span className="font-medium text-ink">{selected.from}</span></p>
            {sent.map((r, i) => (
              <div key={i} className="ml-auto w-fit max-w-[min(65ch,85%)] rounded-xl bg-panel px-3.5 py-2.5 text-ink">
                <p className="break-words whitespace-pre-wrap">{r.text}</p>
                <p className="mt-1 text-2xs text-ink-3">You · {channelLabel[r.channel]}</p>
              </div>
            ))}
          </div>

          <footer className="border-t border-line p-4">
            <div className="slide-x mb-2.5 flex gap-1.5 xl:flex-wrap">
              {quickReplies.map(text => (
                <button key={text} type="button" onClick={() => setReply(text)} className="h-7 shrink-0 rounded-full bg-white px-3 text-xs text-ink-2 ring-1 ring-line-strong transition-colors ring-inset hover:bg-panel hover:text-ink max-md:h-10">{text}</button>
              ))}
            </div>
            <div className="rounded-xl ring-1 ring-line-strong transition-shadow ring-inset focus-within:ring-2 focus-within:ring-accent">
              <textarea value={reply} onChange={e => setReply(e.target.value)} rows={2} aria-label="Reply" placeholder={`Reply to ${selected.from.split(' ')[0]}…`}
                className="block w-full resize-none bg-transparent px-3.5 pt-3 text-sm outline-none placeholder:text-ink-3" />
              <div className="flex items-center justify-between gap-2 p-2">
                <FilterSelect label="Via" value={replyChannel} onChange={setReplyChannel} options={channels.map(c => ({ value: c, label: channelLabel[c] }))} />
                <Button variant="primary" icon={Send} disabled={!reply.trim()} onClick={send}>Send</Button>
              </div>
            </div>
          </footer>
        </article>
      </Card>
    </Page>
  );
}
