'use client';
import { usePathname } from 'next/navigation';
import DashboardSidebar from '@/components/dashboard/sidebar';
import { SidebarProvider, Sidebar, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // Dont show sidebar on the teacher dashboard
  if (pathname.startsWith('/dashboard/teacher')) {
    return (
       <div className="min-h-screen w-full flex flex-col">
          <main className="flex-1 p-4 sm:p-8 bg-muted/40">
              {children}
          </main>
      </div>
    )
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <DashboardSidebar setActiveComponent={() => {}}/>
      </Sidebar>
      <SidebarInset>
        <div className="min-h-screen w-full flex flex-col">
          <header className="sticky top-0 z-10 flex h-[57px] items-center gap-1 border-b bg-background px-4">
              <SidebarTrigger />
              <h1 className="text-xl font-semibold capitalize">
                {pathname.split('/').pop()?.replace(/-/g, ' ')}
              </h1>
          </header>
          <main className="flex-1 p-4 sm:p-8 bg-muted/40">
              {children}
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
