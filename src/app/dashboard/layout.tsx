'use client';
import { usePathname, useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { useEffect } from 'react';
import DashboardHeader from './header';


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
  
  if(pathname === '/dashboard') {
    return (
       <div className="flex flex-col h-screen">
          <main className="flex-1 p-4 md:p-8 overflow-y-auto">
            {children}
          </main>
        </div>
    )
  }

  return (
    <div className="flex flex-col h-screen">
        <DashboardHeader />
        <main className="flex-1 p-4 md:p-8 overflow-y-auto bg-muted/40">
            {children}
        </main>
    </div>
  );
}
