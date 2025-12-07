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
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/components/ui/sidebar';
import {
  LayoutGrid,
  Calendar,
  BarChart2,
  FileOutput,
  UserCheck,
  Briefcase,
  Users,
  UserCog,
  Bell,
  Settings,
  Badge,
  LogOut,
  Download,
  Building,
} from 'lucide-react';
import { Logo } from '@/components/landing/logo';
import { Button } from '../ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { cn } from '@/lib/utils';
import { Separator } from '../ui/separator';

const mainNav = [
  { href: '/dashboard', label: 'Overview', icon: LayoutGrid },
  { href: '/dashboard/schedule', label: 'Schedule & Classes', icon: Calendar },
  { href: '/dashboard/analytics', label: 'Analytics', icon: BarChart2 },
  { href: '/dashboard/reports', label: 'Reports', icon: FileOutput },
  { href: '/dashboard/export', label: 'Export Data', icon: Download },
];

const attendanceNav = [
  { href: '/dashboard/mark-student', label: 'Mark Attendance - St...', icon: UserCheck },
  { href: '/dashboard/mark-employee', label: 'Mark Attenda...', icon: Briefcase, pro: true },
];

const managementNav = [
    { href: '/dashboard/manage-departments', label: 'Manage Departments', icon: Building },
    { href: '/dashboard/manage-students', label: 'Manage Students', icon: UserCog },
    { href: '/dashboard/manage-employees', label: 'Manage Empl...', icon: Users, pro: true },
    { href: '/dashboard/manage-teachers', label: 'Manage Teachers', icon: UserCog },
];

const otherNav = [
    { href: '/dashboard/notifications', label: 'Notifications', icon: Bell },
    { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];


export default function DashboardSidebar() {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href;

  const renderNav = (items: {href: string, label: string, icon: any, pro?: boolean}[]) => (
    <SidebarMenu>
        {items.map(({ href, label, icon: Icon, pro }) => (
            <SidebarMenuItem key={href}>
                <Link href={href} passHref>
                    <SidebarMenuButton isActive={isActive(href)} className="justify-start">
                        <Icon className="h-4 w-4" />
                        <span>{label}</span>
                        {pro && <Badge variant="outline" className="ml-auto bg-primary/10 text-primary">Pro</Badge>}
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
        ))}
    </SidebarMenu>
  )

  return (
    <SidebarContent>
        <SidebarHeader>
            <Logo/>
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
                     <Link href="/" passHref>
                        <SidebarMenuButton className="justify-start">
                            <LogOut className="h-4 w-4" />
                            <span>Logout</span>
                        </SidebarMenuButton>
                    </Link>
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
