'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, Suspense } from 'react';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Logo } from '@/components/landing/logo';

function LoadingComponent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const redirectUrl = searchParams.get('redirect') || '/dashboard';
    const timer = setTimeout(() => {
      router.replace(redirectUrl);
    }, 1000); // 1-second delay for the loading feel

    return () => clearTimeout(timer);
  }, [router, searchParams]);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-black p-4 gap-6">
      <Logo />
      <LoadingSpinner className="h-12 w-12" />
      <p className="text-muted-foreground animate-pulse">
        Loading your experience...
      </p>
    </div>
  );
}

export default function LoadingPage() {
    return (
        <Suspense fallback={<div></div>}>
            <LoadingComponent />
        </Suspense>
    )
}
