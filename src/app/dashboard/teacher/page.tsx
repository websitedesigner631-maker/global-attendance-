'use client';
import { useEffect, useState } from 'react';
import { useUser, useFirestore } from '@/firebase';
import { collectionGroup, query, where, getDocs } from 'firebase/firestore';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Book, LogOut, Users } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/landing/logo';

type AssignedClass = {
  id: string;
  name: string;
  subject: string;
  teacherName: string;
  path: string;
};

export default function TeacherDashboard() {
  const { user: orgUser, isUserLoading: isOrgUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const [assignedClasses, setAssignedClasses] = useState<AssignedClass[]>([]);
  const [isLoadingClasses, setIsLoadingClasses] = useState(true);
  const [teacherEmail, setTeacherEmail] = useState<string | null>(null);
  const [teacherName, setTeacherName] = useState<string | null>(null);

  useEffect(() => {
    // This is a workaround for the prototype. In a real app,
    // the teacher would have their own auth session.
    const storedEmail = localStorage.getItem('teacherEmail');
    const storedName = localStorage.getItem('teacherName');
    if (!storedEmail || !storedName) {
      router.push('/auth/teacher-login');
    } else {
      setTeacherEmail(storedEmail);
      setTeacherName(storedName);
    }
  }, [router]);

  useEffect(() => {
    const fetchAssignedClasses = async () => {
      // **CRITICAL FIX**: Do not proceed if firestore is not ready or the main user is not loaded.
      if (!firestore || !teacherEmail || isOrgUserLoading || !orgUser) return;

      setIsLoadingClasses(true);
      try {
        // This is a collection group query. It looks for all 'classes' collections
        // across all documents in the database.
        const classesCollectionGroup = collectionGroup(firestore, 'classes');
        
        // We query this group for documents where the teacherEmail matches.
        const q = query(
          classesCollectionGroup,
          where('teacherEmail', '==', teacherEmail),
          where('organizationId', '==', orgUser.uid)
        );
        const querySnapshot = await getDocs(q);

        const classes: AssignedClass[] = [];
        querySnapshot.forEach((doc) => {
          // The full path of the document is available on its reference.
          // e.g., organizations/ORG_ID/departments/DEPT_ID/years/YEAR_ID/classes/CLASS_ID
          const pathSegments = doc.ref.path.split('/');
          
          if (pathSegments.length >= 6) {
            const deptId = pathSegments[3];
            const yearId = pathSegments[5];
            const fullPath = `/dashboard/manage-departments/${deptId}/${yearId}/${doc.id}/attendance`;
            
            classes.push({
              id: doc.id,
              name: doc.data().name,
              subject: doc.data().subject,
              teacherName: doc.data().teacherName,
              path: fullPath,
            });
          }
        });

        setAssignedClasses(classes);
      } catch (error) {
        console.error('Error fetching assigned classes:', error);
      } finally {
        setIsLoadingClasses(false);
      }
    };

    // Trigger fetch when dependencies are ready.
    fetchAssignedClasses();
  }, [firestore, teacherEmail, orgUser, isOrgUserLoading]);

  const handleLogout = () => {
    localStorage.removeItem('teacherEmail');
    localStorage.removeItem('teacherName');
    router.push('/auth/teacher-login');
  };

  if (isOrgUserLoading || !teacherEmail) {
    return (
      <div className="w-full h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 p-4">
      <div className="flex justify-between items-center pt-4">
        <Logo />
        <Button variant="outline" onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" /> Logout
        </Button>
      </div>
      <div className="text-center">
        <h1 className="text-3xl font-bold">Teacher Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {teacherName || 'Teacher'}! Here are your assigned classes.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>My Classes</CardTitle>
          <CardDescription>
            Select a class to mark attendance.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingClasses && <p>Loading your classes...</p>}
          {!isLoadingClasses && assignedClasses.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {assignedClasses.map((cls) => (
                <Card key={cls.id}>
                  <CardHeader>
                    <CardTitle className="text-lg">{cls.name}</CardTitle>
                    <CardDescription className="flex items-center text-sm pt-1">
                      <Book className="mr-2 h-4 w-4" />
                      {cls.subject}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex items-center justify-between">
                    <div className="flex items-center text-muted-foreground text-sm">
                      <Users className="mr-2 h-4 w-4" />
                      <span>... Students</span>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={cls.path}>
                        Mark Attendance <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            !isLoadingClasses && (
              <div className="text-center py-16 bg-background rounded-lg">
                <h3 className="mt-4 text-lg font-semibold">
                  No Classes Assigned
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Please contact your administrator to be assigned to a class.
                </p>
              </div>
            )
          )}
        </CardContent>
      </Card>
    </div>
  );
}
