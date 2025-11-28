import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { ArrowRight } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="container z-40 bg-background">
        <div className="flex h-20 items-center justify-between py-6">
          <Link href="/" className="flex items-center gap-2">
            <Icons.logo className="h-8 w-8 text-primary" />
            <span className="font-bold text-lg">LinguaVerse</span>
          </Link>
        </div>
      </header>
      <main className="flex-1">
        <div className="container flex flex-col items-center justify-center text-center gap-6 py-24 md:py-32 lg:py-48">
          <h1 className="text-4xl font-extrabold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl">
            Learn English,{' '}
            <span className="relative">
              <span className="relative z-10 text-primary">Smarter</span>
              <svg
                viewBox="0 0 200 20"
                xmlns="http://www.w3.org/2000/svg"
                className="absolute left-0 top-full w-full h-auto text-accent"
                preserveAspectRatio="none"
              >
                <path
                  d="M0,10 Q50,0 100,10 T200,10"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>
          <p className="max-w-[700px] text-lg text-muted-foreground sm:text-xl">
            Welcome to LinguaVerse, the AI-powered platform that creates personalized English lessons just for you. Start your journey to fluency today.
          </p>
          <div className="flex gap-4">
            <Button asChild size="lg">
              <Link href="/dashboard">
                Get Started For Free <ArrowRight className="ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
