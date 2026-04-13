import './globals.css'
import ClientLayout from '../components/ClientLayout'

export const metadata = {
  title: 'Auto Report Generator',
  description: 'Automated report generation for students and schools',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ backgroundColor: 'var(--color-bg)', margin: 0 }}>
        {/* Main application layout wrapper */}
        <ClientLayout>
          {children}
        </ClientLayout>
      </body>
    </html>
  )
}
