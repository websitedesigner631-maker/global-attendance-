'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CheckSquare, MessageSquare, Shield, Ticket, Users, Award, ShoppingBag, Plus, LogOut } from 'lucide-react';
import Link from 'next/link';
import { useDoc, useFirestore, useUser, useMemoFirebase, useAuth } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';

const serviceIcons: { [key: string]: React.ElementType } = {
  attendance: CheckSquare,
  feedback: MessageSquare,
  complain: Shield,
  'gate-pass': Ticket,
  alumni: Users,
  certificate: Award,
};

export default function Overview() {
    const firestore = useFirestore();
    const { user } = useUser();
    const auth = useAuth();
    const router = useRouter();
    
    const orgRef = useMemoFirebase(() => {
        if (!user) return null;
        return doc(firestore, 'organizations', user.uid);
    }, [firestore, user]);
    const { data: organizationData, isLoading } = useDoc<{ services: string[] }>(orgRef);

    const handleLogout = () => {
        signOut(auth).then(() => {
        router.push('/');
        });
    };


  return (
    <Card>
        <CardHeader>
            <div className="flex justify-between items-center">
                <div>
                    <CardTitle>Your Purchased Services</CardTitle>
                    <CardDescription>Click on a service to manage it or add a new one.</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                    <Button asChild>
                        <Link href="/dashboard/services">
                            <Plus className="mr-2 h-4 w-4"/> Add Service
                        </Link>
                    </Button>
                     <Button variant="outline" onClick={handleLogout}>
                        <LogOut className="mr-2 h-4 w-4" /> Logout
                    </Button>
                </div>
            </div>
        </CardHeader>
        <CardContent>
              {isLoading && <p>Loading services...</p>}
              {organizationData?.services && organizationData.services.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {organizationData.services.map(service => {
                        const serviceId = service.toLowerCase().replace(/ /g, '-');
                        const Icon = serviceIcons[serviceId] || ShoppingBag;
                        const serviceName = service.charAt(0).toUpperCase() + service.slice(1);
                        const href = serviceId === 'attendance' ? '/dashboard/manage-departments' : `/dashboard/${serviceId}`;
                        
                        return (
                            <Link href={href} key={service}>
                                <Card className="hover:bg-muted/50 cursor-pointer h-full">
                                    <CardHeader className="flex flex-row items-center gap-4">
                                        {Icon && <div className="p-3 rounded-full bg-primary/10">
                                            <Icon className="h-6 w-6 text-primary" />
                                        </div>}
                                        <div>
                                            <CardTitle className="text-lg">{serviceName}</CardTitle>
                                        </div>
                                    </CardHeader>
                                </Card>
                            </Link>
                        )
                    })}
                </div>
              ): (
                !isLoading && <p className="text-muted-foreground text-center py-8">You have not purchased any services yet. Please select a service to continue.</p>
              )}
        </CardContent>
    </Card>
  );
}
