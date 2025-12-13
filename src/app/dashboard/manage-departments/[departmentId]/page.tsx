'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import ManageYears from '@/components/dashboard/manage-years';
import { useParams } from 'next/navigation';

export default function ManageYearsPage() {
  const params = useParams();
  const departmentId = params.departmentId as string;

  return (
    <div className="w-full min-h-screen flex flex-col bg-muted/40 p-4 sm:p-8">
      <div className="mb-4">
          <Button variant="outline" asChild>
            <Link href="/dashboard/manage-departments">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Departments
            </Link>
          </Button>
      </div>
      <div className="flex-1">
        <ManageYears departmentId={departmentId} />
      </div>
    </div>
  );
}
