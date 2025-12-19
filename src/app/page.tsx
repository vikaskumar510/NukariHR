import { Button } from '@/components/ui/button';
import { ArrowRight, Zap, PlayCircle, Users, Clock, CalendarDays, BarChart, Shield, CheckCircle, Moon, Sun } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { ThemeToggle } from '@/components/theme-toggle';

const features = [
  {
    icon: <Users className="h-8 w-8 text-blue-500" />,
    title: 'Employee Management',
    description:
      'Centralized employee database with detailed profiles, documents, and performance tracking.',
    bgColor: 'bg-blue-100/50 dark:bg-blue-900/20',
  },
  {
    icon: <CalendarDays className="h-8 w-8 text-indigo-500" />,
    title: 'Leave Management',
    description:
      'Streamlined leave requests, approvals, and balance tracking with calendar integration.',
      bgColor: 'bg-indigo-100/50 dark:bg-indigo-900/20',
  },
   {
    icon: <Clock className="h-8 w-8 text-purple-500" />,
    title: 'Time & Attendance',
    description:
      'Real-time attendance tracking with automated timesheets and overtime calculations.',
    bgColor: 'bg-purple-100/50 dark:bg-purple-900/20',
  },
  {
    icon: <BarChart className="h-8 w-8 text-green-500" />,
    title: 'Analytics & Reports',
    description: 'Deep insights into workforce metrics with customizable dashboards and exports.',
    bgColor: 'bg-green-100/50 dark:bg-green-900/20',
  },
  {
    icon: <Shield className="h-8 w-8 text-orange-500" />,
    title: 'Security & Compliance',
    description: 'Enterprise-grade security with role-based access and compliance management.',
    bgColor: 'bg-orange-100/50 dark:bg-orange-900/20',
  },
  {
    icon: <Zap className="h-8 w-8 text-pink-500" />,
    title: 'Lightning Fast',
    description: 'Optimized performance that\'s 3x faster than traditional HR platforms.',
    bgColor: 'bg-pink-100/50 dark:bg-pink-900/20',
  },
];

