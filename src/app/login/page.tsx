'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useAuth, useUser, useFirestore } from '@/firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { Users } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { doc, setDoc, getDoc, collection, addDoc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { getMonth, getYear, subMonths, format, getDaysInMonth, setDate } from 'date-fns';

const departmentsAndRoles = {
  Engineering: ['Frontend Developer', 'Backend Developer', 'QA Engineer', 'DevOps Engineer'],
  Sales: ['Account Executive', 'Sales Development Rep', 'Sales Manager'],
  Marketing: ['Marketing Specialist', 'Content Creator', 'SEO Analyst'],
  HR: ['HR Generalist', 'Recruiter', 'HR Manager'],
  Design: ['UX/UI Designer', 'Graphic Designer', 'Product Designer'],
  Finance: ['Accountant', 'Financial Analyst'],
};

type Department = keyof typeof departmentsAndRoles;

const seedDemoData = async (firestore: any, userId: string) => {
    const userDocRef = doc(firestore, 'employees', userId);
    const userDocSnap = await getDoc(userDocRef);

    if (userDocSnap.exists() && !userDocSnap.data()?.demoDataSeeded) {
        const batch = writeBatch(firestore);
        const userData = userDocSnap.data();

        // 1. Seed last month's attendance based on role
        const lastMonth = subMonths(new Date(), 1);
        const year = getYear(lastMonth);
        const month = getMonth(lastMonth);
        const daysInMonth = getDaysInMonth(lastMonth);
        const attendanceRef = collection(firestore, 'employees', userId, 'attendance');
        
        let presentLikelihood = 0.9; // Default
        if (userData.department === 'Sales') presentLikelihood = 0.85; // More travel
        if (userData.department === 'HR') presentLikelihood = 0.95;

        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            const dayOfWeek = date.getDay();

            if (dayOfWeek === 0 || dayOfWeek === 6) continue; // Skip weekends

            const attendanceStatus = Math.random() < presentLikelihood ? 'Present' : (Math.random() < 0.5 ? 'Half-day' : 'Absent');
            const newRecordRef = doc(attendanceRef);
            batch.set(newRecordRef, {
                date: format(date, 'yyyy-MM-dd'),
                status: attendanceStatus,
                employeeId: userId,
            });
        }
        
        // 2. Seed a payslip for last month based on role
        const payslipRef = doc(collection(firestore, 'employees', userId, 'payslips'));
        let baseSalary = 50000;
        switch(userData.title) {
            case 'HR Manager': baseSalary = 90000; break;
            case 'Frontend Developer': baseSalary = 75000; break;
            case 'Accountant': baseSalary = 65000; break;
            case 'Sales Development Rep': baseSalary = 55000; break;
            case 'Account Executive': baseSalary = 60000; break;
        }
        const grossSalary = baseSalary + Math.floor(Math.random() * 10000);
        const deductions = grossSalary * (0.15 + (Math.random() * 0.05));
        batch.set(payslipRef, {
            id: payslipRef.id,
            employeeId: userId,
            month: format(lastMonth, 'MMMM'),
            year: year,
            grossSalary,
            deductions,
            netSalary: grossSalary - deductions,
            fileUrl: '#',
        });

        // 3. Seed completed onboarding tasks (generic for all)
        const onboardingTasksRef = collection(firestore, 'employees', userId, 'onboardingTasks');
        const tasks = [
            'Complete HR paperwork (W-4, I-9)',
            'Review company handbook',
            'Set up company email and accounts',
            'Complete security training',
            'Introduction to team members'
        ];
        tasks.forEach(taskTitle => {
            const taskRef = doc(onboardingTasksRef);
            batch.set(taskRef, {
                id: taskRef.id,
                title: taskTitle,
                completed: true,
                employeeId: userId,
            });
        });
        
        // 4. Update performance score and reviews based on user ID
        let perfScore = 4.2; // default score
        switch(userId) {
            case 'YyNySyPDa9Q3NfC3Ih9aZeB2Bnl2': perfScore = 4.8; break; // Vikas Kumar
            case 'govpdUh8tCNy3DGd9i5VUtgvLgC3': perfScore = 4.5; break; // sushant katnoria
            case 'VFKhNnJS8yb5lld1KTOnfacfLYY2': perfScore = 4.3; break; // Ashish Singh
            case 'bPxvmCgcVhQNL01EwqOprzV8IEu1': perfScore = 3.9; break; // Vinay Motla
            case '8LAVCSDm7idqMygSJ2xwn4Fin0B3': perfScore = 4.6; break; // kartik yadav
        }
        const lastReviewDate = format(subMonths(new Date(), 2), 'yyyy-MM-dd');
        const nextReviewDate = format(subMonths(new Date(), -4), 'yyyy-MM-dd');
        batch.update(userDocRef, {
            performanceScore: perfScore,
            lastReview: lastReviewDate,
            nextReview: nextReviewDate,
            onboardingStatus: 'Completed',
            demoDataSeeded: true // Mark as seeded
        });

        await batch.commit();
    }
};

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  // Sign-up state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [department, setDepartment] = useState<Department | ''>('');
  const [role, setRole] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');


  useEffect(() => {
    if (user && !isUserLoading) {
      router.push('/dashboard');
    }
  }, [user, isUserLoading, router]);

  const handlePasswordSignIn = async () => {
    setError(null);
    if (!auth || !firestore) return;
    if (!email || !password) {
        setError("Please enter your email and password.");
        return;
    }
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      // Seed data for existing users upon login
      await seedDemoData(firestore, userCredential.user.uid);
      router.push('/dashboard');
    } catch (e: any) {
      setError(e.message);
    }
  };
  
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!auth || !firestore || !department || !role || !companyName || !firstName || !lastName || !signupEmail || !signupPassword) {
        setError("Please fill out all fields.");
        return;
    }
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, signupEmail, signupPassword);
      const user = userCredential.user;
      
      const companyId = companyName.toLowerCase().replace(/\s+/g, '-');
      
      const employeeData = {
        id: user.uid,
        firstName,
        lastName,
        name: `${firstName} ${lastName}`,
        email: signupEmail,
        department,
        title: role,
        companyName,
        companyId,
        status: 'Active',
        onboardingStatus: 'Not Started',
        performanceScore: 0,
        lastReview: 'N/A',
        nextReview: 'N/A',
        phone: '',
        avatarUrl: `https://picsum.photos/seed/${user.uid}/100/100`,
        demoDataSeeded: false, // New users don't get demo data
      };

      await setDoc(doc(firestore, 'employees', user.uid), employeeData);
      
      const companyDocRef = doc(firestore, 'companies', companyId);
      const companyDocSnap = await getDoc(companyDocRef);
      if (!companyDocSnap.exists()) {
        await setDoc(companyDocRef, {
            id: companyId,
            companyName: companyName,
            importantContactIds: [],
        });
      }
      
    } catch (e: any) {
      setError(e.message);
    }
  };
  
  const handleTabChange = () => {
      setError(null);
  }

  if (isUserLoading || user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        Loading...
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-950">
      <div className="absolute top-8 left-8">
        <Link
          href="/"
          className="flex items-center justify-center"
          prefetch={false}
        >
          <div className="bg-primary text-primary-foreground p-2 rounded-lg">
            <Users className="h-6 w-6" />
          </div>
          <span className="ml-3 text-xl font-bold tracking-tight">NukariHR</span>
        </Link>
      </div>
      <Card className="w-full max-w-sm">
        <Tabs defaultValue="signin" onValueChange={handleTabChange} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="signin">Sign In</TabsTrigger>
            <TabsTrigger value="signup">Sign Up</TabsTrigger>
          </TabsList>
          <TabsContent value="signin">
                <CardHeader>
                    <CardTitle className="text-2xl">Login</CardTitle>
                    <CardDescription>
                        Enter your email and password below to login to your account.
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                    <div className="grid gap-2">
                    <Label htmlFor="email-signin">Email</Label>
                    <Input
                        id="email-signin"
                        type="email"
                        placeholder="m@example.com"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    </div>
                    <div className="grid gap-2">
                    <div className="flex items-center">
                        <Label htmlFor="password-signin">Password</Label>
                        <Link
                        href="#"
                        className="ml-auto inline-block text-sm underline"
                        >
                        Forgot your password?
                        </Link>
                    </div>
                    <Input
                        id="password-signin"
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    </div>
                    {error && <p className="text-sm text-destructive">{error}</p>}
                </CardContent>
                <CardFooter>
                    <Button onClick={handlePasswordSignIn} className="w-full">
                        Sign In
                    </Button>
                </CardFooter>
          </TabsContent>
          <TabsContent value="signup">
            <form onSubmit={handleSignUp}>
              <CardHeader>
                <CardTitle className="text-2xl">Sign Up</CardTitle>
                <CardDescription>
                  Create an account to get started.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                  <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                          <Label htmlFor="first-name">First Name</Label>
                          <Input id="first-name" placeholder="Alex" required value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                      </div>
                      <div className="grid gap-2">
                          <Label htmlFor="last-name">Last Name</Label>
                          <Input id="last-name" placeholder="Doe" required value={lastName} onChange={(e) => setLastName(e.target.value)} />
                      </div>
                  </div>
                   <div className="grid gap-2">
                      <Label htmlFor="email-signup">Email</Label>
                      <Input
                      id="email-signup"
                      type="email"
                      placeholder="m@example.com"
                      required
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      />
                  </div>
                  <div className="grid gap-2">
                      <Label htmlFor="password-signup">Password</Label>
                      <Input
                      id="password-signup"
                      type="password"
                      placeholder="••••••••"
                      required
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      />
                  </div>
                 <div className="grid gap-2">
                    <Label htmlFor="company-name">Company Name</Label>
                    <Input id="company-name" placeholder="Your Company LLC" required value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="department">Department</Label>
                    <Select value={department} onValueChange={(value) => {
                        setDepartment(value as Department);
                        setRole(''); // Reset role when department changes
                    }}>
                        <SelectTrigger id="department">
                            <SelectValue placeholder="Select a department" />
                        </SelectTrigger>
                        <SelectContent>
                            {Object.keys(departmentsAndRoles).map(dep => (
                                <SelectItem key={dep} value={dep}>{dep}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                 {department && <div className="grid gap-2">
                    <Label htmlFor="role">Role</Label>
                    <Select value={role} onValueChange={setRole} required>
                        <SelectTrigger id="role">
                            <SelectValue placeholder="Select a role" />
                        </SelectTrigger>
                        <SelectContent>
                            {departmentsAndRoles[department]?.map(role => (
                                <SelectItem key={role} value={role}>{role}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>}
                {error && <p className="text-sm text-destructive">{error}</p>}
              </CardContent>
              <CardFooter>
                  <Button type="submit" className="w-full">
                  Create Account
                  </Button>
              </CardFooter>
             </form>
          </TabsContent>
        </Tabs>
         <div className="px-6 pb-6 text-center text-xs text-gray-500">
            By signing in or creating an account, you agree to our{' '}
            <Link href="#" className="underline">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link href="#" className="underline">
              Privacy Policy
            </Link>
            .
          </div>
      </Card>
    </div>
  );
}
