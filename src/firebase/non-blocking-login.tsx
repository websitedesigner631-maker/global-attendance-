'use client';
import {
  Auth, // Import Auth type for type hinting
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  FirebaseError,
  // Assume getAuth and app are initialized elsewhere
} from 'firebase/auth';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  // CRITICAL: Call signInAnonymously directly. Do NOT use 'await signInAnonymously(...)'.
  signInAnonymously(authInstance);
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-up (non-blocking). */
export function initiateEmailSignUp(authInstance: Auth, email: string, password: string, toast: (options: any) => void, onFinally?: (success: boolean) => void): void {
  // CRITICAL: Call createUserWithEmailAndPassword directly. Do NOT use 'await createUserWithEmailAndPassword(...)'.
  createUserWithEmailAndPassword(authInstance, email, password)
    .then(() => {
        onFinally?.(true);
    })
    .catch((error: FirebaseError) => {
        let title = 'Signup Failed';
        let description = 'An unexpected error occurred.';
        if (error.code === 'auth/email-already-in-use') {
            title = 'Email Already in Use';
            description = 'This email address is already associated with an account.';
        }
        toast({
            variant: 'destructive',
            title: title,
            description: description,
        });
        onFinally?.(false);
    });
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string, toast: (options: any) => void, onFinally?: (success: boolean) => void): void {
  // CRITICAL: Call signInWithEmailAndPassword directly. Do NOT use 'await signInWithEmailAndPassword(...)'.
  signInWithEmailAndPassword(authInstance, email, password)
    .then(() => {
        onFinally?.(true);
    })
    .catch((error: FirebaseError) => {
        if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
            toast({
                variant: 'destructive',
                title: 'Login Failed',
                description: 'Invalid email or password. Please try again.',
            });
        } else {
             toast({
                variant: 'destructive',
                title: 'Login Failed',
                description: 'An unexpected error occurred.',
            });
        }
        onFinally?.(false);
    });
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}
