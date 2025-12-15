'use client';

import AnalyticsPreview from '@/components/landing/analytics-preview';
import Features from '@/components/landing/features';
import Footer from '@/components/landing/footer';
import Header from '@/components/landing/header';
import Hero from '@/components/landing/hero';
import HowItWorks from '@/components/landing/how-it-works';
import Testimonials from '@/components/landing/testimonials';

export default function Home() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1">
        <div className="h-screen flex flex-col justify-center">
            <Hero />
        </div>
        <div className="h-screen flex flex-col justify-center">
           <Features />
        </div>
        <div className="h-screen flex flex-col justify-center">
            <HowItWorks />
        </div>
        <div className="h-screen flex flex-col justify-center">
            <AnalyticsPreview />
        </div>
        <div className="h-screen flex flex-col justify-center">
            <Testimonials />
        </div>
         <div className="h-screen flex flex-col justify-end">
            <Footer />
        </div>
      </main>
    </div>
  );
}
