'use client';
import ManageDepartments from '@/components/dashboard/manage-departments';
import { Button } from '@/components/ui/button';
import { ArrowRight, X } from 'lucide-react';
import Link from 'next/link';

export default function ManageDepartmentsPage() {
  return (
    <div className="w-full min-h-screen flex flex-col bg-muted/40">
      <header className="flex h-16 items-center justify-between border-b bg-background px-4 md:px-6">
        <h1 className="text-xl font-semibold md:text-2xl">
          Manage Departments
        </h1>
        <Button variant="ghost" size="icon" className="rounded-full" asChild>
          <Link href="/dashboard">
            <X className="h-5 w-5" />
            <span className="sr-only">Close</span>
          </Link>
        </Button>
      </header>
      <div className="flex-1 flex flex-col items-center p-4 sm:p-8">
        <div className="w-full max-w-4xl flex-1 flex flex-col">
          <div className="flex-1">
            <ManageDepartments />
          </div>
          <div className="mt-8 flex justify-end">
            <Button asChild>
              <Link href="/dashboard">
                Continue to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
