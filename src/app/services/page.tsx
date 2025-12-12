'use client';
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/landing/logo';
import { ArrowRight, CheckSquare, MessageSquare, Shield, Ticket, Users, Award } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

const services = [
  { id: 'attendance', name: 'Attendance', description: 'Track and manage attendance.', icon: CheckSquare, price: 20 },
  { id: 'feedback', name: 'Feedback', description: 'Collect feedback from users.', icon: MessageSquare, price: 10 },
  { id: 'complain', name: 'Complain', description: 'Manage and resolve complaints.', icon: Shield, price: 15 },
  { id: 'gate-pass', name: 'Gate Pass', description: 'Issue and track gate passes.', icon: Ticket, price: 25 },
  { id: 'alumni', name: 'Alumni', description: 'Connect with your alumni.', icon: Users, price: 30 },
  { id: 'certificate', name: 'Certificate', description: 'Generate and issue certificates.', icon: Award, price: 10 },
];

export default function ServicesPage() {
  const router = useRouter();
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  
  const handleServiceToggle = (serviceId: string) => {
    setSelectedServices(prev => 
      prev.includes(serviceId) ? prev.filter(id => id !== serviceId) : [...prev, serviceId]
    );
  };
  
  const total = selectedServices.reduce((acc, serviceId) => {
    const service = services.find(s => s.id === serviceId);
    return acc + (service?.price || 0);
  }, 0);

  const handleProceedToPayment = () => {
    if (selectedServices.length > 0) {
      const serviceNames = selectedServices.map(id => services.find(s => s.id === id)?.name).join(',');
      router.push(`/billing?services=${serviceNames}&total=${total}`);
    }
  };

  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-center bg-muted/40 p-4">
       <div className="mb-8 text-center">
        <Logo />
        <h1 className="text-3xl font-bold mt-4">Choose Your Services</h1>
        <p className="text-balance text-muted-foreground">
          Select the services you need to build your perfect plan.
        </p>
      </div>
      
      <div className="w-full max-w-4xl">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
            {services.map(service => {
                const Icon = service.icon;
                const isSelected = selectedServices.includes(service.id);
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
                            <p className="font-bold text-lg mt-2">${service.price}<span className="text-sm font-normal text-muted-foreground">/mo</span></p>
                        </CardContent>
                    </Card>
                )
            })}
        </div>
        
        <Card className="p-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-center md:text-left">
              <p className="text-lg font-semibold">Monthly Total</p>
              <p className="text-3xl font-bold">${total.toFixed(2)}</p>
            </div>
            <Button size="lg" onClick={handleProceedToPayment} disabled={selectedServices.length === 0}>
              Proceed to Payment <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </Card>
      </div>

       <div className="mt-8 text-center text-sm">
        <Link href="/" className="underline">
          Back to Home
        </Link>
      </div>
    </div>
  );
}
