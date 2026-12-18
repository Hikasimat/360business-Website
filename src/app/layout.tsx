import type { Metadata } from 'next';
import { Bodoni_Moda, Cormorant_Garamond, Crimson_Pro } from 'next/font/google';
import './globals.css';

const bodoniModa = Bodoni_Moda({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-bodoni',
  display: 'swap',
});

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
    default: 'Business — Global News & Editorial Platform',
    template: '%s | Business',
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
    images: [{ url: '/images/logo-360.jpg', width: 1024, height: 1024, alt: '360 Business Logo' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: '360 Business — Global News & Editorial Platform',
    description:
      'An elegant global news platform covering Industries, Technology, and Economics across key international markets, published in partnership with Plus UAE.',
    images: ['/images/logo-360.jpg'],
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
    logo: `${siteUrl}/images/logo-360.jpg`,
    description:
      'Global business news platform covering Industries, Technology, and Economics across key international markets.',
  };

  return (
    <html
      lang="en"
      className={`${bodoniModa.variable} ${cormorantGaramond.variable} ${crimsonPro.variable}`}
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
