'use client';
import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
} from '@/components/ui/sidebar';
import DashboardSidebar from '@/components/dashboard/sidebar';
import DashboardHeader from '@/components/dashboard/header';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  return (
    <SidebarProvider>
      <div className="flex h-screen">
        <Sidebar>
          <DashboardSidebar setActiveComponent={() => {}} />
        </Sidebar>
        <SidebarInset>
          <DashboardHeader />
          <div className="p-4 sm:p-8 h-[calc(100vh-4rem)] overflow-y-auto">
            {children}
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
