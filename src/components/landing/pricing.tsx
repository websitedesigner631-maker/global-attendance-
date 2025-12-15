"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

const plans = [
  {
    name: 'Basic',
    price: { monthly: 10, yearly: 100 },
    description: 'For individuals and small teams just getting started.',
    features: ['Manual Attendance', 'Export 1 Day'],
    isPopular: false,
    planId: 'basic'
  },
  {
    name: 'Pro',
    price: { monthly: 25, yearly: 250 },
    description: 'For growing teams that need more power and features.',
    features: ['Digital + Manual Attendance', '1-3 Day Export', 'Basic Graphs'],
    isPopular: true,
    planId: 'pro'
  },
  {
    name: 'Enterprise',
    price: { monthly: 50, yearly: 500 },
    description: 'For large organizations with advanced needs.',
    features: ['Unlimited Exports', 'Advanced Graphs', 'Admin Controls', 'Priority Support'],
    isPopular: false,
    planId: 'enterprise'
  },
];

export default function Pricing() {
  const [isYearly, setIsYearly] = useState(false);

  return (
    <section id="pricing" className="w-full py-12 md:py-24 lg:py-32">
      <div className="container px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
          <h2 className="text-3xl font-headline font-bold tracking-tighter sm:text-5xl">
            Flexible Plans for Every Need
          </h2>
          <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
            Choose the perfect plan for your school or organization. Get 2 months free with annual billing!
          </p>
        </div>

        <div className="flex justify-center items-center space-x-4 mb-8">
          <Label htmlFor="billing-cycle">Monthly</Label>
          <Switch id="billing-cycle" checked={isYearly} onCheckedChange={setIsYearly} />
          <Label htmlFor="billing-cycle">Yearly (Save ~17%)</Label>
        </div>

        <div className="mx-auto grid max-w-sm items-start gap-8 sm:max-w-4xl sm:grid-cols-2 lg:max-w-5xl lg:grid-cols-3">
          {plans.map((plan) => (
            <Card key={plan.name} className={cn('flex flex-col', plan.isPopular && 'border-primary shadow-lg relative')}>
              {plan.isPopular && <div className="absolute top-0 right-4 -mt-3 rounded-full bg-primary px-3 py-1 text-sm font-medium text-primary-foreground">Most Popular</div>}
              <CardHeader className="text-center">
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-6">
                <div className="text-center">
                  <span className="text-4xl font-bold">₹{isYearly ? Math.round(plan.price.yearly / 12) : plan.price.monthly}</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
                <ul className="space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2">
                      <Check className="h-5 w-5 text-primary" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button className="w-full" variant={plan.isPopular ? 'default' : 'outline'} asChild>
                    <Link href={`/billing?plan=${plan.name}&price=${isYearly ? plan.price.yearly : plan.price.monthly}&cycle=${isYearly ? 'yearly' : 'monthly'}`}>Choose Plan</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
