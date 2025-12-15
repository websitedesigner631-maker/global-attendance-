'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight } from 'lucide-react';
import { Logo } from '@/components/landing/logo';
import placeholderData from '@/lib/placeholder-images.json';

export default function CongratulationsPage() {
    const congratsImage = placeholderData.placeholderImages.find(p => p.id === 'congratulations');
  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-center bg-muted/40 p-4">
      <div className="mb-8 text-center">
        <Logo />
      </div>

      <Card className="w-full max-w-md text-center">
        <CardHeader>
           {congratsImage && (
             <div className="mx-auto mb-4">
                <Image
                    src={congratsImage.imageUrl}
                    alt="Congratulations"
                    width={150}
                    height={150}
                    data-ai-hint={congratsImage.imageHint}
                />
             </div>
           )}
          <CardTitle className="text-3xl font-bold">Congratulations!</CardTitle>
          <CardDescription className="text-lg text-muted-foreground">
            Your payment was successful and your plan is now active.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="mb-6">
            You're all set to start managing attendance like a pro. Click the button below to begin setting up your organization.
          </p>
          <Button asChild size="lg">
            <Link href="/dashboard/manage-departments">
              Continue to Dashboard <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </CardContent>
      </Card>

      <div className="mt-8 text-center text-sm">
        <Link href="/" className="underline">
          Back to Home
        </Link>
      </div>
    </div>
  );
}
