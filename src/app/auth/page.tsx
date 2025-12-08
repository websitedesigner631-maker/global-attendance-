'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/landing/logo';
import { useAuth, useDoc, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { initiateEmailSignIn, initiateEmailSignUp } from '@/firebase/non-blocking-login';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { doc } from 'firebase/firestore';

export default function AuthPage() {
  const { toast } = useToast();
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginAttempt, setLoginAttempt] = useState(false);

  const orgRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'organizations', user.uid);
  },[user, firestore]);
  const { data: organization, isLoading: isOrgLoading } = useDoc(orgRef);

  useEffect(() => {
    // This effect handles redirection *after* a successful login.
    // It triggers when the user object becomes available and we have the org data.
    if (!loginAttempt || !user || isUserLoading || isOrgLoading) {
      return;
    }

    if (organization?.isSetupComplete) {
      router.push('/select-system');
    } else {
      router.push('/pricing');
    }
    
    // Reset login attempt after redirection.
    setLoginAttempt(false);

  }, [user, isUserLoading, organization, isOrgLoading, loginAttempt, router]);


  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: 'Please enter both email and password.',
      });
      return;
    }
    setIsSubmitting(true);
    setLoginAttempt(true); // Signal that we are attempting a login
    initiateEmailSignIn(auth, loginEmail, loginPassword, toast, (success) => {
        setIsSubmitting(false);
        if (!success) {
            setLoginAttempt(false); // Reset on failure
        }
    });
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
     if (!signupEmail || !signupPassword || !signupName) {
      toast({
        variant: 'destructive',
        title: 'Signup Failed',
        description: 'Please fill out all fields.',
      });
      return;
    }
    setIsSubmitting(true);
    setLoginAttempt(true); // Signal that we are attempting a signup
    initiateEmailSignUp(auth, signupEmail, signupPassword, toast, (success) => {
        setIsSubmitting(false);
        if (!success) {
            setLoginAttempt(false); // Reset on failure
        }
    });
  };
  
  if (isUserLoading && loginAttempt) {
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
        <h1 className="text-3xl font-bold mt-2">Welcome Back</h1>
        <p className="text-balance text-muted-foreground">
          Log in or create an account to get started
        </p>
      </div>
      <div className="grid gap-8 lg:grid-cols-2 w-full max-w-4xl">
        {/* Login Card */}
        <Card>
          <CardHeader>
            <CardTitle>Login</CardTitle>
            <CardDescription>
              Enter your email below to login to your account.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="password">Password</Label>
                  <Link
                    href="#"
                    className="ml-auto inline-block text-sm underline"
                  >
                    Forgot your password?
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? 'Logging in...' : 'Login'}
              </Button>
              <Button variant="outline" className="w-full" disabled>
                Login with Google
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Signup Card */}
        <Card>
          <CardHeader>
            <CardTitle>Sign Up</CardTitle>
            <CardDescription>
              Enter your information to create an account.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSignup} className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="full-name">Full Name</Label>
                <Input
                  id="full-name"
                  placeholder="John Doe"
                  required
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email-signup">Email</Label>
                <Input
                  id="email-signup"
                  type="email"
                  placeholder="m@example.com"
                  required
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password-signup">Password</Label>
                <Input
                  id="password-signup"
                  type="password"
                  required
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? 'Creating account...' : 'Create an account'}
              </Button>
              <div className="mt-4 text-center text-sm">
                By signing up, you agree to our{' '}
                <Link href="#" className="underline">
                  Terms of Service
                </Link>
              </div>
            </form>
          </CardContent>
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
