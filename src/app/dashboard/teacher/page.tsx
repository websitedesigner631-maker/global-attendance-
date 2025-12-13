'use client';
import { useEffect, useState } from 'react';
import { useUser, useFirestore, useMemoFirebase } from '@/firebase';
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
import { useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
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
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const auth = useAuth();
  const router = useRouter();
  const [assignedClasses, setAssignedClasses] = useState<AssignedClass[]>([]);
  const [isLoadingClasses, setIsLoadingClasses] = useState(true);

  useEffect(() => {
    const fetchAssignedClasses = async () => {
      if (!user || !firestore) return;

      setIsLoadingClasses(true);
      try {
        const classesCollectionGroup = collectionGroup(firestore, 'classes');
        const q = query(
          classesCollectionGroup,
          where('teacherEmail', '==', user.email)
        );
        const querySnapshot = await getDocs(q);

        const classes: AssignedClass[] = [];
        querySnapshot.forEach((doc) => {
          // path is like: organizations/ORG_ID/departments/DEPT_ID/years/YEAR_ID/classes/CLASS_ID
          const pathSegments = doc.ref.path.split('/');
          const orgId = pathSegments[1];
          const deptId = pathSegments[3];
          const yearId = pathSegments[5];
          const classId = doc.id;
          const fullPath = `/dashboard/manage-departments/${deptId}/${yearId}/${classId}/attendance`;

          classes.push({
            id: doc.id,
            name: doc.data().name,
            subject: doc.data().subject,
            teacherName: doc.data().teacherName,
            path: fullPath,
          });
        });

        setAssignedClasses(classes);
      } catch (error) {
        console.error('Error fetching assigned classes:', error);
      } finally {
        setIsLoadingClasses(false);
      }
    };

    if (user) {
      fetchAssignedClasses();
    }
  }, [user, firestore]);

  const handleLogout = () => {
    signOut(auth).then(() => {
      router.push('/');
    });
  };

  if (isUserLoading) {
    return (
      <div className="w-full h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center pt-4">
        <Logo />
        <Button variant="outline" onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" /> Logout
        </Button>
      </div>
      <div className="text-center">
        <h1 className="text-3xl font-bold">Teacher Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {user?.displayName || 'Teacher'}! Here are your assigned classes.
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
