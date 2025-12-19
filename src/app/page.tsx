import { Button } from '@/components/ui/button';
import { ArrowRight, Zap, PlayCircle, Users } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-gray-950">
      <header className="px-4 lg:px-6 h-16 flex items-center bg-white/80 dark:bg-gray-950/80 backdrop-blur-sm fixed top-0 w-full z-50 border-b border-gray-200 dark:border-gray-800">
        <Link href="#" className="flex items-center justify-center" prefetch={false}>
          <div className="bg-primary text-primary-foreground p-2 rounded-lg">
            <Users className="h-6 w-6" />
          </div>
          <span className="ml-3 text-xl font-bold tracking-tight text-gray-900 dark:text-white">NukariHR</span>
        </Link>
        <nav className="ml-auto hidden lg:flex gap-6 items-center">
          <Link href="#" className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors" prefetch={false}>
            Features
          </Link>
          <Link href="#" className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors" prefetch={false}>
            Pricing
          </Link>
          <Link href="#" className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors" prefetch={false}>
            About
          </Link>
          <Link href="/login" className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors" prefetch={false}>
            Sign In
          </Link>
          <Link href="/dashboard">
            <Button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full px-6 shadow-lg hover:shadow-xl transition-transform transform hover:scale-105">
              Get Started
            </Button>
          </Link>
        </nav>
        <div className="ml-auto lg:hidden">
            <Link href="/dashboard">
                <Button>Get Started</Button>
            </Link>
        </div>
      </header>
      <main className="flex-1 pt-16">
        <section className="w-full py-20 md:py-32 lg:py-40 xl:py-48 bg-gray-50/50 dark:bg-black/20">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-2 lg:gap-16">
              <div className="flex flex-col justify-center space-y-6">
                <div className="inline-block rounded-full bg-blue-100 dark:bg-blue-900/30 px-4 py-1.5 text-sm font-medium text-blue-700 dark:text-blue-300 self-start">
                  <Zap className="w-4 h-4 inline-block mr-2" />
                  Lightning-fast HR Management
                </div>
                <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl text-gray-900 dark:text-white">
                  Modern HR for <br />
                  <span
                    className="bg-gradient-to-r from-blue-500 to-purple-600 text-transparent bg-clip-text"
                  >
                    Modern Teams
                  </span>
                </h1>
                <p className="max-w-[600px] text-gray-600 dark:text-gray-400 md:text-xl">
                  NukariHR combines the power of leading HR platforms with blazing speed and innovative features. Manage
                  your entire workforce from one beautiful, intuitive interface.
                </p>
                <div className="flex flex-col gap-4 sm:flex-row">
                  <Link href="/dashboard">
                    <Button size="lg" className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full shadow-lg hover:shadow-xl transition-shadow duration-300">
                      Start Free Trial <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                  <Button size="lg" variant="outline" className="w-full sm:w-auto rounded-full border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-800 dark:text-gray-200 transition-colors">
                    <PlayCircle className="mr-2 h-5 w-5" /> Watch Demo
                  </Button>
                </div>
                <div className="flex items-center gap-8 pt-6">
                  <div className="text-center">
                    <div className="font-bold text-2xl text-blue-600 dark:text-blue-400">10,000+</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Active Users</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-2xl text-blue-600 dark:text-blue-400">99.9%</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Uptime</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-2xl text-blue-600 dark:text-blue-400">4.9/5</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Rating</div>
                  </div>
                </div>
              </div>
              <div className="relative flex items-center justify-center p-4">
                 <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-500 rounded-3xl transform -rotate-3 transition-transform duration-500 hover:rotate-0 shadow-2xl"></div>
                 <Image
                    src="https://picsum.photos/seed/hr-team/600/400"
                    width="600"
                    height="400"
                    alt="Hero"
                    className="relative rounded-2xl object-cover shadow-2xl"
                    data-ai-hint="team working office"
                  />
                  <div className="absolute top-8 left-8 bg-white/80 dark:bg-black/60 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium text-gray-800 dark:text-gray-200 shadow-lg">
                    Preview
                  </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
