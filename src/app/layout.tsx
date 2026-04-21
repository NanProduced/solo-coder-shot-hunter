import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'AI Image Hunter - 智能图片搜索',
  description: '使用AI能力智能搜索高质量图片，支持Pexels和Unsplash，通过多模态embedding计算图文相似度',
  keywords: ['AI图片搜索', 'Pexels', 'Unsplash', '图片下载', '高质量图片', 'AI搜索'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN" className={inter.variable}>
      <body className="min-h-screen bg-background text-foreground antialiased">
        {children}
      </body>
    </html>
  )
}
