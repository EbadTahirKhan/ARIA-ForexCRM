'use client'
import { Shell } from '@/components/layout/Shell'
import { Card, CardHead, StatCard, Badge, Avatar, Sentiment } from '@/components/ui'
import { useLeads } from '@/lib/LeadsContext'
import { callLogs } from '@/lib/data'
import Link from 'next/link'
import { ArrowRight, TrendingUp } from 'lucide-react'

export default function DashboardPage() {
  const { leads, hydrated } = useLeads()

  // All stats recompute from live leads state
  const stats = {
    total:       leads.length,
    called:      leads.filter(l => l.totalCalls > 0).length,
    shortlisted: leads.filter(l => l.status === 'shortlisted').length,
    pending:     leads.filter(l => l.status === 'pending').length,
    totalCalls:  leads.reduce((a, l) => a + l.totalCalls, 0),
  }

  const leadMap = Object.fromEntries(leads.map(l => [l.id, l]))

  // Recent calls — only show those whose lead is in current state
  const recentCalls = Object.entries(callLogs)
    .flatMap(([lid, logs]) => logs.map(l => ({ ...l, lead: leadMap[lid] })))
    .filter(c => c.lead)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6)

  const hotLeads = [...leads].filter(l => l.score >= 75).sort((a, b) => b.score - a.score)

  const pipeline = [
    ['Shortlisted',    leads.filter(l=>l.status==='shortlisted').length,    '#1D9E75','var(--green-bg)'],
    ['Callback',       leads.filter(l=>l.status==='callback').length,       '#BA7517','var(--amber-bg)'],
    ['Called',         leads.filter(l=>l.status==='called').length,         '#378ADD','var(--blue-bg)'],
    ['Pending',        leads.filter(l=>l.status==='pending').length,        '#888780','var(--bg3)'],
    ['Not Interested', leads.filter(l=>l.status==='not-interested').length, '#D85A30','var(--red-bg)'],
  ]

  if (!hydrated) return (
    <Shell title="Dashboard">
      <p style={{ color:'var(--text3)', textAlign:'center', paddingTop:60 }}>Loading…</p>
    </Shell>
  )

  return (
    <Shell title="Dashboard">
      {/* KPI cards — live */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:18 }}>
        <StatCard label="Total Leads"  value={stats.total}       sub="In pipeline"                     accent="#1D9E75" />
        <StatCard label="Called"       value={stats.called}      sub={`${stats.totalCalls} calls made`} accent="#378ADD" />
        <StatCard label="Shortlisted"  value={stats.shortlisted} sub="High-score leads"                 accent="#BA7517" />
        <StatCard label="Pending"      value={stats.pending}     sub="Awaiting first call"              accent="#888780" />
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1.2fr 0.8fr', gap:14 }}>
        {/* Recent calls */}
        <Card>
          <CardHead title="Recent Calls by ARIA Bot">
            <Link href="/call-logs" style={{ display:'flex', alignItems:'center', gap:4, fontSize:12, color:'var(--green)', textDecoration:'none' }}>
              View all <ArrowRight size={12}/>
            </Link>
          </CardHead>
          {recentCalls.length === 0
            ? <p style={{ padding:'32px 0', textAlign:'center', color:'var(--text3)', fontSize:13 }}>No calls yet.</p>
            : recentCalls.map((c, i) => (
              <Link key={c.id} href={`/leads/${c.lead?.id}`} style={{ textDecoration:'none' }}>
                <div
                  style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 16px', borderBottom: i < recentCalls.length-1 ? '0.5px solid var(--border)' : 'none', cursor:'pointer' }}
                  onMouseEnter={e=>e.currentTarget.style.background='var(--bg2)'}
                  onMouseLeave={e=>e.currentTarget.style.background='transparent'}
                >
                  <Avatar name={c.lead?.name || '?'} size={32}/>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                      <span style={{ fontSize:13, fontWeight:500, color:'var(--text)' }}>{c.lead?.name}</span>
                      <Sentiment value={c.sentiment} label/>
                    </div>
                    <div style={{ fontSize:12, color:'var(--text2)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                      {c.summary.slice(0, 72)}…
                    </div>
                  </div>
                  <div style={{ textAlign:'right', flexShrink:0 }}>
                    <div style={{ fontSize:11, color:'var(--text3)', fontFamily:'DM Mono,monospace' }}>{c.duration}</div>
                    <div style={{ fontSize:10.5, color:'var(--text3)', marginTop:1 }}>{c.date}</div>
                  </div>
                </div>
              </Link>
            ))
          }
        </Card>

        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          {/* Hot leads */}
          <Card>
            <CardHead title="Hot Leads"><TrendingUp size={13} color="var(--text3)"/></CardHead>
            {hotLeads.length === 0
              ? <p style={{ padding:'20px 16px', fontSize:12.5, color:'var(--text3)' }}>No hot leads yet.</p>
              : <div style={{ padding:'6px 0' }}>
                  {hotLeads.map((l, i) => (
                    <Link key={l.id} href={`/leads/${l.id}`} style={{ textDecoration:'none' }}>
                      <div
                        style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'9px 16px', borderBottom: i < hotLeads.length-1 ? '0.5px solid var(--border)' : 'none' }}
                        onMouseEnter={e=>e.currentTarget.style.background='var(--bg2)'}
                        onMouseLeave={e=>e.currentTarget.style.background='transparent'}
                      >
                        <div style={{ display:'flex', alignItems:'center', gap:9 }}>
                          <Avatar name={l.name} size={28}/>
                          <div>
                            <div style={{ fontSize:12.5, fontWeight:500, color:'var(--text)' }}>{l.name}</div>
                            <div style={{ fontSize:10.5, color:'var(--text3)' }}>{l.country || l.countryCode}</div>
                          </div>
                        </div>
                        <span style={{ fontSize:12, fontWeight:600, fontFamily:'DM Mono,monospace', color:'var(--green)', background:'var(--green-bg)', padding:'2px 8px', borderRadius:5 }}>{l.score}</span>
                      </div>
                    </Link>
                  ))}
                </div>
            }
          </Card>

          {/* Pipeline breakdown */}
          <Card>
            <CardHead title="Pipeline Breakdown"/>
            <div style={{ padding:'8px 0' }}>
              {pipeline.map(([label, count, color, bg]) => (
                <div key={label} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'7px 16px', borderBottom:'0.5px solid var(--border)' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <div style={{ width:8, height:8, borderRadius:'50%', background:color, flexShrink:0 }}/>
                    <span style={{ fontSize:12.5, color:'var(--text2)' }}>{label}</span>
                  </div>
                  <span style={{ fontSize:13, fontWeight:600, fontFamily:'DM Mono,monospace', color, background:bg, padding:'2px 9px', borderRadius:5 }}>{count}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </Shell>
  )
}
