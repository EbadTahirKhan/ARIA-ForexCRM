import { NextResponse } from 'next/server'
import { leads } from '@/lib/data'

export async function GET(req) {
  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status')
  const q = searchParams.get('q')
  let result = [...leads]
  if (status && status !== 'all') result = result.filter(l => l.status === status)
  if (q) {
    const lq = q.toLowerCase()
    result = result.filter(l => l.name.toLowerCase().includes(lq) || l.fullPhone.includes(lq))
  }
  return NextResponse.json({ success: true, data: result })
}

export async function POST(req) {
  const body = await req.json()
  const lead = {
    id: `lead_${Date.now()}`,
    status: 'pending',
    score: 0,
    totalCalls: 0,
    lastCallAt: null,
    addedAt: new Date().toISOString().slice(0, 10),
    notes: '',
    ...body,
    fullPhone: `${body.countryCode} ${body.phone}`,
  }
  return NextResponse.json({ success: true, data: lead }, { status: 201 })
}
