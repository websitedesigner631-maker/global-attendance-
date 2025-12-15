'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/landing/logo';
import { useFirestore, useUser, setDocumentNonBlocking, useDoc, useMemoFirebase } from '@/firebase';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CreditCard, QrCode } from 'lucide-react';
import placeholderData from '@/lib/placeholder-images.json';
import { doc } from 'firebase/firestore';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

function UpiIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-5 w-5"
    >
      <path
        d="M6.88382 5.75H2.75V18.25H6.88382V5.75Z"
        fill="#FB9B40"
      ></path>
      <path
        d="M17.5882 13.0687H21.25V5.75H17.5882V13.0687ZM17.5882 18.25H21.25V15.9062H17.5882V18.25Z"
        fill="#236A36"
      ></path>
      <path
        d="M9.61765 5.75V18.25H14.8529C18.25 18.25 21.25 15.5 21.25 12C21.25 8.5 18.25 5.75 14.8529 5.75H9.61765Z"
        fill="#183C85"
      ></path>
    </svg>
  )
}

function BillingForm() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const searchParams = useSearchParams();
  
  const servicesParam = searchParams.get('services') || '';
  const totalParam = searchParams.get('total');
  const cycleParam = searchParams.get('cycle');

  const newSelectedServices = servicesParam ? servicesParam.split(',') : [];
  const totalPrice = totalParam ? parseFloat(totalParam) : 0;
  const billingCycle = cycleParam || 'monthly';
  
  const orgRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'organizations', user.uid);
  }, [firestore, user]);

  const { data: organizationData } = useDoc<{ services?: string[] }>(orgRef);
  
  const qrCodeImage = placeholderData.placeholderImages.find(p => p.id === 'qr-code');

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/auth');
    }
  }, [user, isUserLoading, router]);

  const handleCompletePurchase = () => {
    if (user && orgRef) {
      // Combine old services with new ones
      const existingServices = organizationData?.services || [];
      const allServices = [...new Set([...existingServices, ...newSelectedServices])];

      setDocumentNonBlocking(orgRef, { isSetupComplete: true, services: allServices, planPrice: totalPrice, billingCycle: billingCycle }, { merge: true });
    }
    router.push('/congratulations');
  };

  const allServicesForDisplay = [...new Set([...(organizationData?.services || []), ...newSelectedServices])];

  if (isUserLoading || !user) {
    return (
      <div className="w-full h-screen flex flex-col items-center justify-center gap-4">
        <LoadingSpinner />
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-center bg-muted/40 p-4">
      <div className="mb-8 text-center">
        <Logo />
        <h1 className="text-3xl font-bold mt-4">Complete Your Purchase</h1>
        <p className="text-balance text-muted-foreground">
          You're just one step away from unlocking your chosen services.
        </p>
      </div>
      <Card className="w-full max-w-lg">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle>Payment Details</CardTitle>
              <CardDescription>Choose your preferred payment method to complete the subscription.</CardDescription>
            </div>
            {allServicesForDisplay.length > 0 && (
                <Badge variant="outline" className="text-lg py-2 px-4 whitespace-nowrap">
                    {allServicesForDisplay.length} Service{allServicesForDisplay.length > 1 ? 's' : ''}
                </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {totalPrice > 0 && (
            <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mb-6">
                <div className="flex justify-between items-center">
                    <p className="font-semibold text-lg">Total Amount</p>
                    <p className="text-2xl font-bold">${totalPrice.toFixed(2)}</p>
                </div>
                <p className="text-sm text-muted-foreground text-right">Billed {billingCycle}</p>
            </div>
          )}
          
          {newSelectedServices.length > 0 && (
            <div className="mb-6">
              <h4 className="font-medium mb-2">New Services:</h4>
              <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside">
                {newSelectedServices.map(s => <li key={s}>{s}</li>)}
              </ul>
            </div>
          )}


          <Tabs defaultValue="card" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="card"><CreditCard className="mr-2 h-4 w-4"/>Card</TabsTrigger>
              <TabsTrigger value="upi"><UpiIcon />UPI</TabsTrigger>
              <TabsTrigger value="qr"><QrCode className="mr-2 h-4 w-4"/>QR Code</TabsTrigger>
            </TabsList>
            <TabsContent value="card" className="mt-6 space-y-4">
               <div className="space-y-2">
                <Label htmlFor="card-name">Name on Card</Label>
                <Input id="card-name" placeholder="John Doe" defaultValue="John Doe" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="card-number">Card Number</Label>
                <Input id="card-number" placeholder="•••• •••• •••• ••••" defaultValue="1234 5678 9101 1121" />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="expiry-date">Expiry</Label>
                  <Input id="expiry-date" placeholder="MM/YY" defaultValue="12/26" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cvc">CVC</Label>
                  <Input id="cvc" placeholder="123" defaultValue="123" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="zip">ZIP</Label>
                  <Input id="zip" placeholder="12345" defaultValue="12345" />
                </div>
              </div>
            </TabsContent>
            <TabsContent value="upi" className="mt-6 space-y-4">
               <div className="space-y-2">
                 <Label htmlFor="upi-id">UPI ID</Label>
                 <Input id="upi-id" placeholder="yourname@ybl" />
               </div>
               <p className="text-xs text-muted-foreground text-center">
                 You will receive a payment request on your UPI app.
               </p>
            </TabsContent>
            <TabsContent value="qr" className="mt-6 flex flex-col items-center justify-center space-y-4">
              {qrCodeImage && (
                <div className="relative w-48 h-48">
                  <Image 
                    src={qrCodeImage.imageUrl} 
                    alt="QR Code" 
                    fill
                    className="object-contain"
                    data-ai-hint={qrCodeImage.imageHint}
                  />
                </div>
              )}
              <p className="text-sm text-muted-foreground">Scan this QR code with any UPI app.</p>
            </TabsContent>
          </Tabs>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button className="w-full" onClick={handleCompletePurchase} disabled={totalPrice <= 0}>
            Pay ${totalPrice.toFixed(2)}
          </Button>
          <p className="text-xs text-muted-foreground text-center">
            By clicking "Pay", you agree to our Terms of Service.
          </p>
        </CardFooter>
      </Card>
       <div className="mt-8 text-center text-sm">
        <Link href="/services" className="underline">
          Back to Services
        </Link>
      </div>
    </div>
  );
}

export default function BillingPage() {
    return (
        <Suspense fallback={<div><LoadingSpinner /></div>}>
            <BillingForm />
        </Suspense>
    )
}
