'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import MarkStudentAttendance from '@/components/dashboard/mark-student';
import { useParams } from 'next/navigation';
import { useDoc, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import DashboardSidebar from '@/components/dashboard/sidebar';


export default function MarkStudentAttendancePage() {
  const params = useParams<{ departmentId: string; yearId: string; classId: string;}>();
  const { departmentId, yearId, classId } = params;
  const firestore = useFirestore();
  const { user } = useUser();

  const classRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'organizations', user.uid, 'departments', departmentId, 'years', yearId, 'classes', classId);
  }, [firestore, user, departmentId, yearId, classId]);

  const { data: classData, isLoading } = useDoc<{name: string}>(classRef);

  if (isLoading || !classData) {
    return (
        <div className="w-full h-screen flex items-center justify-center">
            <p>Loading Class Details...</p>
        </div>
    );
  }

  return (
    <SidebarProvider>
        <Sidebar>
            <DashboardSidebar />
        </Sidebar>
        <SidebarInset>
            <div className="w-full min-h-screen flex flex-col bg-muted/40 p-4 sm:p-8">
              <div className="mb-4">
                  <Button variant="outline" asChild>
                    <Link href={`/dashboard/manage-departments/${departmentId}/${yearId}`}>
                      <ArrowLeft className="mr-2 h-4 w-4" />
                      Back to Classes
                    </Link>
                  </Button>
              </div>
              <div className="flex-1">
                <MarkStudentAttendance departmentId={departmentId} yearId={yearId} classId={classId} className={classData.name} />
              </div>
            </div>
        </SidebarInset>
    </SidebarProvider>
  );
}
