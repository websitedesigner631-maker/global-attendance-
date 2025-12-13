'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarHeader,
  SidebarFooter,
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
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Separator } from '../ui/separator';
import { useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { Button } from '../ui/button';

const mainNav = [
  { href: '/dashboard/overview', label: 'Overview', icon: LayoutGrid },
  { href: '/dashboard/schedule', label: 'Schedule & Classes', icon: Calendar },
  { href: '/dashboard/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/dashboard/reports', label: 'Reports', icon: FileText },
  { href: '/dashboard/export', label: 'Export Data', icon: Download },
];

const attendanceNav = [
  { href: '/dashboard/manage-departments', label: 'Mark Attendance', icon: UserCheck },
];

const managementNav = [
  { href: '/dashboard/manage-students', label: 'Manage Students', icon: Users },
  { href: '/dashboard/manage-teachers', label: 'Manage Teachers', icon: UserCog },
];

const otherNav = [
  { href: '/dashboard/notifications', label: 'Notifications', icon: Bell },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export default function DashboardSidebar() {
  const pathname = usePathname();
  const auth = useAuth();
  const router = useRouter();
  const isActive = (href: string) => pathname.startsWith(href);

  const handleLogout = () => {
    signOut(auth).then(() => {
      router.push('/');
    });
  };

  const renderNav = (items: { href: string; label: string; icon: any; pro?: boolean }[]) => (
    <SidebarMenu>
      {items.map(({ href, label, icon: Icon, pro }) => (
        <SidebarMenuItem key={href}>
          <Link href={href} passHref>
            <SidebarMenuButton isActive={isActive(href)} className="justify-start">
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </SidebarMenuButton>
          </Link>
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
        <SidebarMenu>
             <SidebarMenuItem>
                <Link href="/dashboard" passHref>
                    <SidebarMenuButton isActive={pathname === '/dashboard'} className="justify-start">
                    <Home className="h-4 w-4" />
                    <span>My Services</span>
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
        </SidebarMenu>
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
        </SidebarMenu>
      </SidebarGroup>

      <Separator className="my-2" />

      <SidebarFooter>
        <div className="flex items-center gap-3 p-2 rounded-md">
          <Avatar className="h-10 w-10">
            <AvatarImage src="https://picsum.photos/seed/10/100/100" alt="User" />
            <AvatarFallback>U</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="font-semibold text-sm">AttendEase</span>
            <span className="text-xs text-muted-foreground">Professional Plan</span>
          </div>
        </div>
      </SidebarFooter>
    </SidebarContent>
  );
}
