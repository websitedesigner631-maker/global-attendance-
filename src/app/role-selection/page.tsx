'use client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/landing/logo';
import { UserCog, User, ArrowRight, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

const roles = [
  {
    name: 'Admin',
    description: 'Manage departments, teachers, and system settings.',
    icon: UserCog,
    href: '/dashboard/manage-departments',
  },
  {
    name: 'Teacher',
    description: 'Mark attendance, view class schedules, and manage students.',
    icon: User,
    href: '/dashboard/teacher', 
  },
];

export default function RoleSelectionPage() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/auth');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) {
    return (
      <div className="w-full h-screen flex flex-col items-center justify-center gap-4">
        <LoadingSpinner />
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="w-full h-screen flex flex-col items-center justify-center bg-muted/40 p-4">
       <div className="absolute top-4 left-4">
        <Button variant="outline" asChild>
          <Link href="/dashboard/overview">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Services
          </Link>
        </Button>
      </div>
       <div className="mb-8 text-center">
        <Logo />
        <h1 className="text-3xl font-bold mt-4">Choose Your Role</h1>
        <p className="text-balance text-muted-foreground">
          Select your role to access the appropriate dashboard.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-2 max-w-4xl w-full">
        {roles.map((role) => (
          <Card key={role.name} className="flex flex-col">
            <CardHeader>
              <div className="flex items-center gap-4 mb-2">
                <role.icon className="h-8 w-8 text-primary" />
                <CardTitle className="text-2xl">{role.name}</CardTitle>
              </div>
              <CardDescription>{role.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1" />
            <div className="p-6 pt-0">
               <Button className="w-full" asChild>
                    <Link href={role.href}>
                        Continue as {role.name} <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                </Button>
            </div>
          </Card>
        ))}
      </div>
       <div className="mt-8 text-center text-sm">
        <Link href="/" className="underline">
          Back to Home
        </Link>
      </div>
    </div>
  );
}
