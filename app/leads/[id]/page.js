'use client'
import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Shell } from '@/components/layout/Shell'
import { Card, CardHead, Badge, Sentiment, ScoreBar, Btn, Avatar } from '@/components/ui'
import { useLeads } from '@/lib/LeadsContext'
import { callLogs } from '@/lib/data'
import { callsApi } from '@/lib/api'
import { ArrowLeft, Phone, ChevronDown, ChevronUp, MessageSquare } from 'lucide-react'

export default function LeadDetail() {
  const { id }    = useParams()
  const router    = useRouter()
  const { leads, hydrated } = useLeads()

  const lead = leads.find(l => l.id === id)
  const logs = callLogs[id] || []

  const [openLog, setOpenLog]   = useState(null)
  const [calling, setCalling]   = useState(false)
  const [callMsg, setCallMsg]   = useState('')

  const handleCall = async () => {
    setCalling(true); setCallMsg('')
    try {
      const res = await callsApi.initiate(lead)
      setCallMsg(res.message)
    } catch (e) { setCallMsg(e.message) }
    finally { setCalling(false) }
  }

  if (!hydrated) return (
    <Shell title="Loading…">
      <p style={{ color:'var(--text3)', textAlign:'center', paddingTop:60 }}>Loading…</p>
    </Shell>
  )
  if (!lead) return (
    <Shell title="Not Found">
      <p style={{ color:'var(--text3)', textAlign:'center', paddingTop:60 }}>Lead not found.</p>
    </Shell>
  )

  const row = (label, value) => (
    <div style={{ display:'flex', justifyContent:'space-between', padding:'8px 16px', borderBottom:'0.5px solid var(--border)', fontSize:13 }}>
      <span style={{ color:'var(--text2)' }}>{label}</span>
      <span style={{ color:'var(--text)', fontWeight:500, textAlign:'right', maxWidth:'58%' }}>{value || '—'}</span>
    </div>
  )

  return (
    <Shell title={lead.name}>
      <div style={{ marginBottom:14 }}>
        <Btn variant="ghost" size="sm" onClick={()=>router.push('/leads')}>
          <ArrowLeft size={13}/> Back to Leads
        </Btn>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'280px 1fr', gap:16, alignItems:'start' }}>

        {/* Left — profile */}
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          <Card>
            <div style={{ padding:'20px 16px', textAlign:'center', borderBottom:'0.5px solid var(--border)' }}>
              <Avatar name={lead.name} size={52}/>
              <div style={{ marginTop:10, fontSize:16, fontWeight:600, color:'var(--text)' }}>{lead.name}</div>
              <div style={{ marginTop:6 }}><Badge status={lead.status}/></div>
              <div style={{ marginTop:12 }}><ScoreBar score={lead.score}/></div>
            </div>
            {row('Phone',      lead.fullPhone)}
            {row('Country',    lead.country || '—')}
            {row('Interest',   lead.interest)}
            {row('Capital',    lead.capital)}
            {row('Added',      lead.addedAt)}
            {row('Last Call',  lead.lastCallAt ? new Date(lead.lastCallAt).toLocaleString() : null)}
            {row('Total Calls',lead.totalCalls)}
            {lead.notes && row('Notes', lead.notes)}

            <div style={{ padding:'12px 14px' }}>
              <Btn
                onClick={handleCall}
                disabled={calling || lead.status === 'not-interested'}
                style={{ width:'100%', justifyContent:'center' }}
              >
                <Phone size={13}/> {calling ? 'ARIA Bot dialing…' : 'Call with ARIA Bot'}
              </Btn>
              {lead.status === 'not-interested' && (
                <div style={{ fontSize:11, color:'var(--red-tx)', textAlign:'center', marginTop:6 }}>Marked Do Not Call</div>
              )}
              {callMsg && (
                <div style={{ fontSize:12, color:'var(--green-tx)', background:'var(--green-bg)', borderRadius:7, padding:'8px 10px', marginTop:8, textAlign:'center', lineHeight:1.5 }}>
                  {callMsg}
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Right — call logs */}
        <Card>
          <CardHead title="Call History by ARIA Bot">
            <span style={{ fontSize:11, color:'var(--text3)' }}>{logs.length} call{logs.length !== 1 ? 's' : ''}</span>
          </CardHead>

          {logs.length === 0 ? (
            <div style={{ padding:'48px 0', textAlign:'center', color:'var(--text3)', fontSize:13 }}>
              No calls yet. Hit "Call with ARIA Bot" to initiate the first contact.
            </div>
          ) : (
            <div style={{ padding:14, display:'flex', flexDirection:'column', gap:10 }}>
              {logs.map(log => {
                const open = openLog === log.id
                return (
                  <div key={log.id} style={{ border:'0.5px solid var(--border)', borderRadius:10, overflow:'hidden' }}>
                    {/* Header row */}
                    <div
                      onClick={() => setOpenLog(open ? null : log.id)}
                      style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'11px 14px', cursor:'pointer', background: open ? 'var(--bg2)' : 'var(--bg)' }}
                    >
                      <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                        <Sentiment value={log.sentiment} label/>
                        <div>
                          <div style={{ fontSize:13, fontWeight:500, color:'var(--text)' }}>{log.date} · {log.time}</div>
                          <div style={{ fontSize:11, color:'var(--text3)', fontFamily:'DM Mono,monospace', marginTop:1 }}>{log.duration}</div>
                        </div>
                      </div>
                      {open ? <ChevronUp size={14} color="var(--text3)"/> : <ChevronDown size={14} color="var(--text3)"/>}
                    </div>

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
                                    {isBot ? 'AI' : lead.name.split(' ').map(n=>n[0]).join('')}
                                  </div>
                                  <div style={{ maxWidth:'78%' }}>
                                    <div style={{ fontSize:9.5, color:'var(--text3)', marginBottom:3, textAlign:isBot?'left':'right' }}>
                                      {isBot ? 'ARIA Bot' : lead.name}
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
              })}
            </div>
          )}
        </Card>
      </div>
    </Shell>
  )
}