const pricingPlans = [
    {
        name: 'Starter',
        price: '₹400',
        pricePeriod: '/employee/month',
        description: 'Perfect for small teams',
        buttonText: 'Get Started',
        buttonVariant: 'outline',
        popular: false,
        features: [
            'Up to 50 employees',
            'Core HR features',
            'Email support',
            'Mobile app access'
        ]
    },
    {
        name: 'Professional',
        price: '₹800',
        pricePeriod: '/employee/month',
        description: 'For growing companies',
        buttonText: 'Get Started',
        buttonVariant: 'default',
        popular: true,
        features: [
            'Up to 500 employees',
            'All Starter features',
            'Advanced analytics',
            'Priority support',
            'Custom workflows'
        ]
    },
    {
        name: 'Enterprise',
        price: 'Custom',
        pricePeriod: '',
        description: 'For large organizations',
        buttonText: 'Contact Sales',
        buttonVariant: 'outline',
        popular: false,
        features: [
            'Unlimited employees',
            'All Professional features',
            'Dedicated account manager',
            'Custom integrations',
            '24/7 phone support'
        ]
    }
]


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
          <Link href="#features" className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors" prefetch={false}>
            Features
          </Link>
          <Link href="#pricing" className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors" prefetch={false}>
            Pricing
          </Link>
          <Link href="#" className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors" prefetch={false}>
            About
          </Link>
          <Link href="/login" className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors" prefetch={false}>
            Sign In
          </Link>
           <ThemeToggle />
          <Link href="/dashboard">
            <Button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full px-6 shadow-lg hover:shadow-xl transition-transform transform hover:scale-105">
              Get Started
            </Button>
          </Link>
        </nav>
        <div className="ml-auto lg:hidden flex items-center gap-2">
            <ThemeToggle />
            <Link href="/dashboard">
                <Button>Get Started</Button>
            </Link>
        </div>
      </header>
      <main className="flex-1 pt-16">
        <section className="w-full py-20 md:py-32 lg:py-40 xl:py-48 bg-gray-50/50 dark:bg-black/20">
          <div className="container mx-auto px-4 md:px-6">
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
                    src="https://picsum.photos/seed/office-employees/600/400"
                    width="600"
                    height="400"
                    alt="Hero"
                    className="relative rounded-2xl object-cover shadow-2xl"
                    data-ai-hint="office employees"
                  />
                  <div className="absolute top-8 left-8 bg-white/80 dark:bg-black/60 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium text-gray-800 dark:text-gray-200 shadow-lg">
                    Preview
                  </div>
              </div>
            </div>
          </div>
        </section>
        <section id="features" className="w-full py-20 md:py-32 bg-white dark:bg-gray-950">
          <div className="container mx-auto px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">Everything you need to manage your team</h2>
                <p className="max-w-[900px] text-gray-600 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed dark:text-gray-400">
                  Powerful features that make HR management effortless
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:max-w-none lg:grid-cols-3 pt-12">
              {features.map((feature, index) => (
                <div key={index} className="flex flex-col gap-4 rounded-lg border border-gray-200 dark:border-gray-800 p-6 shadow-sm hover:shadow-lg transition-shadow duration-300">
                  <div className={`flex items-center justify-center w-14 h-14 rounded-lg ${feature.bgColor}`}>
                    {feature.icon}
                  </div>
                  <div className="grid gap-1">
                    <h3 className="text-lg font-bold">{feature.title}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="pricing" className="w-full py-20 md:py-32 bg-gray-50/50 dark:bg-black/20">
          <div className="container mx-auto px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
              <div className="inline-block rounded-full bg-purple-100 dark:bg-purple-900/30 px-4 py-1.5 text-sm font-medium text-purple-700 dark:text-purple-300">
                Pricing
              </div>
              <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">Flexible plans for teams of all sizes</h2>
              <p className="max-w-[900px] text-gray-600 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed dark:text-gray-400">
                Choose a plan that works for you. All plans come with our core features and amazing support.
              </p>
            </div>
            <div className="mx-auto max-w-5xl">
                <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:items-start">
                {pricingPlans.map(plan => (
                    <div key={plan.name} className={`relative flex flex-col rounded-2xl border bg-white dark:bg-gray-900/50 shadow-lg ${plan.popular ? 'border-blue-500 border-2' : 'border-gray-200 dark:border-gray-800'}`}>
                    {plan.popular && (
                        <div className="absolute top-0 -translate-y-1/2 left-1/2 -translate-x-1/2">
                        <div className="inline-block rounded-full bg-blue-600 px-4 py-1 text-sm font-medium text-white">
                            Most Popular
                        </div>
                        </div>
                    )}
                    <div className="p-6">
                        <h3 className="text-xl font-bold">{plan.name}</h3>
                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{plan.description}</p>
                        <div className="mt-4">
                        <span className="text-3xl font-bold">{plan.price}</span>
                        <span className="text-xs font-medium text-gray-500 dark:text-gray-400">{plan.pricePeriod}</span>
                        </div>
                        <Link href="/dashboard" className="w-full mt-6 block">
                        <Button 
                            className={`w-full ${plan.buttonVariant === 'default' ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg hover:shadow-xl' : ''}`} 
                            variant={plan.buttonVariant === 'default' ? 'default' : 'outline'}
                            >
                            {plan.buttonText}
                        </Button>
                        </Link>
                    </div>
                    <div className="p-6 border-t border-gray-200 dark:border-gray-800 flex-1">
                        <ul className="space-y-3 text-sm">
                        {plan.features.map(feature => (
                            <li key={feature} className="flex items-center">
                            <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                            <span className="text-gray-600 dark:text-gray-300">{feature}</span>
                            </li>
                        ))}
                        </ul>
                    </div>
                    </div>
                ))}
                </div>
            </div>
          </div>
        </section>

        <section className="w-full py-20 md:py-32 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
          <div className="container mx-auto px-4 md:px-6 text-center">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">Ready to transform your HR?</h2>
            <p className="mx-auto max-w-[700px] text-purple-100 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed mt-4">
              Join thousands of companies already using NukariHR to streamline their HR operations
            </p>
            <div className="flex justify-center gap-4 mt-8">
              <Link href="/dashboard">
                <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100 shadow-lg">
                  Start Free Trial <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="#">
                 <Button size="lg" variant="outline" className="text-white border-white hover:bg-white/20">
                    Contact Sales
                 </Button>
              </Link>
            </div>
          </div>
        </section>

      </main>

       <footer className="bg-gray-900 text-white">
        <div className="container mx-auto py-12 px-4 md:px-6">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            <div className="col-span-2 md:col-span-1">
              <Link href="#" className="flex items-center gap-2 mb-4" prefetch={false}>
                <Users className="h-8 w-8" />
                <span className="text-xl font-bold">NukariHR</span>
              </Link>
              <p className="text-gray-400 text-sm">Modern HR management for modern teams</p>
            </div>
            <div>
              <h3 className="font-semibold mb-4 tracking-wider">Product</h3>
              <ul className="space-y-3">
                <li><Link href="#features" className="text-gray-400 hover:text-white" prefetch={false}>Features</Link></li>
                <li><Link href="#pricing" className="text-gray-400 hover:text-white" prefetch={false}>Pricing</Link></li>
                <li><Link href="#" className="text-gray-400 hover:text-white" prefetch={false}>Integrations</Link></li>
                <li><Link href="#" className="text-gray-400 hover:text-white" prefetch={false}>API</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4 tracking-wider">Company</h3>
              <ul className="space-y-3">
                <li><Link href="#" className="text-gray-400 hover:text-white" prefetch={false}>About</Link></li>
                <li><Link href="#" className="text-gray-400 hover:text-white" prefetch={false}>Blog</Link></li>
                <li><Link href="#" className="text-gray-400 hover:text-white" prefetch={false}>Careers</Link></li>
                <li><Link href="#" className="text-gray-400 hover:text-white" prefetch={false}>Contact</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4 tracking-wider">Legal</h3>
              <ul className="space-y-3">
                <li><Link href="#" className="text-gray-400 hover:text-white" prefetch={false}>Privacy</Link></li>
                <li><Link href="#" className="text-gray-400 hover:text-white" prefetch={false}>Terms</Link></li>
                <li><Link href="#" className="text-gray-400 hover:text-white" prefetch={false}>Security</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-800 text-center text-gray-500 text-sm">
            <p>&copy; 2024 NukariHR. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
