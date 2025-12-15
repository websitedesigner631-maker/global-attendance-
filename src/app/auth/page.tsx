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
import { useAuth, useFirestore } from '@/firebase';
import { initiateEmailSignUp } from '@/firebase/non-blocking-login';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { doc, getDoc } from 'firebase/firestore';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult, signOut, signInWithEmailAndPassword } from 'firebase/auth';

// Extend window interface to include recaptchaVerifier
declare global {
  interface Window {
    recaptchaVerifier?: RecaptchaVerifier;
    confirmationResult?: ConfirmationResult;
  }
}

export default function AuthPage() {
  const { toast } = useToast();
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupCountryCode, setSignupCountryCode] = useState('+91');
  const [signupPhoneNumber, setSignupPhoneNumber] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);
  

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
    signInWithEmailAndPassword(auth, loginEmail, loginPassword)
      .then((userCredential) => { // onSuccess
        const userOrgRef = doc(firestore, 'organizations', userCredential.user.uid);
        getDoc(userOrgRef).then(orgDoc => {
             if (orgDoc.exists() && orgDoc.data().isSetupComplete) {
                router.push('/loading?redirect=/dashboard/overview');
            } else {
                router.push('/loading?redirect=/services');
            }
          }).catch(() => {
            router.push('/loading?redirect=/services');
          }).finally(() => {
            setIsSubmitting(false);
          });
      })
      .catch(() => { // onFailure
        setIsSubmitting(false);
        toast({
            variant: 'destructive',
            title: 'Login Failed',
            description: 'Invalid credentials. Please check email and password.',
        });
      });
  };

  const setupRecaptcha = () => {
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        'size': 'invisible',
        'callback': (response: any) => {
          // reCAPTCHA solved, allow signInWithPhoneNumber.
          console.log("reCAPTCHA solved");
        },
        'expired-callback': () => {
          // Response expired. Ask user to solve reCAPTCHA again.
          toast({ variant: 'destructive', title: 'reCAPTCHA expired', description: 'Please try sending the OTP again.' });
        }
      });
    }
  }

  const handleSendOtp = async () => {
    if (!signupPhoneNumber) {
        toast({
            variant: 'destructive',
            title: 'Phone Number Required',
            description: 'Please enter your phone number to receive an OTP.',
        });
        return;
    }
    setIsSubmitting(true);
    try {
        setupRecaptcha();
        const appVerifier = window.recaptchaVerifier!;
        const fullPhoneNumber = `${signupCountryCode}${signupPhoneNumber}`;
        
        const confirmationResult = await signInWithPhoneNumber(auth, fullPhoneNumber, appVerifier);
        window.confirmationResult = confirmationResult;

        setIsOtpSent(true);
        setResendTimer(30);
        toast({
            title: 'OTP Sent!',
            description: `A verification code has been sent to ${fullPhoneNumber}.`,
        });
    } catch (error) {
        console.error("OTP Error:", error);
        toast({
            variant: 'destructive',
            title: 'OTP Failed',
            description: 'Could not send OTP. Please check the phone number or try again later.',
        });
        // Reset reCAPTCHA if it exists
        if (window.recaptchaVerifier) {
           window.recaptchaVerifier.render().then((widgetId) => {
             // @ts-ignore
             window.grecaptcha.reset(widgetId);
           });
        }
    } finally {
        setIsSubmitting(false);
    }
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
     if (!signupEmail || !signupPassword || !signupName || !signupPhoneNumber) {
      toast({
        variant: 'destructive',
        title: 'Signup Failed',
        description: 'Please fill out all fields.',
      });
      return;
    }
    if (!isOtpSent) {
      toast({
        variant: 'destructive',
        title: 'OTP Not Sent',
        description: 'Please request an OTP for your phone number first.',
      });
      return;
    }
    if (!otp) {
        toast({
            variant: 'destructive',
            title: 'OTP Required',
            description: 'Please enter the OTP you received.',
        });
        return;
    }

    setIsSubmitting(true);
    try {
      if (!window.confirmationResult) {
        throw new Error("Confirmation result not available.");
      }
      
      const credential = await window.confirmationResult.confirm(otp);
      // User signed in with phone. Now sign them out to create a new account with email/pass.
      // Firebase doesn't support creating a new user with both at once on the client.
      if (auth.currentUser?.uid === credential.user.uid) {
         await signOut(auth);
      }

      // At this point, phone number is verified. Proceed with email/password signup.
      const fullPhoneNumber = `${signupCountryCode}${signupPhoneNumber}`;
      initiateEmailSignUp(auth, firestore, signupEmail, signupPassword, signupName, fullPhoneNumber,
          () => { // onSuccess
              router.push('/loading?redirect=/services');
          }, 
          () => { // onFailure
              setIsSubmitting(false);
          },
          toast);

    } catch (error) {
       console.error("Signup/OTP verification error:", error);
       toast({
           variant: 'destructive',
           title: 'Signup Failed',
           description: 'The OTP is incorrect or has expired. Please try again.',
       });
       setIsSubmitting(false);
    }
  };
  
  return (
    <div className="w-full h-screen flex flex-col items-center justify-center bg-muted/40 p-4">
      <div id="recaptcha-container"></div>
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
                  disabled={isSubmitting || isOtpSent}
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
                  disabled={isSubmitting || isOtpSent}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="phone-signup">Phone Number</Label>
                <div className="flex items-center gap-2">
                   <Select value={signupCountryCode} onValueChange={setSignupCountryCode} disabled={isSubmitting || isOtpSent}>
                      <SelectTrigger className="w-[80px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="+91">IND +91</SelectItem>
                        <SelectItem value="+1">USA +1</SelectItem>
                        <SelectItem value="+44">UK +44</SelectItem>
                      </SelectContent>
                    </Select>
                  <Input
                    id="phone-signup"
                    type="tel"
                    placeholder="123-456-7890"
                    required
                    value={signupPhoneNumber}
                    onChange={(e) => setSignupPhoneNumber(e.target.value)}
                    disabled={isSubmitting || isOtpSent}
                    className="flex-1"
                  />
                  <Button type="button" variant="outline" onClick={handleSendOtp} disabled={resendTimer > 0 || isSubmitting}>
                    {isSubmitting ? '...' : resendTimer > 0 ? `Resend in ${resendTimer}s` : (isOtpSent ? 'Resend OTP' : 'Get OTP')}
                  </Button>
                </div>
              </div>
              {isOtpSent && (
                <div className="grid gap-2">
                  <Label htmlFor="otp-input">Enter OTP</Label>
                  <Input
                    id="otp-input"
                    type="text"
                    placeholder="6-digit code"
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>
              )}
              <div className="grid gap-2">
                <Label htmlFor="password-signup">Password</Label>
                <Input
                  id="password-signup"
                  type="password"
                  required
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  disabled={isSubmitting || isOtpSent}
                />
              </div>
              <Button type="submit" className="w-full" disabled={isSubmitting || !isOtpSent}>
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
