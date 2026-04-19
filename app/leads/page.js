'use client'
import { useState, useRef } from 'react'
import { Shell } from '@/components/layout/Shell'
import { Card, CardHead, Badge, ScoreBar, Btn, Avatar } from '@/components/ui'
import { useLeads } from '@/lib/LeadsContext'
import { COUNTRY_CODES } from '@/lib/data'
import { importApi, leadsApi } from '@/lib/api'
import { Search, Plus, Upload, Download, X, CheckCircle, AlertCircle, Phone } from 'lucide-react'
import Link from 'next/link'
import * as XLSX from 'xlsx'

const STATUS_TABS = ['all','pending','called','callback','shortlisted','not-interested']

// ── Sample file download ───────────────────────────────────────────────────
function downloadSample() {
  const ws = XLSX.utils.aoa_to_sheet([
    ['Name', 'Country Code', 'Phone Number', 'Interest', 'Capital Range'],
    ['Hassan Mirza',     '+971', '502345678',  'Managed Forex Account', '$25,000+'],
    ['Fatima Al-Rashid', '+966', '557890123',  'CFD Trading – Gold',    '$10,000–$25,000'],
    ['Aisha Patel',      '+44',  '7911123456', 'Forex Signals',         '$5,000–$10,000'],
  ])
  ws['!cols'] = [{ wch:22 },{ wch:14 },{ wch:16 },{ wch:26 },{ wch:18 }]
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Leads')
  XLSX.writeFile(wb, 'aria_leads_sample.xlsx')
}

// ── Overlay + CloseBtn helpers ─────────────────────────────────────────────
function Overlay({ children, onClose }) {
  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.4)', zIndex:50, display:'flex', alignItems:'center', justifyContent:'center', backdropFilter:'blur(2px)' }}
    >
      {children}
    </div>
  )
}
function CloseBtn({ onClick }) {
  return (
    <button onClick={onClick} style={{ width:28, height:28, borderRadius:6, border:'0.5px solid var(--border)', background:'var(--bg2)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:'var(--text2)' }}>
      <X size={13}/>
    </button>
  )
}
function ErrBox({ msg }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:8, background:'var(--red-bg)', borderRadius:7, padding:'9px 13px', fontSize:12.5, color:'var(--red-tx)' }}>
      <AlertCircle size={14}/> {msg}
    </div>
  )
}

