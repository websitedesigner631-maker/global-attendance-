'use client';
import { Suspense, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/landing/logo';
import { useUser } from '@/firebase';


function BillingForm() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const searchParams = useSearchParams();
  const plan = searchParams.get('plan') || 'Pro';

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/auth');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) {
    return (
      <div className="w-full h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="w-full h-screen flex flex-col items-center justify-center bg-muted/40 p-4">
      <div className="mb-8 text-center">
        <Logo />
        <h1 className="text-3xl font-bold mt-4">Complete Your Purchase</h1>
        <p className="text-balance text-muted-foreground">
          You're just one step away from unlocking the <span className="font-semibold text-primary">{plan}</span> plan.
        </p>
      </div>
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Payment Details</CardTitle>
          <CardDescription>Enter your payment information to complete the subscription.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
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
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button className="w-full" asChild>
            <Link href="/select-system">Complete Purchase</Link>
          </Button>
          <p className="text-xs text-muted-foreground text-center">
            By clicking "Complete Purchase", you agree to our Terms of Service.
          </p>
        </CardFooter>
      </Card>
       <div className="mt-8 text-center text-sm">
        <Link href="/pricing" className="underline">
          Back to Pricing
        </Link>
      </div>
    </div>
  );
}

export default function BillingPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <BillingForm />
        </Suspense>
    )
}
