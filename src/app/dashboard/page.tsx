'use client';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';

export default function DashboardRootPage() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === '/dashboard') {
      router.replace('/dashboard/overview');
    }
  }, [pathname, router]);

  return (
      <div className="w-full h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
  );
}
