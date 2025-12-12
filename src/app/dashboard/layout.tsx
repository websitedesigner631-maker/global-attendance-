'use client';
import { usePathname, useRouter } from 'next/navigation';
import DashboardHeader from '@/components/dashboard/header';
import { useUser } from '@/firebase';
import { useEffect } from 'react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const pathname = usePathname();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/auth');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) {
    return (
      <div className="w-full h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  // Don't show the main dashboard layout for the setup flow
  if (pathname.startsWith('/dashboard/manage-departments') || pathname.startsWith('/dashboard/overview')) {
    return <>{children}</>;
  }
  
  return (
    <div className="flex flex-col h-screen">
      <DashboardHeader />
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
