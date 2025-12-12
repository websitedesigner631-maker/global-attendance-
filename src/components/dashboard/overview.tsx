'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckSquare, MessageSquare, Shield, Ticket, Users, Award } from 'lucide-react';
import Link from 'next/link';
import { useDoc, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, doc } from 'firebase/firestore';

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
    
    const orgRef = useMemoFirebase(() => {
        if (!user) return null;
        return doc(firestore, 'organizations', user.uid);
    }, [firestore, user]);
    const { data: organizationData, isLoading } = useDoc<{ services: string[] }>(orgRef);


  return (
    <>
      <Card>
          <CardHeader>
              <CardTitle>Your Purchased Services</CardTitle>
          </CardHeader>
          <CardContent>
                {isLoading && <p>Loading services...</p>}
                {organizationData?.services && organizationData.services.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {organizationData.services.map(service => {
                          const Icon = serviceIcons[service.toLowerCase().replace(' ', '-')];
                          const serviceName = service.charAt(0).toUpperCase() + service.slice(1);
                          const href = `/dashboard/${service.toLowerCase().replace(/ /g, '-')}`;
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
    </>
  );
}
