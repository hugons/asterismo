import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Asterismo',
  description: 'Liga letras como quem liga estrelas e descobre as palavras escondidas no céu.',
  manifest: '/manifest.json',
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }, { url: '/icon-192.png', sizes: '192x192' }],
    apple: '/apple-touch-icon.png',
  },
  appleWebApp: { capable: true, title: 'Asterismo', statusBarStyle: 'black-translucent' },
}

export const viewport = {
  themeColor: '#0a0d1c',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-PT">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@100;200;300;400;500&display=swap" rel="stylesheet" />
      </head>
      <body>
        <div className="sky" aria-hidden="true" />
        <div className="stars" aria-hidden="true" />
        {children}
        <script src="/register-sw.js" defer></script>
      </body>
    </html>
  )
}
