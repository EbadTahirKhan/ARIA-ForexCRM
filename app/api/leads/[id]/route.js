import { NextResponse } from 'next/server'
import { leads } from '@/lib/data'

export async function GET(_, { params }) {
  const lead = leads.find(l => l.id === params.id)
  if (!lead) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ success: true, data: lead })
}

export async function PATCH(req, { params }) {
  const body = await req.json()
  const lead = leads.find(l => l.id === params.id)
  if (!lead) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ success: true, data: { ...lead, ...body } })
}
