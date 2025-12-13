'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import ManageClasses from '@/components/dashboard/manage-classes';
import { useParams } from 'next/navigation';

export default function ManageClassesPage() {
  const params = useParams();
  const departmentId = params.departmentId as string;
  const yearId = params.yearId as string;

  return (
    <div className="w-full min-h-screen flex flex-col bg-muted/40 p-4 sm:p-8">
      <div className="mb-4">
          <Button variant="outline" asChild>
            <Link href={`/dashboard/manage-departments/${departmentId}`}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Years
            </Link>
          </Button>
      </div>
      <div className="flex-1">
        <ManageClasses departmentId={departmentId} yearId={yearId} />
      </div>
    </div>
  );
}
