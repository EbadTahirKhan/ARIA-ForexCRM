import { NextResponse } from 'next/server'
import { leads } from '@/lib/data'

export async function POST(req) {
  const { threshold = 70 } = await req.json()
  const eligible = leads.filter(l => l.score >= threshold && l.status !== 'shortlisted' && l.status !== 'not-interested')
  return NextResponse.json({
    success: true,
    message: `${eligible.length} leads shortlisted with score ≥ ${threshold}`,
    data: eligible.map(l => ({ id: l.id, name: l.name, score: l.score }))
  })
}
