import React, { useRef, useState } from 'react';
import { Mail, MessageSquare, Phone, Send, Search } from 'lucide-react';
import { messages } from '../data/mockData';
import type { Message } from '../data/mockData';
import { Card } from '../components/ui/Card';
import { demoToast } from '../components/ui/toast';

const channelConfig = {
  email:           { icon: <Mail size={13}/>,        color:'#1D6FA4', label:'Email' },
  sms:             { icon: <MessageSquare size={13}/>, color:'#2D8653', label:'SMS' },
  whatsapp:        { icon: <MessageSquare size={13}/>, color:'#25D366', label:'WhatsApp' },
  'amazon-connect':{ icon: <Phone size={13}/>,        color:'#B45309', label:'Amazon Connect' },
};

export const CustomerInbox: React.FC = () => {
  const [selected, setSelected] = useState<Message | null>(messages[0]);
  const [search, setSearch] = useState('');
  const [channel, setChannel] = useState('all');
  const [reply, setReply] = useState('');
  const [mobileDetail, setMobileDetail] = useState(false);
  const inboxRef = useRef<HTMLDivElement>(null);

  const showMobileDetail = (show: boolean) => {
    setMobileDetail(show);
    if (window.matchMedia('(max-width: 768px)').matches) inboxRef.current?.closest('main')?.scrollTo({ top: 0 });
  };

  const filtered = messages.filter(m => {
    const matchSearch = m.from.toLowerCase().includes(search.toLowerCase()) || m.subject.toLowerCase().includes(search.toLowerCase());
    const matchChannel = channel === 'all' || m.channel === channel;
    return matchSearch && matchChannel;
  });

  const unreadCount = messages.filter(m => !m.read).length;

  return (
    <div ref={inboxRef} className={`responsive-split inbox ${mobileDetail ? 'inbox-show-detail' : ''}`} style={{ display:'flex', gap:16, height:'calc(100vh - 160px)', minHeight:500 }}>
      {/* Left panel */}
      <div className="split-side" style={{ width:320, flexShrink:0, display:'flex', flexDirection:'column', gap:10, maxHeight:'100%' }}>
        <div style={{ display:'flex', gap:8, alignItems:'center' }}>
          <div style={{ position:'relative', flex:1 }}>
            <Search size={13} style={{ position:'absolute', left:9, top:'50%', transform:'translateY(-50%)', color:'#BBBBBB' }}/>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search messages…"
              style={{ width:'100%', background:'#fff', border:'1px solid #D6D3CD', borderRadius:7, padding:'7px 10px 7px 28px', color:'#1A1A1A', fontSize:12 }}/>
          </div>
          <span style={{ fontSize:11, background:'#FDF1EF', color:'#C0392B', padding:'3px 8px', borderRadius:20, fontWeight:700, border:'1px solid #F5C6BE', whiteSpace:'nowrap' }}>
            {unreadCount} unread
          </span>
        </div>

        {/* Channel tabs */}
        <div style={{ display:'flex', gap:2, background:'#F7F6F4', borderRadius:8, padding:3, border:'1px solid #E8E6E2' }}>
          {['all','email','sms','whatsapp','amazon-connect'].map(ch => (
            <button key={ch} onClick={() => setChannel(ch)} style={{
              flex:1, padding:'5px 3px', borderRadius:6, border:'none',
              background: channel===ch ? '#fff' : 'transparent',
              color: channel===ch ? '#C0392B' : '#888',
              fontSize:10, fontWeight:600, cursor:'pointer', whiteSpace:'nowrap',
              boxShadow: channel===ch ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
            }}>
              {ch==='all' ? 'All' : ch==='amazon-connect' ? 'AC' : ch.slice(0,3).toUpperCase()}
            </button>
          ))}
        </div>

        {/* Message list */}
        <div style={{ flex:1, overflowY:'auto', display:'flex', flexDirection:'column', gap:2 }}>
          {filtered.map(msg => {
            const ch = channelConfig[msg.channel];
            const isSel = selected?.id === msg.id;
            return (
              <button type="button" key={msg.id} onClick={() => { setSelected(msg); showMobileDetail(true); }} style={{
                width:'100%', textAlign:'left',
                padding:'10px 12px', borderRadius:8, cursor:'pointer',
                background: isSel ? '#FDF1EF' : '#fff',
                border: `1px solid ${isSel ? '#F5C6BE' : '#E8E6E2'}`,
                transition:'all 0.12s ease',
              }}
                onMouseEnter={e => { if(!isSel) (e.currentTarget as HTMLButtonElement).style.background='#FAFAF9'; }}
                onMouseLeave={e => { if(!isSel) (e.currentTarget as HTMLButtonElement).style.background='#fff'; }}
              >
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:3 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:5 }}>
                    {!msg.read && <div style={{ width:6, height:6, borderRadius:'50%', background:'#C0392B', flexShrink:0 }}/>}
                    <span style={{ fontSize:13, fontWeight: msg.read ? 500 : 700, color:'#1A1A1A', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:150 }}>{msg.from}</span>
                  </div>
                  <span style={{ fontSize:10, color:'#AAAAAA' }}>{msg.time}</span>
                </div>
                <div style={{ fontSize:12, fontWeight: msg.read ? 400 : 600, color: msg.read ? '#888' : '#1A1A1A', marginBottom:3, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{msg.subject}</div>
                <span style={{ color:ch.color, display:'inline-flex', alignItems:'center', gap:3, fontSize:10, background:`${ch.color}12`, padding:'1px 7px', borderRadius:10, border:`1px solid ${ch.color}25` }}>
                  {ch.icon} {ch.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right panel */}
      <div className="split-main" style={{ flex:1, display:'flex', flexDirection:'column', gap:12, minWidth:0 }}>
        <button type="button" className="inbox-back" onClick={() => showMobileDetail(false)}>← Back to messages</button>
        {selected ? (
          <>
            <Card style={{ flex:1, display:'flex', flexDirection:'column' }}>
              <div style={{ borderBottom:'1px solid #E8E6E2', paddingBottom:14, marginBottom:16 }}>
                <div className="inbox-detail-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:8 }}>
                  <div>
                    <h3 style={{ fontSize:16, fontWeight:700, color:'#1A1A1A', marginBottom:3 }}>{selected.subject}</h3>
                    <div style={{ fontSize:12, color:'#888' }}>
                      From: <span style={{ color:'#555', fontWeight:600 }}>{selected.from}</span> · {selected.time}
                    </div>
                  </div>
                  <span style={{ color:channelConfig[selected.channel].color, display:'flex', alignItems:'center', gap:4, fontSize:12, background:`${channelConfig[selected.channel].color}12`, padding:'4px 10px', borderRadius:20, border:`1px solid ${channelConfig[selected.channel].color}25`, fontWeight:600 }}>
                    {channelConfig[selected.channel].icon} {channelConfig[selected.channel].label}
                  </span>
                </div>
              </div>
              <div style={{ flex:1, fontSize:14, color:'#555', lineHeight:1.7, padding:'0 2px' }}>
                <p style={{ color:'#1A1A1A', marginBottom:10 }}>Hi there,</p>
                <p style={{ marginBottom:10 }}>{selected.preview} I recently came across your listing and I'm very interested. Could you provide more details regarding pricing, financing, and availability for a test drive?</p>
                <p style={{ marginBottom:10 }}>I'm particularly interested in discussing trade-in possibilities for my current vehicle. Your dealership comes highly recommended.</p>
                <p>Looking forward to hearing from you.</p>
                <p style={{ marginTop:10 }}>Best regards,<br/><strong style={{ color:'#1A1A1A' }}>{selected.from}</strong></p>
              </div>
            </Card>

            {/* Quick replies */}
            <div style={{ display:'flex', gap:7, flexWrap:'wrap' }}>
              {["Thanks for reaching out! I'd love to help.", "Let's schedule a test drive!", "I'll send you our current inventory.", "I can offer you a great deal today."].map(text => (
                <button key={text} onClick={() => setReply(text)} style={{
                  background:'#fff', border:'1px solid #D6D3CD', color:'#555', borderRadius:20,
                  padding:'5px 12px', fontSize:12, cursor:'pointer', fontWeight:500,
                  transition:'all 0.12s',
                }}
                  onMouseEnter={e => { (e.currentTarget.style.background='#FDF1EF'); (e.currentTarget.style.borderColor='#F5C6BE'); (e.currentTarget.style.color='#C0392B'); }}
                  onMouseLeave={e => { (e.currentTarget.style.background='#fff'); (e.currentTarget.style.borderColor='#D6D3CD'); (e.currentTarget.style.color='#555'); }}
                >
                  {text.length > 32 ? text.slice(0,32)+'…' : text}
                </button>
              ))}
            </div>

            {/* Reply box */}
            <Card>
              <div className="inbox-reply" style={{ display:'flex', gap:10, alignItems:'flex-end' }}>
                <textarea value={reply} onChange={e => setReply(e.target.value)} placeholder="Type your reply…" rows={3}
                  style={{ flex:1, minWidth:0, width:'100%', background:'#FAFAF9', border:'1px solid #D6D3CD', borderRadius:8, padding:'9px 12px', color:'#1A1A1A', fontSize:13, resize:'none' }}/>
                <div style={{ display:'flex', flexDirection:'column', gap:7 }}>
                  <button onClick={() => { if (reply.trim()) demoToast('Reply sent'); setReply(''); }} style={{ background:'#C0392B', border:'none', borderRadius:8, padding:'9px 18px', color:'#fff', fontWeight:600, fontSize:13, cursor:'pointer', display:'flex', alignItems:'center', gap:5 }}>
                    <Send size={13}/> Send
                  </button>
                  <select style={{ background:'#fff', border:'1px solid #D6D3CD', borderRadius:7, padding:'7px 8px', color:'#555', fontSize:12 }}>
                    <option>via {channelConfig[selected.channel].label}</option>
                    {Object.entries(channelConfig).map(([k,v]) => k !== selected.channel && <option key={k}>via {v.label}</option>)}
                  </select>
                </div>
              </div>
            </Card>
          </>
        ) : (
          <Card style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center' }}>
            <div style={{ textAlign:'center', color:'#BBBBBB' }}>
              <Mail size={40} style={{ marginBottom:10, opacity:0.4 }}/>
              <p style={{ fontSize:14 }}>Select a message to view</p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};
