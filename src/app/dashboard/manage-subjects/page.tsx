'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import ManageSubjects from '@/components/dashboard/manage-subjects';
import { useParams } from 'next/navigation';

export default function ManageSubjectsPage() {
  const { departmentId } = useParams() as { departmentId: string };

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
        <ManageSubjects />
      </div>
    </div>
  );
}
