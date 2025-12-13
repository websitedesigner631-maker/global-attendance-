'use client';
import ExportData from '@/components/dashboard/export-data';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function ExportPage() {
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
      <ExportData />
    </div>
  );
}
