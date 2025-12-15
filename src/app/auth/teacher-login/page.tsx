'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/landing/logo';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useUser, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

type Teacher = {
  id: string;
  name: string;
  email: string;
  password?: string;
};

export default function TeacherLoginPage() {
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();
  const { user: orgUser, isUserLoading: isOrgUserLoading } = useUser();
  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const teachersCollectionRef = useMemoFirebase(() => {
    // Only construct the query if we have a fully authenticated user
    if (!orgUser || isOrgUserLoading || !firestore) return null;
    return collection(firestore, 'organizations', orgUser.uid, 'teachers');
  }, [firestore, orgUser, isOrgUserLoading]);

  const { data: teachers, isLoading: isLoadingTeachers } = useCollection<Teacher>(teachersCollectionRef);

  useEffect(() => {
    if (selectedTeacherId && teachers) {
      const selected = teachers.find(t => t.id === selectedTeacherId);
      if (selected) {
        setEmail(selected.email);
      }
    }
  }, [selectedTeacherId, teachers]);


  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !selectedTeacherId) {
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: 'Please select a teacher, and enter email and password.',
      });
      return;
    }

    if (!orgUser) {
        toast({
            variant: 'destructive',
            title: 'Login Failed',
            description: 'Organization context is missing. Please log in as an admin first.',
        });
        return;
    }


    setIsSubmitting(true);

    try {
        const teachersRef = collection(firestore, 'organizations', orgUser.uid, 'teachers');
        const q = query(
          teachersRef, 
          where("email", "==", email), 
          where("password", "==", password)
        );

        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
             toast({
                variant: 'destructive',
                title: 'Login Failed',
                description: 'Invalid credentials. Please check email and password.',
            });
            setIsSubmitting(false);
            return;
        }

        const teacherDoc = querySnapshot.docs[0];
        const teacherData = teacherDoc.data() as Teacher;
        
        // Also check if the selected ID from dropdown matches the logged in teacher
        if (teacherDoc.id !== selectedTeacherId) {
             toast({
                variant: 'destructive',
                title: 'Login Failed',
                description: 'Mismatch between selected teacher and credentials.',
            });
            setIsSubmitting(false);
            return;
        }

        localStorage.setItem('teacherEmail', teacherData.email);
        localStorage.setItem('teacherName', teacherData.name);
        router.push('/dashboard/teacher');

    } catch (error) {
        console.error("Teacher login error:", error);
        toast({
            variant: 'destructive',
            title: 'Login Failed',
            description: 'An unexpected error occurred.',
        });
    } finally {
        setIsSubmitting(false);
    }
  };
  
  // The form should be disabled if the org user is loading OR if the teachers are loading.
  const isFormDisabled = isSubmitting || isOrgUserLoading || isLoadingTeachers;

  if (isOrgUserLoading) {
     return (
      <div className="w-full h-screen flex flex-col items-center justify-center bg-muted/40 p-4 gap-4">
        <Logo />
        <LoadingSpinner />
        <p className="text-muted-foreground">Loading user data...</p>
      </div>
    );
  }

  return (
    <div className="w-full h-screen flex flex-col items-center justify-center bg-muted/40 p-4">
      <div className="mb-8 text-center">
        <Logo />
        <h1 className="text-3xl font-bold mt-2">Teacher Login</h1>
        <p className="text-balance text-muted-foreground">
          Enter your credentials to access your dashboard.
        </p>
      </div>
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Login</CardTitle>
          <CardDescription>
            Select your name, and enter your email and password.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
             <div className="grid gap-2">
              <Label htmlFor="teacher-select">Teacher Name</Label>
               <Select onValueChange={setSelectedTeacherId} defaultValue={selectedTeacherId} disabled={isFormDisabled}>
                  <SelectTrigger id="teacher-select">
                    <SelectValue placeholder={isLoadingTeachers ? "Loading..." : "Select your name"} />
                  </SelectTrigger>
                <SelectContent>
                  {!isLoadingTeachers && teachers?.map(teacher => (
                    <SelectItem key={teacher.id} value={teacher.id}>{teacher.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Select name to populate email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isFormDisabled || !selectedTeacherId}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isFormDisabled}
              />
            </div>
            <Button type="submit" className="w-full" disabled={isFormDisabled}>
              {isSubmitting ? 'Logging in...' : 'Login'}
            </Button>
          </form>
        </CardContent>
      </Card>
      <div className="mt-8 text-center text-sm">
        <Link href="/dashboard/role-selection" className="underline">
          Back to Role Selection
        </Link>
      </div>
    </div>
  );
}
