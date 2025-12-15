'use client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/landing/logo';
import { ArrowRight, Building, School, Briefcase, University, Library } from 'lucide-react';
import Link from 'next/link';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

const systems = [
  {
    name: 'School',
    description: 'K-12 schools and educational institutions.',
    icon: School,
    href: '/role-selection',
  },
  {
    name: 'College',
    description: 'Higher education, universities, and colleges.',
    icon: University,
    href: '/role-selection',
  },
  {
    name: 'Institute',
    description: 'Training centers and specialized institutes.',
    icon: Library,
    href: '/role-selection',
  },
  {
    name: 'Organization',
    description: 'For businesses and other organizations.',
    icon: Building,
    href: '/role-selection',
  },
  {
    name: 'Office',
    description: 'Corporate offices and workplaces.',
    icon: Briefcase,
    href: '/role-selection',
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
       <div className="mb-8 text-center">
        <Logo />
        <h1 className="text-3xl font-bold mt-4">Select Your Organization Type</h1>
        <p className="text-balance text-muted-foreground">
          Choose the type that best describes your organization.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 max-w-5xl w-full">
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
                        Select <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                </Button>
            </div>
          </Card>
        ))}
      </div>
       <div className="mt-8 text-center text-sm">
        <Link href="/dashboard/overview" className="underline">
          Back to Services
        </Link>
      </div>
    </div>
  );
}
