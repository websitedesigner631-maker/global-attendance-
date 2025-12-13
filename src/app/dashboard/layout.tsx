'use client';
import { usePathname } from 'next/navigation';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen w-full flex flex-col bg-muted/40">
      <main className="flex-1 p-4 sm:p-8">
        {children}
      </main>
    </div>
  );
}
