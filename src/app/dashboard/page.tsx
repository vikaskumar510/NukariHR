'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Users,
  CalendarPlus,
  ClipboardList,
  TrendingUp,
  User,
  CheckCircle,
  ChevronRight,
  Settings,
  Calendar,
  FileText,
  UserCog,
  MessageSquare,
  Briefcase,
  Wallet,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Progress } from '@/components/ui/progress';
import { useUser, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { useMemo, useState, useEffect } from 'react';
import { collection, query, where, getDocs, Query } from 'firebase/firestore';
import { Input } from '@/components/ui/input';

export default function Dashboard() {
  const { user } = useUser();
  const firestore = useFirestore();

  const employeesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'employees');
  }, [firestore]);
  const { data: employees, isLoading: isLoadingEmployees } = useCollection(employeesQuery);

  const { currentUser } = useMemo(() => {
    if (!user || !employees) return { currentUser: null };

    const employee = employees.find((e: any) => e.email === user.email);
    if (!employee) return { currentUser: null };
    
    return { currentUser: employee };
  }, [user, employees]);


  if (isLoadingEmployees || !currentUser) {
    return <div className="flex h-screen items-center justify-center">Loading Dashboard...</div>;
  }

  const quickActions = [
    {
      title: 'Apply Leave',
      subtitle: 'Request time off',
      icon: Calendar,
      color: 'bg-green-100 dark:bg-green-900/30',
      iconColor: 'text-green-600 dark:text-green-400',
      href: '/time-off',
    },
    {
      title: 'View Payslips',
      subtitle: 'Download documents',
      icon: Wallet,
      color: 'bg-blue-100 dark:bg-blue-900/30',
      iconColor: 'text-blue-600 dark:text-blue-400',
      href: '/payslips',
    },
    {
      title: 'Update Details',
      subtitle: 'Personal Information',
      icon: UserCog,
      color: 'bg-pink-100 dark:bg-pink-900/30',
      iconColor: 'text-pink-600 dark:text-pink-400',
      href: '/profile',
    },
     {
      title: 'Ask HR',
      subtitle: 'AI chatbot assistance',
      icon: MessageSquare,
      color: 'bg-orange-100 dark:bg-orange-900/30',
      iconColor: 'text-orange-600 dark:text-orange-400',
      href: '/chat',
    },
  ];

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      <div className="space-y-1">
        <h2 className="text-3xl font-bold tracking-tight">My Dashboard</h2>
        <p className="text-muted-foreground">
          Welcome back, {currentUser?.name || 'User'}
        </p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-1 space-y-6">
            <Card>
                <CardContent className="pt-6 flex flex-col items-center text-center">
                    <Avatar className="h-28 w-28 mb-4 border-4 border-primary/20">
                        <AvatarImage src={currentUser.avatarUrl} alt={currentUser.name} data-ai-hint="person face" />
                        <AvatarFallback>{currentUser.name?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <h3 className="text-2xl font-bold">{currentUser.name}</h3>
                    <p className="text-muted-foreground">{currentUser.title}</p>
                    <p className="text-muted-foreground text-sm">{currentUser.department} Department</p>
                </CardContent>
                <CardContent className="space-y-4 text-sm">
                    <div className='flex justify-between'>
                        <span className='text-muted-foreground'>Employee ID</span>
                        <span className='font-medium'>{currentUser.id.substring(0, 7).toUpperCase()}</span>
                    </div>
                     <div className='flex justify-between'>
                        <span className='text-muted-foreground'>Email</span>
                        <span className='font-medium'>{currentUser.email}</span>
                    </div>
                     <div className='flex justify-between'>
                        <span className='text-muted-foreground'>Manager</span>
                        <span className='font-medium'>Amit Patel</span>
                    </div>
                     <div className='flex justify-between'>
                        <span className='text-muted-foreground'>Join Date</span>
                        <span className='font-medium'>01 Apr 2022</span>
                    </div>
                </CardContent>
                 <CardContent>
                     <Link href="/profile" className='w-full'>
                        <Button variant="outline" className="w-full">
                            <Settings className="mr-2 h-4 w-4" /> Update Profile
                        </Button>
                     </Link>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Quick Stats</CardTitle>
                </CardHeader>
                 <CardContent className="space-y-4">
                    <div className='flex justify-between items-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg'>
                        <div className='flex items-center gap-3'>
                            <div className='p-2 bg-green-100 dark:bg-green-800/50 rounded-md'>
                                <Calendar className='h-5 w-5 text-green-600 dark:text-green-400' />
                            </div>
                            <span className='font-medium'>Leave Balance</span>
                        </div>
                        <span className='font-bold text-lg'>18 days</span>
                    </div>
                     <div className='flex justify-between items-center p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg'>
                        <div className='flex items-center gap-3'>
                            <div className='p-2 bg-indigo-100 dark:bg-indigo-800/50 rounded-md'>
                                <Briefcase className='h-5 w-5 text-indigo-600 dark:text-indigo-400' />
                            </div>
                            <span className='font-medium'>Projects</span>
                        </div>
                        <span className='font-bold text-lg'>5 Active</span>
                    </div>
                 </CardContent>
            </Card>

        </div>
        
        {/* Right Column */}
        <div className="lg:col-span-2 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {quickActions.map((action) => (
                        <Link href={action.href} key={action.title}>
                            <div className={`p-4 rounded-lg flex items-start gap-4 transition-transform hover:scale-105 ${action.color}`}>
                                <div className={`p-2 rounded-lg bg-white dark:bg-background`}>
                                    <action.icon className={`h-6 w-6 ${action.iconColor}`} />
                                </div>
                                <div>
                                    <p className="font-semibold">{action.title}</p>
                                    <p className="text-sm text-muted-foreground">{action.subtitle}</p>
                                </div>
                            </div>
                        </Link>
                    ))}
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle>Ask HR - AI Assistant</CardTitle>
                    <CardDescription>Get instant answers to your HR queries</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className='flex flex-wrap gap-2'>
                        <Button variant="outline" size="sm">Leave policy</Button>
                        <Button variant="outline" size="sm">Benefits info</Button>
                        <Button variant="outline" size="sm">Payroll queries</Button>
                        <Button variant="outline" size="sm">IT support</Button>
                    </div>
                    <div className='relative'>
                        <Input placeholder="Type your question here..." className="pr-10" />
                        <Button size="icon" variant="ghost" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8">
                            <ChevronRight className="h-5 w-5" />
                        </Button>
                    </div>
                </CardContent>
             </Card>
        </div>

      </div>
    </div>
  );
}
