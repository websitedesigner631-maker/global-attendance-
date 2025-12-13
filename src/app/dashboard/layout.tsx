'use client';
import DashboardHeader from '@/components/dashboard/header';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  return (
    <div className="min-h-screen w-full flex flex-col">
        <DashboardHeader />
        <main className="flex-1 p-4 sm:p-8 bg-muted/40">
            {children}
        </main>
    </div>
  );
}
