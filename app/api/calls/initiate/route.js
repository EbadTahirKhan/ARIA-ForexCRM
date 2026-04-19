import { NextResponse } from 'next/server'

export async function POST(req) {
  const { leadId, name, phone, status } = await req.json()

  if (!phone) return NextResponse.json({ error: 'No phone number provided' }, { status: 400 })
  if (status === 'not-interested')
    return NextResponse.json({ error: 'Lead is marked Do Not Call' }, { status: 400 })

  // Production: pass phone to Bland.ai / Vapi.ai here
  return NextResponse.json({
    success: true,
    message: `ARIA Bot is calling ${name || 'lead'} at ${phone}`,
    data: { callId: `call_${Date.now()}`, leadId, phone, status: 'dialing', startedAt: new Date().toISOString() }
  })
}
