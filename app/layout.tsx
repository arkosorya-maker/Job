import type { Metadata } from 'next';
import { Inter, Noto_Sans_Arabic } from 'next/font/google';
import Link from 'next/link';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });
const arabic = Noto_Sans_Arabic({ subsets: ['arabic'], variable: '--font-arabic' });

export const metadata: Metadata = {
  title: 'پۆرتاڵی هەلی کار',
  description: 'باشترین هەلی کار بدۆزەوە یان سیڤییەکەت بنێرە بە شێوازێکی ئاسان و خێرا.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ku" dir="rtl" className={`${inter.variable} ${arabic.variable}`}>
      <body className="min-h-screen flex flex-col font-arabic bg-muted/30" suppressHydrationWarning>
        <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="container mx-auto max-w-7xl px-4 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight">
              <span className="bg-primary text-primary-foreground px-2 py-1 rounded-md text-sm">کار</span>
              پۆرتاڵ
            </Link>
            <nav className="flex items-center gap-4 text-sm font-medium">
              <Link href="/" className="hover:text-primary transition-colors">گەڕان بەدوای کار</Link>
              <Link href="/admin/cvs" className="hover:text-primary transition-colors">لیستی سیڤییەکان</Link>
              <Link href="/employer/jobs/new" className="hover:text-primary transition-colors border px-3 py-1 rounded-md bg-primary text-primary-foreground">دانانی هەلی کار</Link>
            </nav>
          </div>
        </header>
        <main className="flex-1 flex flex-col">
          {children}
        </main>
      </body>
    </html>
  );
}

