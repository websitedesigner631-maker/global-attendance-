'use client';

import { usePathname, useRouter } from 'next/navigation';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { X, ArrowLeft } from 'lucide-react';
import { useMemo } from 'react';
import Link from 'next/link';

const getTitle = (pathname: string) => {
    if (pathname.includes('/manage-departments')) {
        if (pathname.split('/').length > 5) return 'Student Attendance';
        if (pathname.split('/').length > 4) return 'Manage Classes';
        if (pathname.split('/').length > 3) return 'Manage Years';
        return 'Manage Departments';
    }
    if (pathname.startsWith('/dashboard/overview')) return 'Dashboard Overview';
    if (pathname.startsWith('/dashboard/schedule')) return 'Schedule & Classes';
    if (pathname.startsWith('/dashboard/analytics')) return 'Analytics Dashboard';
    if (pathname.startsWith('/dashboard/reports')) return 'Reports';
    if (pathname.startsWith('/dashboard/export')) return 'Export Data';
    if (pathname.startsWith('/dashboard/mark-student')) return 'Student Attendance';
    if (pathname.startsWith('/dashboard/manage-students')) return 'Manage Students';
    if (pathname.startsWith('/dashboard/manage-teachers')) return 'Manage Teachers';
    if (pathname.startsWith('/dashboard/notifications')) return 'Notifications';
    if (pathname.startsWith('/dashboard/settings')) return 'Settings';
    return 'Dashboard';
}

export default function DashboardHeader() {
    const pathname = usePathname();
    const router = useRouter();
    const title = useMemo(() => getTitle(pathname), [pathname]);

  return (
    <header className="flex h-16 items-center justify-between border-b bg-background px-4 md:px-6 sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <SidebarTrigger className="md:hidden" />
        <h1 className="text-xl font-semibold md:text-2xl">{title}</h1>
      </div>
       <Button variant="ghost" size="icon" className="rounded-full" asChild>
            <Link href="/dashboard">
              <X className="h-5 w-5" />
              <span className="sr-only">Close</span>
            </Link>
        </Button>
    </header>
  );
}
