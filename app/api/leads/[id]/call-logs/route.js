import { NextResponse } from 'next/server'
import { callLogs } from '@/lib/data'

export async function GET(_, { params }) {
  const logs = callLogs[params.id] || []
  return NextResponse.json({ success: true, data: logs })
}
