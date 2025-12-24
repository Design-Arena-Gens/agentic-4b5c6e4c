import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'StudyBuddy - AI Study Assistant',
  description: 'Your personal AI study companion to help you prepare for exams with confidence',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  )
}
