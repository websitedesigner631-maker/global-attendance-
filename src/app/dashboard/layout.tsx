'use client';
import { useState } from 'react';
import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import DashboardSidebar from '@/components/dashboard/sidebar';
import Analytics from '@/components/dashboard/analytics';
import Reports from '@/components/dashboard/reports';
import ExportData from '@/components/dashboard/export-data';
import ManageStudents from '@/components/dashboard/manage-students';
import ManageTeachers from '@/components/dashboard/manage-teachers';
import Notifications from '@/components/dashboard/notifications';
import Settings from '@/components/dashboard/settings';
import Schedule from '@/components/dashboard/schedule';
import ManageDepartments from '@/components/dashboard/manage-departments';

const componentMap: { [key: string]: React.FC<any> } = {
  overview: ManageDepartments,
  'manage-departments': ManageDepartments,
  schedule: Schedule,
  analytics: Analytics,
  reports: Reports,
  export: ExportData,
  'manage-students': ManageStudents,
  'manage-teachers': ManageTeachers,
  notifications: Notifications,
  settings: Settings,
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [activeComponent, setActiveComponent] = useState('overview');

  const ActiveComponent = componentMap[activeComponent] || ManageDepartments;

  return (
    <SidebarProvider>
      <div className="flex h-screen">
        <Sidebar>
          <DashboardSidebar setActiveComponent={setActiveComponent} />
        </Sidebar>
        <SidebarInset>
            <div className="p-4 sm:p-8 h-full overflow-y-auto">
                <ActiveComponent />
            </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
