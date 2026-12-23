import React from 'react';
import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { CountryProvider } from '@/Context/context/CountryContext';
import { ShopStatusProvider } from '@/Context/context/ShopStatusContext';
import { isShopLimited, isShopOpen } from '@/utils/shopStatus/shopStatus';
import { detectCountry } from '@/utils/detectCountry/detectCountry';
import AppProviders from './Providers/AppProviders';
import PostHogProvider from './Providers/PostHogProvider';
import PostHogPageView from './Providers/PostHogPageView';
import LayoutWithCart from '../components/LayoutWithCart/layoutWithCart';
import CookieConsentModal from '../components/CookieConsentModal/cookieConsent';
import ScrollManager from '@/components/ScrollManager/ScrollManager';

import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://www.reveillerstudios.com'),
  title: {
    default: 'Reveiller Studios',
    template: '%s | Reveiller Studios',
  },
  description:
    "Reimagining fashion through rebellion and refinement. Destroy, reconstruct, reveal.<br></br> Our tailored garments fuse quality fabrics, limited runs, and raw design energy into wearable art. Built for those who resist the ordinary.",
  openGraph: {
    type: 'website',
    siteName: 'Reveiller Studios',
    url: 'https://www.reveillerstudios.com',
    images: [
      {
        url: '/og.png',
        width: 1200,
        height: 630,
        alt: 'Reveiller Studios',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Reveiller Studios',
    description:
      "Reimagining fashion through rebellion and refinement. Destroy, reconstruct, reveal.<br></br> Our tailored garments fuse quality fabrics, limited runs, and raw design energy into wearable art. Built for those who resist the ordinary.",
    images: ['https://www.reveillerstudios.com/og.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, 'max-image-preview': 'large' },
  },
  alternates: {
    canonical: '/',
  },
};

// export const viewport: Viewport = {
//   width: 'device-width',
//   initialScale: 1,
// };

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const country = await detectCountry();

  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="https://use.typekit.net/vme8jfg.css" />
      </head>
      <body>
        {/* Klaviyo onsite script: renders the popup forms built in Klaviyo. */}
        <Script
          id="klaviyo-onsite"
          src="https://static.klaviyo.com/onsite/js/SjGHbz/klaviyo.js?company_id=SjGHbz"
          strategy="afterInteractive"
        />
      <PostHogProvider>
        <AppProviders>
          <PostHogPageView />
          <ScrollManager/>
          <CookieConsentModal />
          <CountryProvider country={country}>
            <ShopStatusProvider hasCollections={isShopOpen() && !isShopLimited()}>
              <LayoutWithCart>
                {children}
              </LayoutWithCart>
            </ShopStatusProvider>
          </CountryProvider>
        </AppProviders>
      </PostHogProvider>
      </body>
    </html>
  );
}
