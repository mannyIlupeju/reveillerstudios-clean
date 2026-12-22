import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import ShopWaitlistForm from '@/components/Waitlist/ShopWaitlistForm';

// Standalone signup page, only reached through its shared link
// (Instagram, TikTok, emails). Not linked from the site and kept out of search.
export const metadata: Metadata = {
  title: 'Join the community',
  description: 'Sign up for updates on drops and new releases from Reveiller Studios.',
  alternates: { canonical: 'https://www.reveillerstudios.com/join' },
  robots: { index: false, follow: false },
  openGraph: {
    title: 'Join the RVS community',
    description: 'Sign up for updates on drops and new releases.',
    url: 'https://www.reveillerstudios.com/join',
    siteName: 'Reveiller Studios',
    images: [{ url: '/images/password-bg-poster.jpg' }],
  },
};

export default function JoinPage() {
  return (
    <div className="min-h-[100dvh] bg-black flex flex-col items-center justify-center gap-8 px-4 py-10">
      <Image src="/images/RVSWHITE.svg" alt="Reveiller Studios" width={260} height={56} priority className="w-56 h-auto" />
      <div className="w-full max-w-md">
        <ShopWaitlistForm
          heading="Join the RVS community"
          message="Sign up for updates on exclusive drops and new releases."
          buttonLabel="SUBSCRIBE"
        />
      </div>
      <p className="text-xs text-white/50">
        <Link href="/privacy" className="underline">Privacy Policy</Link>
        {' · '}
        <Link href="/" className="underline">reveillerstudios.com</Link>
      </p>
    </div>
  );
}
