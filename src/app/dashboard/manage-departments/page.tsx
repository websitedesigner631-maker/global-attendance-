'use client';
import ManageDepartments from '@/components/dashboard/manage-departments';
import { Button } from '@/components/ui/button';
import { X, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function ManageDepartmentsPage() {
  const router = useRouter();
  return (
    <div className="w-full min-h-screen flex flex-col bg-muted/40">
      <header className="flex h-16 items-center justify-between border-b bg-background px-4 md:px-6">
        <div className="flex items-center gap-4">
           <Button variant="outline" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only">Back</span>
          </Button>
          <h1 className="text-xl font-semibold md:text-2xl">
            Manage Departments
          </h1>
        </div>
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
        </div>
      </div>
    </div>
  );
}
