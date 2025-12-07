'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import ManageClasses from '@/components/dashboard/manage-classes';
import { useParams } from 'next/navigation';

export default function ManageClassesPage() {
  const params = useParams<{ departmentId: string; yearId: string }>();

  return (
    <div className="w-full min-h-screen flex flex-col bg-muted/40">
      <header className="flex h-16 items-center justify-between border-b bg-background px-4 md:px-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" asChild>
            <Link href="/dashboard/manage-departments">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <h1 className="text-xl font-semibold md:text-2xl">
            Manage Classes
          </h1>
        </div>
      </header>
      <div className="flex-1 p-4 sm:p-8">
        <ManageClasses departmentId={params.departmentId} yearId={params.yearId} />
      </div>
    </div>
  );
}
