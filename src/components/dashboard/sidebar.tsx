'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarHeader,
  SidebarGroup,
  SidebarGroupLabel,
} from '@/components/ui/sidebar';
import {
  LayoutGrid,
  Calendar,
  BarChart3,
  FileText,
  Download,
  UserCheck,
  Briefcase,
  Users,
  UserCog,
  Bell,
  Settings,
  LogOut,
  Home,
} from 'lucide-react';
import { Logo } from '@/components/landing/logo';
import { Separator } from '../ui/separator';
import { useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { Button } from '../ui/button';
import { useState } from 'react';

const mainNav = [
  { href: 'overview', label: 'Overview', icon: LayoutGrid },
  { href: 'schedule', label: 'Schedule & Classes', icon: Calendar },
  { href: 'analytics', label: 'Analytics', icon: BarChart3 },
  { href: 'reports', label: 'Reports', icon: FileText },
  { href: 'export', label: 'Export Data', icon: Download },
];

const attendanceNav = [
  { href: 'manage-departments', label: 'Mark Attendance', icon: UserCheck },
];

const managementNav = [
  { href: 'manage-students', label: 'Manage Students', icon: Users },
  { href: 'manage-teachers', label: 'Manage Teachers', icon: UserCog },
];

const otherNav = [
  { href: 'notifications', label: 'Notifications', icon: Bell },
  { href: 'settings', label: 'Settings', icon: Settings },
];

export default function DashboardSidebar({ setActiveComponent }: { setActiveComponent: (component: string) => void }) {
  const pathname = usePathname();
  const auth = useAuth();
  const router = useRouter();
  const [activeItem, setActiveItem] = useState('overview');

  const handleLogout = () => {
    signOut(auth).then(() => {
      router.push('/');
    });
  };

  const handleNavClick = (href: string) => {
    setActiveComponent(href);
    setActiveItem(href);
  };

  const renderNav = (items: { href: string; label: string; icon: any; pro?: boolean }[]) => (
    <SidebarMenu>
      {items.map(({ href, label, icon: Icon, pro }) => (
        <SidebarMenuItem key={href}>
          <SidebarMenuButton 
            isActive={activeItem === href} 
            className="justify-start"
            onClick={() => handleNavClick(href)}
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );

  return (
    <SidebarContent>
      <SidebarHeader>
        <Logo />
      </SidebarHeader>

      <SidebarGroup>
        <SidebarGroupLabel>MAIN</SidebarGroupLabel>
        {renderNav(mainNav)}
      </SidebarGroup>
      
      <SidebarGroup>
        <SidebarGroupLabel>ATTENDANCE</SidebarGroupLabel>
        {renderNav(attendanceNav)}
      </SidebarGroup>

      <SidebarGroup>
        <SidebarGroupLabel>MANAGEMENT</SidebarGroupLabel>
        {renderNav(managementNav)}
      </SidebarGroup>

      <SidebarGroup className="mt-auto">
        <Separator className="my-2" />
        <SidebarGroupLabel>OTHER</SidebarGroupLabel>
        {renderNav(otherNav)}
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton className="justify-start" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
           <SidebarMenuItem>
             <Link href="/" passHref>
                <SidebarMenuButton className="justify-start">
                    <Home className="h-4 w-4" />
                    <span>Back to Home</span>
                </SidebarMenuButton>
             </Link>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>
    </SidebarContent>
  );
}
