'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/landing/logo';
import { ArrowRight, CheckSquare, MessageSquare, Shield, Ticket, Users, Award } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { SelectSystemDialog } from '@/components/dashboard/select-system-dialog';

const allServices = [
  { id: 'attendance', name: 'Attendance', description: 'Track and manage attendance.', icon: CheckSquare, price: { monthly: 20, yearly: 200 } },
  { id: 'feedback', name: 'Feedback', description: 'Collect feedback from users.', icon: MessageSquare, price: { monthly: 10, yearly: 100 } },
  { id: 'complain', name: 'Complain', description: 'Manage and resolve complaints.', icon: Shield, price: { monthly: 15, yearly: 150 } },
  { id: 'gate-pass', name: 'Gate Pass', description: 'Issue and track gate passes.', icon: Ticket, price: { monthly: 25, yearly: 250 } },
  { id: 'alumni', name: 'Alumni', description: 'Connect with your alumni.', icon: Users, price: { monthly: 30, yearly: 300 } },
  { id: 'certificate', name: 'Certificate', description: 'Generate and issue certificates.', icon: Award, price: { monthly: 10, yearly: 100 } },
];

export default function ServicesPage() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const [isSystemSelectOpen, setIsSystemSelectOpen] = useState(false);

  const orgRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'organizations', user.uid);
  }, [firestore, user]);

  const { data: organizationData, isLoading: isLoadingOrg } = useDoc<{ services?: string[] }>(orgRef);

  const [availableServices, setAvailableServices] = useState(allServices);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [isYearly, setIsYearly] = useState(false);

  useEffect(() => {
    if (organizationData && organizationData.services) {
      const purchasedServiceIds = organizationData.services.map(s => s.toLowerCase());
      const filteredServices = allServices.filter(service => !purchasedServiceIds.includes(service.id.toLowerCase()));
      setAvailableServices(filteredServices);
    } else {
        setAvailableServices(allServices);
    }
  }, [organizationData]);

  
  const handleServiceToggle = (serviceId: string) => {
    if (serviceId === 'attendance') {
      setIsSystemSelectOpen(true);
      return;
    }
    setSelectedServices(prev => 
      prev.includes(serviceId) ? prev.filter(id => id !== serviceId) : [...prev, serviceId]
    );
  };
  
  const handleSystemSelected = () => {
    if (!selectedServices.includes('attendance')) {
      setSelectedServices(prev => [...prev, 'attendance']);
    }
    setIsSystemSelectOpen(false);
  };

  const total = selectedServices.reduce((acc, serviceId) => {
    const service = allServices.find(s => s.id === serviceId);
    if (!service) return acc;
    const price = isYearly ? service.price.yearly : service.price.monthly;
    return acc + price;
  }, 0);

  const handleProceedToPayment = () => {
    if (selectedServices.length > 0) {
      const serviceNames = selectedServices.map(id => allServices.find(s => s.id === id)?.name).join(',');
      router.push(`/billing?services=${serviceNames}&total=${total}&cycle=${isYearly ? 'yearly' : 'monthly'}`);
    }
  };

  return (
    <>
    <SelectSystemDialog 
        isOpen={isSystemSelectOpen} 
        onOpenChange={setIsSystemSelectOpen}
        onSystemSelect={handleSystemSelected}
    />
    <div className="w-full min-h-screen flex flex-col items-center justify-center bg-muted/40 p-4">
       <div className="mb-8 text-center">
        <Logo />
        <h1 className="text-3xl font-bold mt-4">Choose Your Services</h1>
        <p className="text-balance text-muted-foreground">
          Select the services you need to build your perfect plan.
        </p>
      </div>

       <div className="flex justify-center items-center space-x-4 mb-8">
          <Label htmlFor="billing-cycle">Monthly</Label>
          <Switch id="billing-cycle" checked={isYearly} onCheckedChange={setIsYearly} />
          <Label htmlFor="billing-cycle">Yearly (Save ~17%)</Label>
        </div>
      
      <div className="w-full max-w-4xl">
        {isLoadingOrg ? <p className="text-center">Loading services...</p> : (
            availableServices.length > 0 ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
                    {availableServices.map(service => {
                        const Icon = service.icon;
                        const isSelected = selectedServices.includes(service.id);
                        const price = isYearly ? service.price.yearly : service.price.monthly;
                        const period = isYearly ? '/yr' : '/mo';
                        return (
                            <Card 
                                key={service.id} 
                                onClick={() => handleServiceToggle(service.id)}
                                className={cn("cursor-pointer transition-all", isSelected && "border-primary ring-2 ring-primary")}
                            >
                                <CardHeader>
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-center gap-4">
                                            <Icon className="h-8 w-8 text-primary" />
                                            <CardTitle>{service.name}</CardTitle>
                                        </div>
                                        <Checkbox checked={isSelected} id={service.id} />
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <CardDescription>{service.description}</CardDescription>
                                    <p className="font-bold text-lg mt-2">${price}<span className="text-sm font-normal text-muted-foreground">{period}</span></p>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
             ) : (
                <div className="text-center py-16 bg-background rounded-lg">
                    <h3 className="mt-4 text-lg font-semibold">All services purchased!</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                        You have already subscribed to all available services.
                    </p>
                </div>
             )
        )}
        
        {availableServices.length > 0 && (
            <Card className="p-6">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="text-center md:text-left">
                    <p className="text-lg font-semibold">{isYearly ? 'Yearly' : 'Monthly'} Total</p>
                    <p className="text-3xl font-bold">${total.toFixed(2)}</p>
                    </div>
                    <Button size="lg" onClick={handleProceedToPayment} disabled={selectedServices.length === 0}>
                    Proceed to Payment <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                </div>
            </Card>
        )}
      </div>

       <div className="mt-8 text-center text-sm">
        <Link href="/dashboard" className="underline">
          Back to Dashboard
        </Link>
      </div>
    </div>
    </>
  );
}
