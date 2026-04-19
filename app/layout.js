import './globals.css'
import { ThemeProvider } from '@/components/layout/ThemeProvider'
import { LeadsProvider } from '@/lib/LeadsContext'

export const metadata = { title: 'ARIA — Forex CRM', description: 'AI-powered lead calling CRM' }

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <LeadsProvider>
            {children}
          </LeadsProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
