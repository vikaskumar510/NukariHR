import { Button } from '@/components/ui/button';
import { ArrowRight, Zap, PlayCircle } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="px-4 lg:px-6 h-16 flex items-center bg-white/80 backdrop-blur-sm fixed top-0 w-full z-50">
        <Link href="#" className="flex items-center justify-center" prefetch={false}>
          <svg
            width="32"
            height="32"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="text-primary"
          >
            <path
              d="M16 4C9.372 4 4 9.372 4 16C4 22.628 9.372 28 16 28C22.628 28 28 22.628 28 16C28 9.372 22.628 4 16 4Z"
              fill="currentColor"
              fillOpacity="0.1"
            />
            <path
              d="M14.5 11C14.5 10.172 15.172 9.5 16 9.5C16.828 9.5 17.5 10.172 17.5 11V14.5H21C21.828 14.5 22.5 15.172 22.5 16C22.5 16.828 21.828 17.5 21 17.5H17.5V21C17.5 21.828 16.828 22.5 16 22.5C15.172 22.5 14.5 21.828 14.5 21V17.5H11C10.172 17.5 9.5 16.828 9.5 16C9.5 15.172 10.172 14.5 11 14.5H14.5V11Z"
              fill="currentColor"
            />
          </svg>
          <span className="ml-2 text-lg font-bold">NukariHR</span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6 items-center">
          <Link href="#" className="text-sm font-medium hover:underline underline-offset-4" prefetch={false}>
            Features
          </Link>
          <Link href="#" className="text-sm font-medium hover:underline underline-offset-4" prefetch={false}>
            Pricing
          </Link>
          <Link href="#" className="text-sm font-medium hover:underline underline-offset-4" prefetch={false}>
            About
          </Link>
          <Link href="/login" className="text-sm font-medium hover:underline underline-offset-4" prefetch={false}>
            Sign In
          </Link>
          <Link href="/dashboard">
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-6 shadow-lg transition-transform transform hover:scale-105">
              Get Started
            </Button>
          </Link>
        </nav>
      </header>
      <main className="flex-1">
        <section className="w-full py-20 md:py-32 lg:py-40 xl:py-48 bg-gray-50/50">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-2 lg:gap-16">
              <div className="flex flex-col justify-center space-y-6">
                <div className="inline-block rounded-full bg-blue-100 px-4 py-1 text-sm font-medium text-primary">
                  <Zap className="w-4 h-4 inline-block mr-2" />
                  Lightning-fast HR Management
                </div>
                <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl">
                  Modern HR for <br />
                  <span
                    className="bg-gradient-to-r from-blue-500 to-purple-600 text-transparent bg-clip-text"
                  >
                    Modern Teams
                  </span>
                </h1>
                <p className="max-w-[600px] text-gray-600 md:text-xl">
                  NukariHR combines the power of leading HR platforms with blazing speed and innovative features. Manage
                  your entire workforce from one beautiful, intuitive interface.
                </p>
                <div className="flex flex-col gap-4 sm:flex-row">
                  <Link href="/dashboard">
                    <Button size="lg" className="w-full sm:w-auto bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full shadow-lg hover:shadow-xl transition-shadow">
                      Start Free Trial <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                  <Button size="lg" variant="outline" className="w-full sm:w-auto rounded-full border-gray-300 hover:bg-gray-100">
                    <PlayCircle className="mr-2 h-5 w-5" /> Watch Demo
                  </Button>
                </div>
                <div className="flex items-center gap-8 pt-6">
                  <div className="text-center">
                    <div className="font-bold text-2xl text-blue-600">10,000+</div>
                    <div className="text-sm text-gray-500">Active Users</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-2xl text-blue-600">99.9%</div>
                    <div className="text-sm text-gray-500">Uptime</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-2xl text-blue-600">4.9/5</div>
                    <div className="text-sm text-gray-500">Rating</div>
                  </div>
                </div>
              </div>
              <div className="relative flex items-center justify-center p-4">
                 <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-500 rounded-3xl transform -rotate-3 transition-transform duration-500 hover:rotate-0"></div>
                 <Image
                    src="https://picsum.photos/seed/hr-team/600/400"
                    width="600"
                    height="400"
                    alt="Hero"
                    className="relative rounded-2xl object-cover shadow-2xl"
                    data-ai-hint="team working office"
                  />
                  <div className="absolute top-4 left-4 bg-white/80 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium">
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
