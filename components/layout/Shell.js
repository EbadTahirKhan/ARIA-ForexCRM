'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'
import { Users, Phone, Sun, Moon, TrendingUp, LayoutDashboard } from 'lucide-react'

const nav = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/leads',     icon: Users,           label: 'Leads'     },
  { href: '/call-logs', icon: Phone,           label: 'Call Logs' },
]

export function Shell({ title, children }) {
  const path = usePathname()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const s = {
    wrap:    { display:'flex', minHeight:'100vh' },
    sidebar: { width:200, background:'var(--bg)', borderRight:'0.5px solid var(--border)', display:'flex', flexDirection:'column', flexShrink:0 },
    logo:    { display:'flex', alignItems:'center', gap:10, padding:'18px 16px 14px', borderBottom:'0.5px solid var(--border)' },
    logoMark:{ width:30, height:30, borderRadius:7, background:'#1D9E75', display:'flex', alignItems:'center', justifyContent:'center' },
    logoTxt: { fontFamily:'DM Mono,monospace', fontSize:14, fontWeight:500, letterSpacing:1, color:'var(--text)' },
    logoSub: { fontSize:9, color:'var(--text3)', letterSpacing:0.8 },
    nav:     { padding:'10px 8px', flex:1 },
    link:    (active) => ({
      display:'flex', alignItems:'center', gap:9, padding:'8px 10px', borderRadius:7,
      marginBottom:2, textDecoration:'none', fontSize:13, fontWeight: active?500:400,
      color: active ? '#0F6E56' : 'var(--text2)',
      background: active ? 'var(--green-bg)' : 'transparent',
    }),
    bot:     { margin:'0 8px 12px', padding:'10px 12px', background:'var(--green-bg)', borderRadius:9, display:'flex', alignItems:'center', gap:8 },
    botDot:  { width:7, height:7, borderRadius:'50%', background:'#1D9E75', animation:'pulse 2s infinite', flexShrink:0 },
    main:    { flex:1, display:'flex', flexDirection:'column', overflow:'hidden' },
    topbar:  { height:52, background:'var(--bg)', borderBottom:'0.5px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 22px', flexShrink:0, position:'sticky', top:0, zIndex:20 },
    iconBtn: { width:32, height:32, borderRadius:7, border:'0.5px solid var(--border)', background:'var(--bg2)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:'var(--text2)' },
    page:    { flex:1, overflowY:'auto', padding:'20px 22px' },
  }

  return (
    <div style={s.wrap}>
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}`}</style>
      <aside style={s.sidebar}>
        <div style={s.logo}>
          <div style={s.logoMark}><TrendingUp size={15} color="#fff" strokeWidth={2}/></div>
          <div>
            <div style={s.logoTxt}>ARIA</div>
            <div style={s.logoSub}>FOREX CRM</div>
          </div>
        </div>
        <nav style={s.nav}>
          {nav.map(({ href, icon: Icon, label }) => {
            const active = path === href || path.startsWith(href + '/')
            return (
              <Link key={href} href={href} style={s.link(active)}>
                <Icon size={14} strokeWidth={active?2.2:1.8}/> {label}
              </Link>
            )
          })}
        </nav>
        <div style={s.bot}>
          <div style={s.botDot}/>
          <div>
            <div style={{ fontSize:11.5, fontWeight:500, color:'var(--green-tx)' }}>ARIA Bot</div>
            <div style={{ fontSize:10, color:'var(--green)' }}>Ready to call</div>
          </div>
        </div>
      </aside>

      <div style={s.main}>
        <header style={s.topbar}>
          <span style={{ fontSize:14, fontWeight:600, color:'var(--text)' }}>{title}</span>
          <div style={{ display:'flex', gap:6 }}>
            {mounted && (
              <button style={s.iconBtn} onClick={() => setTheme(theme==='dark'?'light':'dark')}>
                {theme==='dark' ? <Sun size={14}/> : <Moon size={14}/>}
              </button>
            )}
          </div>
        </header>
        <main style={s.page}>{children}</main>
      </div>
    </div>
  )
}
