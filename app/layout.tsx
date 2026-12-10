import type { Metadata, Viewport } from 'next';
import { SiteFooter } from '@/components/SiteFooter';
import { SvgDefs } from '@/components/SvgDefs';
import { SITE } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.origin),
  title: {
    default: SITE.lab,
    template: `%s · ${SITE.lab}`,
  },
  description: SITE.tagline,
  openGraph: {
    type: 'website',
    siteName: SITE.lab,
    title: SITE.lab,
    description: SITE.tagline,
    images: [{ url: '/assets/img/og.jpg', width: 1200, height: 630, alt: SITE.lab }],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE.lab,
    description: SITE.tagline,
    images: ['/assets/img/og.jpg'],
  },
  icons: {
    icon: [{ url: '/favicon.png', type: 'image/png' }],
    apple: [{ url: '/apple-touch-icon.png' }],
  },
};

export const viewport: Viewport = {
  themeColor: '#0e0d0c',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link
          rel="preload"
          href="/assets/fonts/anton.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/assets/fonts/plex-mono-400.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js')",
          }}
        />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <SvgDefs />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
