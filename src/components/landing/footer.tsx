import { Button } from '@/components/ui/button';
import { Facebook, Linkedin, Twitter } from 'lucide-react';
import { Logo } from './logo';

const footerLinks = [
  { href: '#home', label: 'Home' },
  { href: '/services', label: 'Services' },
  { href: '#dashboard', label: 'Dashboard' },
  { href: '#contact', label: 'Contact' },
];

const socialLinks = [
  { icon: <Twitter className="h-5 w-5" />, label: 'Twitter' },
  { icon: <Facebook className="h-5 w-5" />, label: 'Facebook' },
  { icon: <Linkedin className="h-5 w-5" />, label: 'LinkedIn' },
];

export default function Footer() {
  return (
    <footer id="contact" className="w-full bg-muted/40">
      <div className="container py-12 px-4 md:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-4">
            <Logo />
            <p className="text-sm text-muted-foreground">Modern Attendance Management</p>
          </div>
          <div className="grid grid-cols-2 md:col-span-2 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-sm font-semibold tracking-wider uppercase mb-4">Product</h3>
              <ul className="space-y-2">
                {footerLinks.map(link => (
                  <li key={link.href}><a href={link.href} className="text-sm text-muted-foreground hover:text-foreground">{link.label}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold tracking-wider uppercase mb-4">Legal</h3>
              <ul className="space-y-2">
                <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground">Terms of Service</a></li>
                <li><a href="#" className="text-sm text-muted-foreground hover:text-foreground">Privacy Policy</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold tracking-wider uppercase mb-4">Follow Us</h3>
              <div className="flex space-x-4">
                {socialLinks.map(social => (
                  <Button key={social.label} variant="ghost" size="icon" asChild>
                    <a href="#" aria-label={social.label}>{social.icon}</a>
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="mt-8 border-t pt-6 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} AttendEase. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
