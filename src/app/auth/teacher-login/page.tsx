'use client';
import { useState } from 'react';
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
import { useFirestore, useUser } from '@/firebase';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';

export default function TeacherLoginPage() {
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();
  const { user: orgUser, isUserLoading: isOrgUserLoading } = useUser();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: 'Please enter name, email, and password.',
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
            where('name', '==', name),
            where('email', '==', email),
            where('password', '==', password),
            limit(1)
        );

        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            toast({
                variant: 'destructive',
                title: 'Login Failed',
                description: 'Invalid name, email, or password.',
            });
        } else {
            // In a real app, you would create a custom token and sign the teacher in.
            // For this prototype, we'll just redirect to the teacher dashboard.
            // We'll store the teacher's email and name to fetch their classes.
            const teacherData = querySnapshot.docs[0].data();
            localStorage.setItem('teacherEmail', email);
            localStorage.setItem('teacherName', teacherData.name);
            router.push('/dashboard/teacher');
        }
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
            Enter your name, email and password below to login.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="John Doe"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isSubmitting || isOrgUserLoading}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="teacher@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting || isOrgUserLoading}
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
                disabled={isSubmitting || isOrgUserLoading}
              />
            </div>
            <Button type="submit" className="w-full" disabled={isSubmitting || isOrgUserLoading}>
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
