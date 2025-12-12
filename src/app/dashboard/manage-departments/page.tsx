'use client';
import ManageDepartments from '@/components/dashboard/manage-departments';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function ManageDepartmentsPage() {
  return (
    <div className="w-full min-h-screen flex flex-col bg-muted/40 p-4 sm:p-8">
       <div className="mb-4">
        <Button variant="outline" asChild>
          <Link href="/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Services
          </Link>
        </Button>
      </div>
      <div className="w-full max-w-4xl mx-auto flex-1 flex flex-col">
        <div className="flex-1">
          <ManageDepartments />
        </div>
      </div>
    </div>
  );
}
