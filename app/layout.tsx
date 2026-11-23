import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import './globals.css'
export const metadata: Metadata = { title: 'Weekend Reviews — know a place before you go', description: 'Honest, recent traveller ratings, photos, and local updates for destinations across India.', generator: 'Weekend Reviews' }
export const viewport: Viewport = { colorScheme: 'light dark', themeColor: [{ media: '(prefers-color-scheme: light)', color: '#f7f3e9' }, { media: '(prefers-color-scheme: dark)', color: '#161a18' }] }
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body className="antialiased">{children}{process.env.NODE_ENV==='production'&&<Analytics/>}</body></html>}
