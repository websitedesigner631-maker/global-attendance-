'use client';

import { SidebarTrigger } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

export default function DashboardHeader() {
  return (
    <header className="flex h-16 items-center justify-between border-b bg-background px-4 md:px-6">
      <div className="flex items-center gap-4">
        <SidebarTrigger className="md:hidden" />
        <h1 className="text-xl font-semibold md:text-2xl">Dashboard Overview</h1>
      </div>
       <Button variant="ghost" size="icon" className="rounded-full">
            <X className="h-5 w-5" />
            <span className="sr-only">Close</span>
        </Button>
    </header>
  );
}
