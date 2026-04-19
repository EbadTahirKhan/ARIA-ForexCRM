import { NextResponse } from 'next/server'
import * as XLSX from 'xlsx'

const ALIASES = {
  name:        ['name', 'full name', 'fullname', 'lead name', 'contact'],
  countryCode: ['country code', 'countrycode', 'code', 'dial code', 'dialcode'],
  phone:       ['phone', 'phone number', 'phonenumber', 'mobile', 'number', 'tel'],
  interest:    ['interest', 'product', 'service'],
  capital:     ['capital', 'capital range', 'capitalrange', 'budget', 'investment'],
}

function matchCol(headers, field) {
  const aliases = ALIASES[field]
  return headers.find(h => aliases.includes(h.toLowerCase().trim())) || null
}

export async function POST(req) {
  try {
    const form = await req.formData()
    const file = form.get('file')
    if (!file) return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })

    const name = file.name
    const ext  = name.split('.').pop().toLowerCase()
    if (!['csv', 'xlsx', 'xls'].includes(ext))
      return NextResponse.json({ error: 'Only .csv, .xlsx, .xls files accepted' }, { status: 400 })

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    const workbook = XLSX.read(buffer, { type: 'buffer' })
    const sheet = workbook.Sheets[workbook.SheetNames[0]]
    const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' })

    if (rows.length === 0)
      return NextResponse.json({ error: 'File is empty or has no data rows' }, { status: 400 })

    const headers     = Object.keys(rows[0])
    const colName     = matchCol(headers, 'name')
    const colCode     = matchCol(headers, 'countryCode')
    const colPhone    = matchCol(headers, 'phone')
    const colInterest = matchCol(headers, 'interest')
    const colCapital  = matchCol(headers, 'capital')

    if (!colName)  return NextResponse.json({ error: 'No "Name" column found. Download the sample file to see the expected format.' }, { status: 400 })
    if (!colPhone) return NextResponse.json({ error: 'No "Phone Number" column found. Download the sample file to see the expected format.' }, { status: 400 })

    const imported = []
    const skipped  = []

    rows.forEach((row, idx) => {
      const rowName  = String(row[colName]  || '').trim()
      const rowPhone = String(row[colPhone] || '').trim()
      const rowCode  = colCode ? String(row[colCode] || '').trim() : '+1'

      if (!rowName)  { skipped.push({ row: idx + 2, reason: 'Missing name' });         return }
      if (!rowPhone) { skipped.push({ row: idx + 2, reason: 'Missing phone number' }); return }

      const code = rowCode.startsWith('+') ? rowCode : `+${rowCode}`

      imported.push({
        id:          `lead_imp_${Date.now()}_${idx}`,
        name:        rowName,
        countryCode: code,
        phone:       rowPhone.replace(/\D/g, ''),
        fullPhone:   `${code} ${rowPhone}`,
        country:     '',
        status:      'pending',
        score:       0,
        interest:    colInterest ? String(row[colInterest] || '').trim() || 'Unknown' : 'Unknown',
        capital:     colCapital  ? String(row[colCapital]  || '').trim() || 'Unknown' : 'Unknown',
        addedAt:     new Date().toISOString().slice(0, 10),
        lastCallAt:  null,
        totalCalls:  0,
        notes:       '',
      })
    })

    return NextResponse.json({
      success: true,
      data: {
        fileName:       name,
        totalRows:      rows.length,
        imported:       imported.length,
        skipped:        skipped.length,
        skippedDetails: skipped,
        leads:          imported,
      }
    })
  } catch (err) {
    return NextResponse.json({ error: `Parse error: ${err.message}` }, { status: 500 })
  }
}
