import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Script from 'next/script';
import { ThemeProvider } from '@/components/theme-provider';
import { AppShell } from '@/app/components/app-shell';
import './globals.css';
import './social-bar.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: {
    default: 'Musonda Salimu | IT Specialist',
    template: '%s | Musonda Salimu',
  },
  description:
    'Professional portfolio of Musonda Salimu — IT Specialist focused on AI-powered software, cybersecurity, cloud technologies, tutoring, and practical digital tools.',
  openGraph: {
    title: 'Musonda Salimu | IT Specialist',
    description:
      'AI-powered software, cybersecurity, cloud technologies, tutoring, and practical digital tools.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning style={{ scrollBehavior: 'smooth' }}>
      <body className={`${inter.variable} font-sans antialiased selection:bg-primary/20`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
          <AppShell>{children}</AppShell>
        </ThemeProvider>
        <Script
          src="https://app.fastbots.ai/embed.js"
          strategy="lazyOnload"
          data-bot-id="cmh8c3c0903nhqq1lewbb5fyu"
        />
      </body>
    </html>
  );
}
