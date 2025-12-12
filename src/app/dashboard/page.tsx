'use client';

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import Link from 'next/link';
import { useDoc, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { CheckSquare, MessageSquare, Shield, Ticket, Users, Award } from 'lucide-react';

const serviceIcons: { [key: string]: React.ElementType } = {
  attendance: CheckSquare,
  feedback: MessageSquare,
  complain: Shield,
  'gate-pass': Ticket,
  alumni: Users,
  certificate: Award,
};

export default function DashboardPage() {
  const firestore = useFirestore();
  const { user } = useUser();

  const orgRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'organizations', user.uid);
  }, [firestore, user]);
  const { data: organizationData, isLoading } = useDoc<{ services: string[] }>(orgRef);

  return (
     <div className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold">Your Services</h2>
          <p className="text-muted-foreground">
            Select a service to get started
          </p>
        </div>
       <Card>
            <CardContent className="p-6">
                 {isLoading && <p>Loading services...</p>}
                 {organizationData?.services && organizationData.services.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {organizationData.services.map(service => {
                            const Icon = serviceIcons[service.toLowerCase().replace(' ', '-')];
                            const serviceName = service.charAt(0).toUpperCase() + service.slice(1);
                            const href = `/dashboard/${service.toLowerCase().replace(/ /g, '-')}`;
                            return (
                                <Link href={href} key={service}>
                                    <Card className="hover:bg-muted/50 cursor-pointer transition-all hover:shadow-sm">
                                        <CardContent className="p-4 flex items-center gap-4">
                                            {Icon && <div className="p-3 rounded-lg bg-primary/10">
                                                <Icon className="h-5 w-5 text-primary" />
                                            </div>}
                                            <p className="font-medium">{serviceName}</p>
                                        </CardContent>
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
     </div>
  );
}
