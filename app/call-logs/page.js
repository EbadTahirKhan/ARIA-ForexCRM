'use client'
import { useState } from 'react'
import { Shell } from '@/components/layout/Shell'
import { Card, CardHead, Sentiment, Avatar, Badge } from '@/components/ui'
import { leads, callLogs } from '@/lib/data'
import { Search, ChevronDown, ChevronUp, MessageSquare } from 'lucide-react'
import Link from 'next/link'

const leadMap = Object.fromEntries(leads.map(l => [l.id, l]))
const allLogs = Object.entries(callLogs)
  .flatMap(([lid, logs]) => logs.map(l => ({ ...l, lead: leadMap[lid] })))
  .sort((a, b) => new Date(b.date) - new Date(a.date))

export default function CallLogsPage() {
  const [q, setQ]             = useState('')
  const [sentiment, setSent]  = useState('all')
  const [openLog, setOpenLog] = useState(null)

  const filtered = allLogs.filter(l => {
    const ms = sentiment === 'all' || l.sentiment === sentiment
    const mq = !q || l.lead?.name?.toLowerCase().includes(q.toLowerCase()) || l.summary.toLowerCase().includes(q.toLowerCase())
    return ms && mq
  })

  const counts = {
    positive: allLogs.filter(l=>l.sentiment==='positive').length,
    neutral:  allLogs.filter(l=>l.sentiment==='neutral').length,
    negative: allLogs.filter(l=>l.sentiment==='negative').length,
  }

  return (
    <Shell title="Call Logs">
      {/* Stats row */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:18 }}>
        {[['Total Calls',allLogs.length,'var(--text)'],['Positive',counts.positive,'#1D9E75'],['Neutral',counts.neutral,'#888780'],['Negative',counts.negative,'#D85A30']].map(([label,val,color])=>(
          <div key={label} style={{ background:'var(--bg)', border:'0.5px solid var(--border)', borderRadius:10, padding:'12px 16px' }}>
            <div style={{ fontSize:10.5, fontWeight:600, color:'var(--text3)', textTransform:'uppercase', letterSpacing:.6, marginBottom:5 }}>{label}</div>
            <div style={{ fontSize:24, fontWeight:600, fontFamily:'DM Mono,monospace', color, letterSpacing:-1 }}>{val}</div>
          </div>
        ))}
      </div>

      <Card>
        <CardHead title="All Calls by ARIA Bot">
          {/* Sentiment filter */}
          <div style={{ display:'flex', gap:2 }}>
            {['all','positive','neutral','negative'].map(s=>(
              <button key={s} onClick={()=>setSent(s)} style={{
                padding:'5px 11px', borderRadius:6, fontSize:12, cursor:'pointer', border:'none',
                fontFamily:'DM Sans,sans-serif', fontWeight: sentiment===s?600:400,
                color: sentiment===s?'#0F6E56':'var(--text2)',
                background: sentiment===s?'var(--green-bg)':'transparent',
                textTransform:'capitalize',
              }}>{s}</button>
            ))}
          </div>
          {/* Search */}
          <div style={{ position:'relative' }}>
            <Search size={12} style={{ position:'absolute', left:8, top:'50%', transform:'translateY(-50%)', color:'var(--text3)', pointerEvents:'none' }}/>
            <input
              style={{ border:'0.5px solid var(--border)', borderRadius:7, padding:'6px 10px 6px 27px', fontSize:12.5, background:'var(--bg2)', color:'var(--text)', fontFamily:'DM Sans,sans-serif', outline:'none', width:190 }}
              placeholder="Search logs…"
              value={q}
              onChange={e=>setQ(e.target.value)}
            />
          </div>
        </CardHead>

        <div style={{ padding:14, display:'flex', flexDirection:'column', gap:9 }}>
          {filtered.length === 0
            ? <p style={{ textAlign:'center', padding:'36px 0', color:'var(--text3)', fontSize:13 }}>No logs match your filters.</p>
            : filtered.map(log => {
              const open = openLog === log.id
              return (
                <div key={log.id} style={{ border:'0.5px solid var(--border)', borderRadius:10, overflow:'hidden' }}>
                  {/* Row */}
                  <div style={{ display:'flex', alignItems:'center', gap:12, padding:'11px 14px', background: open?'var(--bg2)':'var(--bg)' }}>
                    <Link href={`/leads/${log.lead?.id}`} style={{ textDecoration:'none', flexShrink:0 }}>
                      <Avatar name={log.lead?.name||'?'} size={34}/>
                    </Link>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:9, flexWrap:'wrap', marginBottom:3 }}>
                        <Link href={`/leads/${log.lead?.id}`} style={{ fontSize:13.5, fontWeight:500, color:'var(--text)', textDecoration:'none' }}>{log.lead?.name}</Link>
                        <Badge status={log.lead?.status}/>
                        <Sentiment value={log.sentiment} label/>
                      </div>
                      <div style={{ fontSize:12.5, color:'var(--text2)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                        {log.summary.slice(0,88)}…
                      </div>
                    </div>
                    <div style={{ textAlign:'right', flexShrink:0, marginRight:8 }}>
                      <div style={{ fontSize:12, fontWeight:500, color:'var(--text)' }}>{log.date}</div>
                      <div style={{ fontSize:11, color:'var(--text3)', fontFamily:'DM Mono,monospace' }}>{log.duration}</div>
                    </div>
                    <button
                      onClick={()=>setOpenLog(open?null:log.id)}
                      style={{ width:28, height:28, borderRadius:6, border:'0.5px solid var(--border)', background:'var(--bg2)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:'var(--text3)', flexShrink:0 }}
                    >
                      {open?<ChevronUp size={13}/>:<ChevronDown size={13}/>}
                    </button>
                  </div>

                  {/* Expanded */}
                  {open && (
                    <div style={{ padding:'14px', borderTop:'0.5px solid var(--border)' }}>
                      {/* Summary */}
                      <div style={{ marginBottom:14 }}>
                        <div style={{ fontSize:10.5, fontWeight:600, color:'var(--text3)', textTransform:'uppercase', letterSpacing:.6, marginBottom:7 }}>AI Summary</div>
                        <div style={{ background:'var(--bg2)', borderRadius:8, padding:'11px 13px', fontSize:13, color:'var(--text)', lineHeight:1.65 }}>
                          {log.summary}
                        </div>
                      </div>

                      {/* Transcript */}
                      <div>
                        <div style={{ fontSize:10.5, fontWeight:600, color:'var(--text3)', textTransform:'uppercase', letterSpacing:.6, marginBottom:12, display:'flex', alignItems:'center', gap:5 }}>
                          <MessageSquare size={11}/> Full Conversation
                        </div>
                        <div style={{ display:'flex', flexDirection:'column', gap:9 }}>
                          {log.transcript.map((line, idx) => {
                            const isBot = line.by === 'bot'
                            return (
                              <div key={idx} style={{ display:'flex', flexDirection:isBot?'row':'row-reverse', gap:9, alignItems:'flex-end' }}>
                                <div style={{ width:24, height:24, borderRadius:'50%', flexShrink:0, background:isBot?'#1D9E75':'var(--blue-bg)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:9, fontWeight:700, color:isBot?'#fff':'var(--blue-tx)' }}>
                                  {isBot?'AI':log.lead?.name?.split(' ').map(n=>n[0]).join('')||'?'}
                                </div>
                                <div style={{ maxWidth:'78%' }}>
                                  <div style={{ fontSize:9.5, color:'var(--text3)', marginBottom:3, textAlign:isBot?'left':'right' }}>
                                    {isBot?'ARIA Bot':log.lead?.name}
                                  </div>
                                  <div style={{
                                    background:isBot?'var(--green-bg)':'var(--bg2)',
                                    color:isBot?'var(--green-tx)':'var(--text)',
                                    borderRadius:isBot?'4px 12px 12px 12px':'12px 4px 12px 12px',
                                    padding:'8px 12px', fontSize:13, lineHeight:1.55,
                                    border:'0.5px solid var(--border)',
                                  }}>
                                    {line.text}
                                  </div>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })
          }
        </div>
      </Card>
    </Shell>
  )
}
