
'use client';
import Pricing from '@/components/landing/pricing';
import { Logo } from '@/components/landing/logo';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function PricingPage() {
  const router = useRouter();

  const handleBackToHome = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    localStorage.removeItem('setupComplete');
    router.push('/');
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
        <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-16 max-w-7xl items-center justify-between">
                <Link href="/" className="mr-6 flex items-center space-x-2" onClick={handleBackToHome}>
                    <Logo />
                </Link>
                <div className="flex items-center gap-4">
                    <Link href="/auth" className="text-sm font-medium text-muted-foreground hover:text-foreground">
                        Login
                    </Link>
                    <Link href="/" onClick={handleBackToHome} className="text-sm font-medium text-muted-foreground hover:text-foreground">
                        Back to Home
                    </Link>
                </div>
            </div>
        </header>
      <main className="flex-1">
        <Pricing />
      </main>
    </div>
  );
}
