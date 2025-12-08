'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AnalyticsPreview from '@/components/landing/analytics-preview';
import Features from '@/components/landing/features';
import Footer from '@/components/landing/footer';
import Header from '@/components/landing/header';
import Hero from '@/components/landing/hero';
import HowItWorks from '@/components/landing/how-it-works';
import Pricing from '@/components/landing/pricing';
import Testimonials from '@/components/landing/testimonials';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const hasCompletedSetup = localStorage.getItem('setupComplete');
    if (hasCompletedSetup === 'true') {
      router.push('/auth');
    }
  }, [router]);

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1">
        <Hero />
        <Features />
        <HowItWorks />
        <AnalyticsPreview />
        <Testimonials />
        <Pricing />
      </main>
      <Footer />
    </div>
  );
}
