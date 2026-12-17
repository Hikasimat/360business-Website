import type { Metadata } from 'next';
import { Cormorant_Garamond, Crimson_Pro } from 'next/font/google';
import './globals.css';

const cormorantGaramond = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const crimsonPro = Crimson_Pro({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-crimson',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://worldbusiness360.com';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: '360 Business — Global News & Editorial Platform',
    template: '%s | 360 Business',
  },
  description:
    'An elegant global news platform covering Industries, Technology, and Economics across key international markets, published in partnership with Plus UAE.',
  keywords: [
    '360 Business',
    'Global Business News',
    'Industries',
    'Technology',
    'Economics',
    'UAE Business News',
    'Plus UAE',
  ],
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: '360 Business — Global News & Editorial Platform',
    description:
      'An elegant global news platform covering Industries, Technology, and Economics across key international markets, published in partnership with Plus UAE.',
    type: 'website',
    siteName: '360 Business',
  },
  twitter: {
    card: 'summary_large_image',
    title: '360 Business — Global News & Editorial Platform',
    description:
      'An elegant global news platform covering Industries, Technology, and Economics across key international markets, published in partnership with Plus UAE.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsMediaOrganization',
    name: '360 Business',
    url: siteUrl,
    description:
      'Global business news platform covering Industries, Technology, and Economics across key international markets.',
  };

  return (
    <html
      lang="en"
      className={`${cormorantGaramond.variable} ${crimsonPro.variable}`}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
