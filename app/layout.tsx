import type { Metadata, Viewport } from 'next';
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
    images: [{ url: '/assets/img/atlas.jpg', width: 1200, height: 630, alt: SITE.lab }],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE.lab,
    description: SITE.tagline,
    images: ['/assets/img/atlas.jpg'],
  },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.png', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png' }],
  },
};

export const viewport: Viewport = {
  themeColor: '#e3f0ff',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preload"
          href="/assets/fonts/inter-tight.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <a className="jump" href="#main">
          Skip to content
        </a>

        {children}
      </body>
    </html>
  );
}
