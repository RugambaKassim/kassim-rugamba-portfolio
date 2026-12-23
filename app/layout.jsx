import './globals.css';
import './styles/site.css';
import './styles/collections.css';
import './styles/reader.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Kassim Rugamba',
    template: '%s — Kassim Rugamba',
  },
  description:
    'Kassim Rugamba is an undergraduate researcher, entrepreneur and writer exploring chemical engineering, artificial intelligence, sustainable development and human potential.',
  applicationName: 'Kassim Rugamba',
  authors: [{ name: 'Kassim Rugamba' }],
  openGraph: {
    title: 'Kassim Rugamba',
    description:
      'Researcher, entrepreneur, student leader and writer exploring chemical engineering, artificial intelligence, sustainable development and human potential.',
    type: 'website',
    siteName: 'Kassim Rugamba',
  },
  twitter: {
    card: 'summary',
    title: 'Kassim Rugamba',
    description: 'Researcher, entrepreneur, student leader and writer.',
  },
  robots: { index: true, follow: true },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#F8F5EF',
};

export const dynamic = 'force-dynamic';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Inter:wght@300..700&family=Lora:ital,wght@0,400..600;1,400..600&family=Cormorant+Garamond:ital,wght@0,400..700;1,400..700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
