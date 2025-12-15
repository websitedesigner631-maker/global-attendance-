'use client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/landing/logo';
import { ArrowRight, Ticket, Users, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

const systems = [
  {
    name: 'Attendance System',
    description: 'Track and manage attendance for students and staff.',
    icon: Users,
    href: '/role-selection',
  },
  {
    name: 'Gate Pass System',
    description: 'Manage and monitor visitor and student entry/exit.',
    icon: Ticket,
    href: '#', // Will be built later
  },
];

export default function SelectSystemPage() {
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
          <Link href="/pricing">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Link>
        </Button>
      </div>
       <div className="mb-8 text-center">
        <Logo />
        <h1 className="text-3xl font-bold mt-4">Setup Your Organization</h1>
        <p className="text-balance text-muted-foreground">
          Choose which system you want to set up first.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-2 max-w-4xl w-full">
        {systems.map((system) => (
          <Card key={system.name} className="flex flex-col">
            <CardHeader>
              <div className="flex items-center gap-4 mb-2">
                <system.icon className="h-8 w-8 text-primary" />
                <CardTitle className="text-2xl">{system.name}</CardTitle>
              </div>
              <CardDescription>{system.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1" />
            <div className="p-6 pt-0">
               <Button className="w-full" asChild>
                    <Link href={system.href}>
                        Select System <ArrowRight className="ml-2 h-4 w-4" />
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
