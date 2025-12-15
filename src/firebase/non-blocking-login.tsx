'use client';
import {
  Auth, 
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  FirebaseError,
  UserCredential,
} from 'firebase/auth';
import { setDocumentNonBlocking } from './non-blocking-updates';
import { doc, Firestore } from 'firebase/firestore';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  signInAnonymously(authInstance);
}

/** Initiate email/password sign-up (non-blocking). */
export function initiateEmailSignUp(
    authInstance: Auth,
    firestore: Firestore,
    email: string, 
    password: string,
    name: string,
    phoneNumber: string,
    onSuccess: (creds: UserCredential) => void,
    onFailure: () => void,
    toast?: (options: any) => void,
): void {
  createUserWithEmailAndPassword(authInstance, email, password)
    .then((userCredential) => {
        const user = userCredential.user;
        const [firstName, ...lastName] = name.split(' ');
        
        // Create user document in Firestore, this is required for security rules
        const userDocRef = doc(firestore, 'organizations', user.uid, 'users', user.uid);
        const userData = {
            id: user.uid,
            email: user.email,
            firstName: firstName,
            lastName: lastName.join(' '),
            phoneNumber: phoneNumber, // Save the verified phone number
            role: 'Admin', // User who signs up is the admin of their org
            organizationId: user.uid
        };
        setDocumentNonBlocking(userDocRef, userData, { merge: false });

        // Also create the organization document
        const orgDocRef = doc(firestore, 'organizations', user.uid);
        const orgData = {
          id: user.uid,
          name: `${name}'s Organization`,
          description: '',
          createdAt: new Date().toISOString(),
          isSetupComplete: false,
        };
        setDocumentNonBlocking(orgDocRef, orgData, { merge: false });


        onSuccess(userCredential);
    })
    .catch((error: FirebaseError) => {
        let title = 'Signup Failed';
        let description = 'An unexpected error occurred.';
        if (error.code === 'auth/email-already-in-use') {
            title = 'Email Already in Use';
            description = 'This email address is already associated with an account.';
        }
        toast?.({
            variant: 'destructive',
            title: title,
            description: description,
        });
        onFailure();
    });
}

/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(
    authInstance: Auth, 
    email: string, 
    password: string, 
    onSuccess: (creds: UserCredential) => void,
    onFailure: () => void,
    toast?: (options: any) => void,
): void {
  signInWithEmailAndPassword(authInstance, email, password)
    .then((userCredential) => {
        onSuccess(userCredential);
    })
    .catch((error: FirebaseError) => {
        if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
            toast?.({
                variant: 'destructive',
                title: 'Login Failed',
                description: 'Invalid email or password. Please try again.',
            });
        } else {
             toast?.({
                variant: 'destructive',
                title: 'Login Failed',
                description: 'An unexpected error occurred.',
            });
        }
        onFailure();
    });
}
