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
import { Users, ArrowLeft } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { doc, setDoc } from 'firebase/firestore';

const departmentsAndRoles = {
  Engineering: ['Frontend Developer', 'Backend Developer', 'QA Engineer', 'DevOps Engineer'],
  Sales: ['Account Executive', 'Sales Development Rep', 'Sales Manager'],
  Marketing: ['Marketing Specialist', 'Content Creator', 'SEO Analyst'],
  HR: ['HR Generalist', 'Recruiter', 'HR Manager'],
  Design: ['UX/UI Designer', 'Graphic Designer', 'Product Designer'],
  Finance: ['Accountant', 'Financial Analyst'],
};

type Department = keyof typeof departmentsAndRoles;

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  // Common OTP state
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [passwordLoginStep, setPasswordLoginStep] = useState(1);

  // Sign-up state
  const [signupStep, setSignupStep] = useState(1);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [gender, setGender] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [department, setDepartment] = useState<Department | ''>('');
  const [role, setRole] = useState('');

  useEffect(() => {
    if (user && !isUserLoading) {
      router.push('/dashboard');
    }
  }, [user, isUserLoading, router]);

  const handlePasswordSignInRequest = () => {
    setError(null);
    if (!email || !password) {
        setError("Please enter your email and password.");
        return;
    }
    // In a real app, you would verify credentials before sending OTP.
    // For simulation, we'll just proceed to the OTP step.
    console.log(`Sending OTP to ${email} for password login.`);
    setPasswordLoginStep(2);
  }

  const handlePasswordSignInFinal = async () => {
    setError(null);
    if (!auth) return;
    if (!otp) {
        setError("Please enter the OTP.");
        return;
    }
    // In a real app, you would verify the OTP here.
    // For simulation, we'll now sign the user in with their original credentials.
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push('/dashboard');
    } catch (e: any) {
      setError(e.message);
      setPasswordLoginStep(1); // Go back to password step on error
    }
  };

  const handleSendOtp = () => {
    if (email) {
      // In a real app, you would integrate with an OTP service here.
      // For this simulation, we'll just set otpSent to true.
      console.log(`Sending OTP to ${email}`);
      setError(null);
      setOtpSent(true);
    } else {
      setError('Please enter a valid email address.');
    }
  };

  const handleOtpLogin = async () => {
    if (!auth) return;
    if (otp) {
        // In a real app, you would verify the OTP with a backend service
        // and then sign in the user. For simulation, we'll sign in anonymously
        // or create a user if they don't exist to simulate a session.
        try {
            // This is a simulation. A real implementation would use a custom token
            // from your backend after OTP verification.
            // For now, we'll just log in with the test user for demo purposes.
            await signInWithEmailAndPassword(auth, "test@test.com", "password");
            router.push('/dashboard');
        } catch (e: any) {
            setError(e.message);
        }
    } else {
        setError("Please enter the OTP.");
    }
  };

  const handleSendSignupOtp = () => {
    if (email && password) {
      // In a real app, you would integrate with an OTP service here.
      setError(null);
      setSignupStep(2);
    } else {
      setError('Please enter a valid email and password.');
    }
  };
  
  const handleVerifySignupOtp = () => {
     if (otp) { // Simple check for simulation
       setError(null);
       setSignupStep(3);
     } else {
       setError('Please enter the OTP.');
     }
  };

  const handleDetailsSubmit = () => {
    if (firstName && lastName && gender) {
      setError(null);
      setSignupStep(4);
    } else {
      setError('Please fill out all your details.');
    }
  };
  
  const handleSignUp = async () => {
    setError(null);
    if (!auth || !firestore || !department || !role || !companyName) {
        setError("Please fill out all fields.");
        return;
    }
    try {
      // This is where all the collected data would be used to create the user
      // and potentially save their profile to Firestore.
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      const companyId = companyName.toLowerCase().replace(/\s+/g, '-');
      
      const employeeData = {
        id: user.uid,
        firstName,
        lastName,
        name: `${firstName} ${lastName}`,
        email,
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
      };

      await setDoc(doc(firestore, 'employees', user.uid), employeeData);
      
      router.push('/dashboard');
    } catch (e: any) {
      setError(e.message);
    }
  };

  const renderPasswordSignInSteps = () => {
    switch(passwordLoginStep) {
        case 1:
            return (
                <>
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
                    <Button onClick={handlePasswordSignInRequest} className="w-full">
                        Send OTP
                    </Button>
                </CardFooter>
                </>
            );
        case 2:
            return (
                <>
                <CardHeader>
                    <Button variant="ghost" size="sm" className="w-fit p-0 h-auto" onClick={() => setPasswordLoginStep(1)}><ArrowLeft className="mr-2 h-4 w-4" /> Go Back</Button>
                    <CardTitle className="text-2xl">Verify Your Identity</CardTitle>
                    <CardDescription>
                    For your security, please enter the code sent to {email}.
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                    <div className="grid gap-2">
                    <Label htmlFor="otp-password">One-Time Password</Label>
                    <Input
                        id="otp-password"
                        type="text"
                        placeholder="123456"
                        required
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                    />
                    </div>
                    {error && <p className="text-sm text-destructive">{error}</p>}
                </CardContent>
                <CardFooter>
                    <Button onClick={handlePasswordSignInFinal} className="w-full">
                    Verify & Sign In
                    </Button>
                </CardFooter>
                </>
            );
        default:
            return null;
    }
  }
  
  const renderSignUpSteps = () => {
    switch(signupStep) {
      case 1: // Email and Password
        return (
          <>
            <CardHeader>
              <CardTitle className="text-2xl">Sign Up</CardTitle>
              <CardDescription>
                Create an account to get started. We'll send you a code to verify your email.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="email-signup">Email</Label>
                <Input
                  id="email-signup"
                  type="email"
                  placeholder="m@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password-signup">Password</Label>
                <Input
                  id="password-signup"
                  type="password"
                  placeholder="••••••••"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
            </CardContent>
            <CardFooter>
              <Button onClick={handleSendSignupOtp} className="w-full">
                Send OTP
              </Button>
            </CardFooter>
          </>
        );
      case 2: // OTP Verification
        return (
            <>
              <CardHeader>
                <Button variant="ghost" size="sm" className="w-fit p-0 h-auto" onClick={() => setSignupStep(1)}><ArrowLeft className="mr-2 h-4 w-4" /> Go Back</Button>
                <CardTitle className="text-2xl">Verify Your Email</CardTitle>
                <CardDescription>
                  Enter the code we sent to {email}.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="otp">One-Time Password</Label>
                  <Input
                    id="otp"
                    type="text"
                    placeholder="123456"
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                  />
                </div>
                {error && <p className="text-sm text-destructive">{error}</p>}
              </CardContent>
              <CardFooter>
                <Button onClick={handleVerifySignupOtp} className="w-full">
                  Verify &amp; Continue
                </Button>
              </CardFooter>
            </>
        );
      case 3: // User Details
          return (
            <>
              <CardHeader>
                 <Button variant="ghost" size="sm" className="w-fit p-0 h-auto" onClick={() => setSignupStep(2)}><ArrowLeft className="mr-2 h-4 w-4" /> Go Back</Button>
                <CardTitle className="text-2xl">Tell Us About Yourself</CardTitle>
                <CardDescription>
                  Let's get your profile set up.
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
                    <Label>Gender</Label>
                    <RadioGroup defaultValue={gender} onValueChange={setGender} className="flex gap-4 pt-2">
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="male" id="male" />
                            <Label htmlFor="male">Male</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="female" id="female" />
                            <Label htmlFor="female">Female</Label>
                        </div>
                         <div className="flex items-center space-x-2">
                            <RadioGroupItem value="other" id="other" />
                            <Label htmlFor="other">Other</Label>
                        </div>
                    </RadioGroup>
                </div>
                {error && <p className="text-sm text-destructive">{error}</p>}
              </CardContent>
              <CardFooter>
                <Button onClick={handleDetailsSubmit} className="w-full">
                  Next
                </Button>
              </CardFooter>
            </>
          );
      case 4: // Department and Role
          return (
             <>
              <CardHeader>
                <Button variant="ghost" size="sm" className="w-fit p-0 h-auto" onClick={() => setSignupStep(3)}><ArrowLeft className="mr-2 h-4 w-4" /> Go Back</Button>
                <CardTitle className="text-2xl">What's Your Role?</CardTitle>
                <CardDescription>
                  This helps us customize your experience.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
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
                    <Select value={role} onValueChange={setRole}>
                        <SelectTrigger id="role">
                            <SelectValue placeholder="Select a role" />
                        </SelectTrigger>
                        <SelectContent>
                            {departmentsAndRoles[department].map(role => (
                                <SelectItem key={role} value={role}>{role}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>}
                {error && <p className="text-sm text-destructive">{error}</p>}
              </CardContent>
              <CardFooter>
                <Button onClick={handleSignUp} className="w-full">
                  Create Account
                </Button>
              </CardFooter>
            </>
          );
      default:
        return null;
    }
  };
  
  const handleTabChange = () => {
      setError(null);
      setOtp('');
      setOtpSent(false);
      setPasswordLoginStep(1);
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
        <Tabs defaultValue="signin-password" onValueChange={handleTabChange} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="signin-password">Password</TabsTrigger>
            <TabsTrigger value="signin-otp">OTP Only</TabsTrigger>
            <TabsTrigger value="signup">Sign Up</TabsTrigger>
          </TabsList>
          <TabsContent value="signin-password">
            {renderPasswordSignInSteps()}
          </TabsContent>
           <TabsContent value="signin-otp">
            <CardHeader>
              <CardTitle className="text-2xl">Sign in with OTP</CardTitle>
              <CardDescription>
                We'll send a temporary code to your email address.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
             {!otpSent ? (
                <div className="grid gap-2">
                    <Label htmlFor="email-otp-signin">Email</Label>
                    <Input
                    id="email-otp-signin"
                    type="email"
                    placeholder="m@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    />
                </div>
              ) : (
                <div className="grid gap-2">
                    <Button variant="ghost" size="sm" className="w-fit p-0 h-auto" onClick={() => setOtpSent(false)}><ArrowLeft className="mr-2 h-4 w-4" /> Go Back</Button>
                    <Label htmlFor="otp-input">One-Time Password</Label>
                    <Input
                    id="otp-input"
                    type="text"
                    placeholder="123456"
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    />
                </div>
              )}

              {error && <p className="text-sm text-destructive">{error}</p>}
            </CardContent>
            <CardFooter>
                {!otpSent ? (
                    <Button onClick={handleSendOtp} className="w-full">
                        Send OTP
                    </Button>
                ) : (
                    <Button onClick={handleOtpLogin} className="w-full">
                        Sign in with OTP
                    </Button>
                )}
            </CardFooter>
          </TabsContent>
          <TabsContent value="signup">
            {renderSignUpSteps()}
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
