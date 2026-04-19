# ARIA — Forex CRM
### AI Bot-powered Lead Calling System

---

## Setup (3 steps)

```bash
#1. Clone repo
git clone https://github.com/EbadTahirKhan/ARIA-ForexCRM.git

# 2. Install dependencies
npm install

# 3. Start
npm run dev
```

Open **http://localhost:3000** — redirects to `/leads` automatically.

---

## Pages

| Page | Route | What it does |
|------|-------|-------------|
| Dashboard | `/dashboard` | Stats, recent calls, hot leads, pipeline breakdown |
| Leads | `/leads` | Full leads table, add manually, import file |
| Lead Detail | `/leads/:id` | Profile, call history, full conversation transcripts |
| Call Logs | `/call-logs` | Every call across all leads, expandable transcripts |

---

## Adding Leads

**Two ways:**

### 1. Manual — click "Add Lead"
- Select country code from dropdown (20+ countries with flags)
- Enter name and phone number
- Optionally pick interest and capital range

### 2. Import File — click "Import"
- Drag and drop or browse for a `.csv`, `.xlsx`, or `.xls` file
- Click **"Sample File"** to download the expected format first

**Expected columns:**
Name ,Country Code, Phone Number, Interest, Capital Range
---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/leads` | Get all leads (`?status=`, `?q=`) |
| `POST` | `/api/leads` | Create a lead |
| `GET` | `/api/leads/:id` | Get one lead |
| `PATCH` | `/api/leads/:id` | Update a lead |
| `GET` | `/api/leads/:id/call-logs` | Get call logs for a lead |
| `POST` | `/api/import` | Upload CSV/XLSX file |
| `POST` | `/api/calls/initiate` | ARIA Bot calls a lead |
| `POST` | `/api/shortlist` | Auto-shortlist leads above score threshold |

---

## Light / Dark Mode
Click the **moon/sun icon** in the top-right corner.

---

## Folder Structure

```
aria-simple/
├── app/
│   ├── layout.js               Root layout + theme
│   ├── page.js                 Redirect → /leads
│   ├── globals.css             CSS variables for light/dark
│   ├── dashboard/page.js       Dashboard
│   ├── leads/
│   │   ├── page.js             Leads list + add + import
│   │   └── [id]/page.js        Lead detail + call logs
│   ├── call-logs/page.js       All call logs
│   └── api/
│       ├── leads/route.js
│       ├── leads/[id]/route.js
│       ├── leads/[id]/call-logs/route.js
│       ├── import/route.js
│       ├── calls/initiate/route.js
│       └── shortlist/route.js
├── components/
│   ├── layout/
│   │   ├── Shell.js            Sidebar + topbar + theme toggle
│   │   └── ThemeProvider.js
│   └── ui/index.js             Badge, Btn, Card, Avatar, ScoreBar, etc.
├── lib/
│   ├── data.js                 Dummy leads + call logs + transcripts
│   └── api.js                  Axios helpers
└── package.json
```

---

## Production Notes

To go live, replace `lib/data.js` with a real database (Prisma + PostgreSQL) and connect `POST /api/calls/initiate` to **Bland.ai** or **Vapi.ai** for actual AI phone calls.
