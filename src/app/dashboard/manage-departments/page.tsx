'use client';
import ManageDepartments from '@/components/dashboard/manage-departments';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function ManageDepartmentsPage() {
  return (
    <div className="w-full min-h-screen flex flex-col items-center bg-muted/40 p-4 sm:p-8">
      <div className="w-full max-w-4xl">
        <ManageDepartments />
        <div className="mt-8 flex justify-end">
          <Button asChild>
            <Link href="/dashboard">
              Continue to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