// ── Add Lead Modal ─────────────────────────────────────────────────────────
function AddLeadModal({ onClose, onAdded }) {
  const [form, setForm] = useState({ name:'', countryCode:'+971', phone:'', interest:'', capital:'' })
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState('')
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const submit = async () => {
    if (!form.name.trim())  return setErr('Name is required.')
    if (!form.phone.trim()) return setErr('Phone number is required.')
    setLoading(true); setErr('')
    try {
      const res = await leadsApi.create(form)
      onAdded(res.data)
      onClose()
    } catch (e) { setErr(e.message) }
    finally { setLoading(false) }
  }

  const inp = { width:'100%', border:'0.5px solid var(--border)', borderRadius:7, padding:'8px 11px', fontSize:13, background:'var(--bg2)', color:'var(--text)', fontFamily:'DM Sans,sans-serif', outline:'none' }
  const lbl = { fontSize:11.5, fontWeight:500, color:'var(--text2)', marginBottom:5, display:'block' }

  return (
    <Overlay onClose={onClose}>
      <div style={{ width:460, background:'var(--bg)', borderRadius:14, overflow:'hidden' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 18px', borderBottom:'0.5px solid var(--border)' }}>
          <span style={{ fontSize:14, fontWeight:600, color:'var(--text)' }}>Add Lead</span>
          <CloseBtn onClick={onClose}/>
        </div>
        <div style={{ padding:'18px', display:'flex', flexDirection:'column', gap:14 }}>
          <div>
            <label style={lbl}>Full Name *</label>
            <input style={inp} placeholder="e.g. Hassan Mirza" value={form.name} onChange={e=>set('name',e.target.value)}/>
          </div>

          <div>
            <label style={lbl}>Phone Number *</label>
            <div style={{ display:'flex', gap:8 }}>
              <select value={form.countryCode} onChange={e=>set('countryCode',e.target.value)} style={{ ...inp, width:'auto', minWidth:160, flexShrink:0, cursor:'pointer' }}>
                {COUNTRY_CODES.map(c => (
                  <option key={c.code+c.country} value={c.code}>{c.flag} {c.code} {c.country}</option>
                ))}
              </select>
              <input style={inp} placeholder="Number (no spaces)" value={form.phone} onChange={e=>set('phone',e.target.value)} type="tel"/>
            </div>
            <div style={{ fontSize:11, color:'var(--text3)', marginTop:4 }}>
              Preview: <span style={{ fontFamily:'DM Mono,monospace', color:'var(--text2)' }}>{form.countryCode} {form.phone}</span>
            </div>
          </div>

          <div>
            <label style={lbl}>Interest <span style={{ color:'var(--text3)', fontWeight:400 }}>(optional)</span></label>
            <select style={{ ...inp, cursor:'pointer' }} value={form.interest} onChange={e=>set('interest',e.target.value)}>
              <option value="">Select interest…</option>
              <option>Managed Forex Account</option>
              <option>Forex Signals Subscription</option>
              <option>CFD Trading – Gold</option>
              <option>CFD Trading – Oil</option>
              <option>Copy Trading</option>
              <option>US Indices CFD</option>
              <option>Other</option>
            </select>
          </div>

          <div>
            <label style={lbl}>Capital Range <span style={{ color:'var(--text3)', fontWeight:400 }}>(optional)</span></label>
            <select style={{ ...inp, cursor:'pointer' }} value={form.capital} onChange={e=>set('capital',e.target.value)}>
              <option value="">Select range…</option>
              <option>Under $5,000</option>
              <option>$5,000–$10,000</option>
              <option>$10,000–$25,000</option>
              <option>$25,000–$50,000</option>
              <option>$50,000+</option>
            </select>
          </div>

          {err && <ErrBox msg={err}/>}

          <div style={{ display:'flex', gap:9, marginTop:4 }}>
            <Btn onClick={submit} disabled={loading} style={{ flex:1 }}>{loading ? 'Adding…' : 'Add Lead'}</Btn>
            <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
          </div>
        </div>
      </div>
    </Overlay>
  )
}

// ── Import Modal ───────────────────────────────────────────────────────────
function ImportModal({ onClose, onImported }) {
  const [file, setFile]     = useState(null)
  const [drag, setDrag]     = useState(false)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [err, setErr]       = useState('')
  const ref = useRef()

  const pick = f => {
    const ext = f.name.split('.').pop().toLowerCase()
    if (!['csv','xlsx','xls'].includes(ext)) { setErr('Only .csv, .xlsx, .xls files accepted.'); return }
    setFile(f); setErr(''); setResult(null)
  }

  const upload = async () => {
    setLoading(true); setErr('')
    try {
      const form = new FormData()
      form.append('file', file)
      const res = await importApi.upload(form)
      if (!res.success) throw new Error(res.error || 'Import failed')
      // Pass the parsed leads up so they're added to context
      onImported(res.data.leads || [])
      setResult(res.data)
    } catch (e) { setErr(e.message) }
    finally { setLoading(false) }
  }

  return (
    <Overlay onClose={onClose}>
      <div style={{ width:480, background:'var(--bg)', borderRadius:14, overflow:'hidden' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 18px', borderBottom:'0.5px solid var(--border)' }}>
          <span style={{ fontSize:14, fontWeight:600, color:'var(--text)' }}>Import Leads</span>
          <CloseBtn onClick={onClose}/>
        </div>
        <div style={{ padding:18 }}>
          {!result ? (
            <>
              {/* Drop zone */}
              <div
                onDragOver={e=>{e.preventDefault();setDrag(true)}}
                onDragLeave={()=>setDrag(false)}
                onDrop={e=>{e.preventDefault();setDrag(false);if(e.dataTransfer.files[0])pick(e.dataTransfer.files[0])}}
                onClick={()=>ref.current.click()}
                style={{ border:`2px dashed ${drag||file?'#1D9E75':'var(--border)'}`, borderRadius:10, padding:'30px 20px', textAlign:'center', cursor:'pointer', background:drag?'var(--green-bg)':'var(--bg2)', marginBottom:14 }}
              >
                <input ref={ref} type="file" accept=".csv,.xlsx,.xls" style={{ display:'none' }} onChange={e=>{if(e.target.files[0])pick(e.target.files[0])}}/>
                <Upload size={24} color={file?'#1D9E75':'var(--text3)'} strokeWidth={1.5} style={{ margin:'0 auto 10px', display:'block' }}/>
                {file
                  ? <div style={{ fontSize:13.5, fontWeight:500, color:'var(--green-tx)' }}>{file.name}</div>
                  : <>
                      <div style={{ fontSize:13.5, fontWeight:500, color:'var(--text)', marginBottom:4 }}>Drop file here or click to browse</div>
                      <div style={{ fontSize:12, color:'var(--text3)' }}>Accepted: .csv, .xlsx, .xls</div>
                    </>
                }
              </div>

              {/* Sample download hint */}
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', background:'var(--bg2)', borderRadius:8, padding:'10px 14px', marginBottom:14 }}>
                <div>
                  <div style={{ fontSize:12.5, fontWeight:500, color:'var(--text)' }}>Need the template?</div>
                  <div style={{ fontSize:11.5, color:'var(--text3)' }}>Required columns: Name, Country Code, Phone Number</div>
                </div>
                <Btn variant="ghost" size="sm" onClick={downloadSample}>
                  <Download size={12}/> Sample File
                </Btn>
              </div>

              {err && <ErrBox msg={err}/>}

              <div style={{ display:'flex', gap:9, marginTop: err ? 10 : 0 }}>
                <Btn onClick={upload} disabled={!file||loading} style={{ flex:1 }}>
                  <Upload size={13}/>{loading ? 'Uploading…' : 'Import Now'}
                </Btn>
                <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
              </div>
            </>
          ) : (
            <>
              <div style={{ display:'flex', alignItems:'center', gap:12, background:'var(--green-bg)', borderRadius:10, padding:'14px', marginBottom:16 }}>
                <CheckCircle size={28} color='#1D9E75' strokeWidth={1.5}/>
                <div>
                  <div style={{ fontSize:14, fontWeight:600, color:'var(--green-tx)' }}>Import Complete</div>
                  <div style={{ fontSize:12, color:'var(--green-tx)', opacity:.8 }}>{result.fileName}</div>
                </div>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10, marginBottom:16 }}>
                {[['Total Rows',result.totalRows,'var(--text)'],['Imported',result.imported,'#1D9E75'],['Skipped',result.skipped,'#D85A30']].map(([k,v,c])=>(
                  <div key={k} style={{ background:'var(--bg2)', borderRadius:8, padding:'12px', textAlign:'center' }}>
                    <div style={{ fontSize:22, fontWeight:600, fontFamily:'DM Mono,monospace', color:c }}>{v}</div>
                    <div style={{ fontSize:11, color:'var(--text3)', marginTop:3 }}>{k}</div>
                  </div>
                ))}
              </div>
              {result.skippedDetails?.length > 0 && (
                <div style={{ background:'var(--amber-bg)', borderRadius:8, padding:'10px 13px', marginBottom:14, fontSize:12.5, color:'var(--amber-tx)' }}>
                  {result.skippedDetails.map(d => `Row ${d.row}: ${d.reason}`).join(' · ')}
                </div>
              )}
              <Btn variant="ghost" onClick={onClose} style={{ width:'100%' }}>Close</Btn>
            </>
          )}
        </div>
      </div>
    </Overlay>
  )
}

// ── Main Page ──────────────────────────────────────────────────────────────
export default function LeadsPage() {
  const { leads, addLead, addLeads, hydrated } = useLeads()
  const [status, setStatus] = useState('all')
  const [q, setQ]           = useState('')
  const [showAdd, setShowAdd]       = useState(false)
  const [showImport, setShowImport] = useState(false)

  const filtered = leads.filter(l => {
    const ms = status === 'all' || l.status === status
    const mq = !q || l.name.toLowerCase().includes(q.toLowerCase()) || l.fullPhone?.includes(q)
    return ms && mq
  })

  const th = { padding:'9px 14px', textAlign:'left', fontSize:10.5, fontWeight:600, color:'var(--text3)', textTransform:'uppercase', letterSpacing:.5, background:'var(--bg2)', borderBottom:'0.5px solid var(--border)', whiteSpace:'nowrap' }
  const td = { padding:'11px 14px', verticalAlign:'middle', fontSize:13 }

  return (
    <Shell title="Leads">
      <Card>
        <CardHead title={`All Leads ${hydrated ? `(${leads.length})` : ''}`}>
          {/* Search */}
          <div style={{ position:'relative' }}>
            <Search size={12} style={{ position:'absolute', left:9, top:'50%', transform:'translateY(-50%)', color:'var(--text3)', pointerEvents:'none' }}/>
            <input
              style={{ border:'0.5px solid var(--border)', borderRadius:7, padding:'7px 10px 7px 28px', fontSize:12.5, background:'var(--bg2)', color:'var(--text)', fontFamily:'DM Sans,sans-serif', outline:'none', width:200 }}
              placeholder="Search name or phone…"
              value={q}
              onChange={e=>setQ(e.target.value)}
            />
          </div>
          <Btn variant="ghost" size="sm" onClick={downloadSample}><Download size={12}/> Sample File</Btn>
          <Btn variant="ghost" size="sm" onClick={()=>setShowImport(true)}><Upload size={12}/> Import</Btn>
          <Btn size="sm" onClick={()=>setShowAdd(true)}><Plus size={13}/> Add Lead</Btn>
        </CardHead>

        {/* Status filter tabs */}
        <div style={{ display:'flex', gap:2, padding:'8px 14px', borderBottom:'0.5px solid var(--border)', overflowX:'auto' }}>
          {STATUS_TABS.map(s => {
            const count = s === 'all' ? leads.length : leads.filter(l=>l.status===s).length
            return (
              <button key={s} onClick={()=>setStatus(s)} style={{
                padding:'5px 12px', borderRadius:6, fontSize:12, cursor:'pointer', border:'none',
                fontFamily:'DM Sans,sans-serif', fontWeight: status===s?600:400, transition:'all .15s',
                color: status===s?'#0F6E56':'var(--text2)',
                background: status===s?'var(--green-bg)':'transparent',
                textTransform:'capitalize', whiteSpace:'nowrap',
              }}>
                {s === 'all' ? 'All' : s.replace('-',' ').replace(/\b\w/g,c=>c.toUpperCase())} ({count})
              </button>
            )
          })}
        </div>

        {/* Table */}
        <div style={{ overflowX:'auto' }}>
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr>
                <th style={th}>Lead</th>
                <th style={th}>Phone</th>
                <th style={th}>Interest</th>
                <th style={th}>Status</th>
                <th style={th}>Score</th>
                <th style={{ ...th, textAlign:'center' }}>Calls</th>
                <th style={th}>Added</th>
              </tr>
            </thead>
            <tbody>
              {!hydrated
                ? <tr><td colSpan={7} style={{ textAlign:'center', padding:'40px 0', color:'var(--text3)', fontSize:13 }}>Loading…</td></tr>
                : filtered.length === 0
                  ? <tr><td colSpan={7} style={{ textAlign:'center', padding:'40px 0', color:'var(--text3)', fontSize:13 }}>No leads found.</td></tr>
                  : filtered.map((lead, i) => (
                    <tr key={lead.id}
                      onMouseEnter={e=>e.currentTarget.style.background='var(--bg2)'}
                      onMouseLeave={e=>e.currentTarget.style.background='transparent'}
                      style={{ borderBottom: i < filtered.length-1 ? '0.5px solid var(--border)' : 'none', cursor:'pointer' }}
                    >
                      <td style={td}>
                        <Link href={`/leads/${lead.id}`} style={{ textDecoration:'none', display:'flex', alignItems:'center', gap:10 }}>
                          <Avatar name={lead.name} size={30}/>
                          <span style={{ fontWeight:500, color:'var(--text)' }}>{lead.name}</span>
                        </Link>
                      </td>
                      <td style={{ ...td, fontFamily:'DM Mono,monospace', fontSize:12, color:'var(--text2)' }}>{lead.fullPhone}</td>
                      <td style={{ ...td, color:'var(--text2)', maxWidth:160 }}>
                        <div style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{lead.interest || '—'}</div>
                      </td>
                      <td style={td}><Badge status={lead.status}/></td>
                      <td style={{ ...td, minWidth:110 }}><ScoreBar score={lead.score}/></td>
                      <td style={{ ...td, textAlign:'center', fontFamily:'DM Mono,monospace', color:'var(--text2)' }}>
                        <span style={{ display:'inline-flex', alignItems:'center', gap:4 }}>
                          <Phone size={11} color="var(--text3)"/> {lead.totalCalls}
                        </span>
                      </td>
                      <td style={{ ...td, fontSize:12, color:'var(--text3)' }}>{lead.addedAt}</td>
                    </tr>
                  ))
              }
            </tbody>
          </table>
        </div>
      </Card>

      {showAdd && (
        <AddLeadModal
          onClose={()=>setShowAdd(false)}
          onAdded={lead => { addLead(lead); setShowAdd(false) }}
        />
      )}
      {showImport && (
        <ImportModal
          onClose={()=>setShowImport(false)}
          onImported={newLeads => { addLeads(newLeads) }}
        />
      )}
    </Shell>
  )
}
