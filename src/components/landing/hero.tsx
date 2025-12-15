import Image from 'next/image';
import { Button } from '@/components/ui/button';
import placeholderData from '@/lib/placeholder-images.json';
import Link from 'next/link';
import RotatingText from './RotatingText';
import { motion } from 'framer-motion';

const heroImage = placeholderData.placeholderImages.find(p => p.id === 'hero-dashboard');

const headlineText = "Modern Attendance Management for";
const headlineChars = Array.from(headlineText);

export default function Hero() {
  return (
    <section id="home" className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-background">
      <div className="container px-4 md:px-6">
        <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
          <div className="flex flex-col justify-center space-y-4">
            <div className="space-y-4">
              <h1 className="font-headline text-4xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none text-foreground">
                <motion.div className="inline-flex" initial="initial" animate="animate">
                  {headlineChars.map((char, i) => (
                    <motion.div
                      key={i}
                      className="relative overflow-hidden"
                      custom={i}
                      variants={{
                        initial: { y: "100%" },
                        animate: { y: 0 },
                      }}
                      transition={{
                        type: 'spring',
                        damping: 20,
                        stiffness: 300,
                        delay: i * 0.03,
                      }}
                    >
                      {char === ' ' ? '\u00A0' : char}
                    </motion.div>
                  ))}
                </motion.div>
                <RotatingText
                    texts={['Schools', 'Colleges', 'Offices', 'Institutes']}
                    mainClassName="px-2 sm:px-2 md:px-3 bg-primary text-primary-foreground overflow-hidden py-0.5 sm:py-1 md:py-2 justify-center rounded-lg ml-3"
                    staggerFrom="first"
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "-120%" }}
                    staggerDuration={0.05}
                    splitLevelClassName="overflow-hidden pb-0.5 sm:pb-1 md:pb-1"
                    transition={{ type: "spring", damping: 20, stiffness: 300 }}
                    rotationInterval={2000}
                />
              </h1>
              <p className="max-w-[600px] text-muted-foreground md:text-xl">
                Mark, track, analyze, and export attendance with ease. Works on desktop and mobile.
              </p>
            </div>
            <div className="flex flex-col gap-2 min-[400px]:flex-row">
              <Button size="lg" asChild>
                <Link href="/auth">Get Started</Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link href="/services">View Services</Link>
              </Button>
            </div>
          </div>
          {heroImage && (
            <div className="relative mx-auto aspect-video w-full max-w-[500px] overflow-hidden rounded-xl lg:max-w-none lg:order-last">
               <Image
                src={heroImage.imageUrl}
                alt={heroImage.description}
                fill
                className="object-cover rounded-xl shadow-2xl"
                data-ai-hint={heroImage.imageHint}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
