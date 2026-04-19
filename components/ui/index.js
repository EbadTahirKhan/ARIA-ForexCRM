'use client'

// Status badge
const ST = {
  pending:        { bg:'var(--bg3)',      color:'var(--text2)'   },
  called:         { bg:'var(--blue-bg)',  color:'var(--blue-tx)' },
  shortlisted:    { bg:'var(--green-bg)', color:'var(--green-tx)'},
  'not-interested':{ bg:'var(--red-bg)',  color:'var(--red-tx)'  },
  callback:       { bg:'var(--amber-bg)', color:'var(--amber-tx)'},
}
const SL = { pending:'Pending', called:'Called', shortlisted:'Shortlisted', 'not-interested':'Not Interested', callback:'Callback' }

export function Badge({ status }) {
  const s = ST[status] || ST.pending
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'3px 9px', borderRadius:20, fontSize:11, fontWeight:600, background:s.bg, color:s.color, whiteSpace:'nowrap' }}>
      <span style={{ width:5, height:5, borderRadius:'50%', background:s.color, flexShrink:0 }}/>
      {SL[status] || status}
    </span>
  )
}

export function Sentiment({ value, label }) {
  const color = { positive:'#1D9E75', neutral:'#888780', negative:'#D85A30' }[value] || '#888780'
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:5 }}>
      <span style={{ width:7, height:7, borderRadius:'50%', background:color, flexShrink:0 }}/>
      {label && <span style={{ fontSize:11, color, fontWeight:500, textTransform:'capitalize' }}>{value}</span>}
    </span>
  )
}

export function ScoreBar({ score }) {
  const color = score>=75?'#1D9E75':score>=45?'#BA7517':'#D85A30'
  return (
    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
      <div style={{ flex:1, height:4, background:'var(--border)', borderRadius:2, overflow:'hidden' }}>
        <div style={{ width:`${score}%`, height:'100%', background:color, borderRadius:2 }}/>
      </div>
      <span style={{ fontFamily:'DM Mono,monospace', fontSize:11, color:'var(--text2)', width:22, textAlign:'right', flexShrink:0 }}>{score}</span>
    </div>
  )
}

export function Btn({ children, onClick, variant='primary', size='md', disabled, style:ex }) {
  const base = { display:'inline-flex', alignItems:'center', gap:6, borderRadius:7, fontFamily:'DM Sans,sans-serif', fontWeight:500, cursor:disabled?'not-allowed':'pointer', opacity:disabled?0.5:1, border:'none', outline:'none', fontSize:size==='sm'?12:13, padding:size==='sm'?'6px 12px':'8px 16px' }
  const v = { primary:{ background:'#1D9E75', color:'#fff' }, ghost:{ background:'var(--bg2)', color:'var(--text)', border:'0.5px solid var(--border)' }, danger:{ background:'var(--red-bg)', color:'var(--red-tx)' } }
  return <button onClick={onClick} disabled={disabled} style={{ ...base, ...v[variant], ...ex }}>{children}</button>
}

export function Card({ children, style:ex }) {
  return <div style={{ background:'var(--bg)', border:'0.5px solid var(--border)', borderRadius:12, overflow:'hidden', ...ex }}>{children}</div>
}

export function CardHead({ title, children }) {
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'13px 16px', borderBottom:'0.5px solid var(--border)' }}>
      <span style={{ fontSize:13, fontWeight:600, color:'var(--text)' }}>{title}</span>
      <div style={{ display:'flex', alignItems:'center', gap:8 }}>{children}</div>
    </div>
  )
}

export function Avatar({ name, size=32 }) {
  const init = name.split(' ').map(n=>n[0]).slice(0,2).join('').toUpperCase()
  return (
    <div style={{ width:size, height:size, borderRadius:'50%', background:'var(--green-bg)', color:'var(--green-tx)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:size*0.36, fontWeight:600, flexShrink:0 }}>
      {init}
    </div>
  )
}

export function StatCard({ label, value, sub, accent }) {
  return (
    <div style={{ background:'var(--bg)', border:'0.5px solid var(--border)', borderRadius:10, padding:'14px 16px', borderTop:accent?`3px solid ${accent}`:undefined }}>
      <div style={{ fontSize:10.5, fontWeight:600, color:'var(--text3)', textTransform:'uppercase', letterSpacing:0.7, marginBottom:5 }}>{label}</div>
      <div style={{ fontSize:26, fontWeight:600, fontFamily:'DM Mono,monospace', letterSpacing:-1, color:'var(--text)', lineHeight:1 }}>{value}</div>
      {sub && <div style={{ fontSize:11, color:'var(--text3)', marginTop:4 }}>{sub}</div>}
    </div>
  )
}
