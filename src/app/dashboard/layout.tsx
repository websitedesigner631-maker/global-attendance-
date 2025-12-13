'use client';
import { usePathname, useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { useEffect, useState } from 'react';
import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import DashboardSidebar from '@/components/dashboard/sidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const pathname = usePathname();
  const [activeComponent, setActiveComponent] = useState<React.ReactNode | null>(null);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/auth');
    }
  }, [user, isUserLoading, router]);

   useEffect(() => {
    // Determine which component to render based on the pathname
    if (pathname.startsWith('/dashboard/overview')) {
      // Lazy load components
      import('@/components/dashboard/manage-departments').then(mod => setActiveComponent(<mod.default />));
    } else if (pathname.startsWith('/dashboard/schedule')) {
      import('@/components/dashboard/schedule').then(mod => setActiveComponent(<mod.default />));
    } else if (pathname.startsWith('/dashboard/analytics')) {
      import('@/components/dashboard/analytics').then(mod => setActiveComponent(<mod.default />));
    } else if (pathname.startsWith('/dashboard/reports')) {
      import('@/components/dashboard/reports').then(mod => setActiveComponent(<mod.default />));
    } else if (pathname.startsWith('/dashboard/export')) {
      import('@/components/dashboard/export-data').then(mod => setActiveComponent(<mod.default />));
    } else if (pathname.startsWith('/dashboard/manage-departments')) {
      const parts = pathname.split('/');
      const departmentId = parts[3];
      const yearId = parts[4];
      const classId = parts[5];
      if (classId) {
        import('@/app/dashboard/manage-departments/[departmentId]/[yearId]/[classId]/attendance/page').then(mod => setActiveComponent(<mod.default />));
      } else if (yearId) {
        import('@/app/dashboard/manage-departments/[departmentId]/[yearId]/page').then(mod => setActiveComponent(<mod.default />));
      } else if (departmentId) {
        import('@/app/dashboard/manage-departments/[departmentId]/page').then(mod => setActiveComponent(<mod.default />));
      } else {
        import('@/components/dashboard/manage-departments').then(mod => setActiveComponent(<mod.default />));
      }
    } else if (pathname.startsWith('/dashboard/manage-students')) {
      import('@/components/dashboard/manage-students').then(mod => setActiveComponent(<mod.default />));
    } else if (pathname.startsWith('/dashboard/manage-teachers')) {
      import('@/components/dashboard/manage-teachers').then(mod => setActiveComponent(<mod.default />));
    } else if (pathname.startsWith('/dashboard/notifications')) {
      import('@/components/dashboard/notifications').then(mod => setActiveComponent(<mod.default />));
    } else if (pathname.startsWith('/dashboard/settings')) {
      import('@/components/dashboard/settings').then(mod => setActiveComponent(<mod.default />));
    } else {
       if (pathname === '/dashboard' || pathname === '/dashboard/') {
        router.replace('/dashboard/overview');
      }
      // Render children for routes not handled by the sidebar, or while loading
      setActiveComponent(children);
    }
  }, [pathname, children, router]);

  if (isUserLoading || !user) {
    return (
      <div className="w-full h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <DashboardSidebar />
      </Sidebar>
      <SidebarInset>
        <div className="p-4 sm:p-8">
           {activeComponent || children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
