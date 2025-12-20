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
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Progress } from '@/components/ui/progress';
import { useUser, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { useMemo } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';

type UserRole = 'employee' | 'manager' | 'hr';

export default function Dashboard() {
  const { user } = useUser();
  const firestore = useFirestore();

  const employeesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'employees');
  }, [firestore]);
  const { data: employees, isLoading: isLoadingEmployees } = useCollection(employeesQuery);

  const { userRole, currentUser } = useMemo(() => {
    if (!user || !employees) return { userRole: 'employee' as UserRole, currentUser: null };

    const employee = employees.find((e: any) => e.email === user.email);
    if (!employee) return { userRole: 'employee' as UserRole, currentUser: null };

    let role: UserRole = 'employee';
    if (employee.department === 'HR') role = 'hr';
    else if (employee.title.includes('Manager') || employee.title.includes('Director')) role = 'manager';
    
    return { userRole: role, currentUser: employee };
  }, [user, employees]);

  const onboardingTasksQuery = useMemoFirebase(() => {
    if (!firestore || !currentUser) return null;
    return collection(firestore, 'employees', currentUser.id, 'onboardingTasks');
  }, [firestore, currentUser]);
  const { data: onboardingTasks, isLoading: isLoadingTasks } = useCollection(onboardingTasksQuery);
  
    const timeOffRequestsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        if (userRole === 'employee' && currentUser) {
            return collection(firestore, 'employees', currentUser.id, 'timeOffRequests');
        }
        // For managers and HR, we will fetch per-employee and aggregate
        return null;
    }, [firestore, userRole, currentUser]);

    const { data: directTimeOffRequests, isLoading: isLoadingDirectRequests } = useCollection(timeOffRequestsQuery);
    
    const { data: aggregatedTimeOffRequests, isLoading: isLoadingAggregatedRequests } = useCollection(
        useMemoFirebase(() => {
            if (!firestore || !employees || (userRole !== 'hr' && userRole !== 'manager')) return null;

            const relevantEmployees =
                userRole === 'hr'
                    ? employees
                    : employees.filter(e => e.department === currentUser?.department);

            const fetchAllRequests = async () => {
                const allRequests: any[] = [];
                for (const emp of relevantEmployees) {
                    const requestsRef = collection(firestore, 'employees', emp.id, 'timeOffRequests');
                    const requestsSnap = await getDocs(requestsRef);
                    requestsSnap.forEach(doc => {
                        allRequests.push({ ...doc.data(), id: doc.id });
                    });
                }
                return allRequests;
            };

            // This is a bit of a hack to use useCollection for an async operation
            // A proper implementation might use a dedicated state management for this
            const promise = fetchAllRequests();
            const wrapper = {
                onSnapshot: (callback: (snapshot: { docs: any[] }) => void) => {
                    promise.then(data => callback({ docs: data.map(d => ({ id: d.id, data: () => d })) }));
                    return () => {}; // Unsubscribe
                },
                __memo: true,
                type: 'collection',
            };
            return wrapper as any;

        }, [firestore, employees, userRole, currentUser])
    );

    const timeOffRequests = userRole === 'employee' ? directTimeOffRequests : aggregatedTimeOffRequests;
    const isLoadingRequests = userRole === 'employee' ? isLoadingDirectRequests : isLoadingAggregatedRequests;


  const newHires = useMemo(() => employees?.filter(
    (e: any) => e.onboardingStatus !== 'Completed'
  ) || [], [employees]);

  const recentRequests = useMemo(() => {
      if (!timeOffRequests) return [];
      // Already filtered by role in the query/fetching logic
      return timeOffRequests.slice(0, 3);
    }, [timeOffRequests]);

  const getOnboardingProgress = (employeeId: string) => {
    // This part is tricky with subcollections for all users.
    // For now, we'll keep it simple and focus on a single user's tasks if available.
    if (onboardingTasks && currentUser?.id === employeeId) {
        if (onboardingTasks.length === 0) return 0;
        const completedTasks = onboardingTasks.filter((t: any) => t.completed).length;
        return (completedTasks / onboardingTasks.length) * 100;
    }
    return 0; // Placeholder for other employees
  };
  
  const pendingRequestsCount = useMemo(() => {
      if (!timeOffRequests) return 0;
      // This will count pending requests from the already filtered list.
      return timeOffRequests.filter((r: any) => r.status === 'Pending').length;
  }, [timeOffRequests]);

  if (isLoadingEmployees || isLoadingRequests || isLoadingTasks) {
    return <div className="flex h-screen items-center justify-center">Loading Dashboard...</div>;
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Employees
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{employees?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              in your company
            </p>
          </CardContent>
        </Card>
        {(userRole === 'hr' || userRole === 'manager') && (
            <>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      Onboarding
                    </CardTitle>
                    <ClipboardList className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{newHires.length}</div>
                    <p className="text-xs text-muted-foreground">
                      New hires to onboard
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Pending Time Off</CardTitle>
                    <CalendarPlus className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{pendingRequestsCount}</div>
                    <p className="text-xs text-muted-foreground">
                      requests need approval
                    </p>
                  </CardContent>
                </Card>
            </>
        )}
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Performance Reviews</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5</div>
            <p className="text-xs text-muted-foreground">
              reviews scheduled for Q3
            </p>
          </CardContent>
        </Card>
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-7">
        {(userRole === 'hr') &&
            <Card className="lg:col-span-4">
              <CardHeader>
                <CardTitle>Onboarding New Hires</CardTitle>
                <CardDescription>
                  Tracking progress for employees currently in the onboarding process.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                 {newHires.length > 0 ? (newHires.map((employee: any) => {
                  const progress = getOnboardingProgress(employee.id);
                  return (
                  <Link href="/onboarding" key={employee.id}>
                    <div className="flex items-center space-x-4 p-2 rounded-lg hover:bg-accent transition-colors">
                      <Avatar>
                        <AvatarImage src={employee.avatarUrl} alt={employee.name} data-ai-hint="person face" />
                        <AvatarFallback>{employee.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-medium">{employee.name}</p>
                        <p className="text-sm text-muted-foreground">{employee.title}</p>
                      </div>
                      <div className="w-32">
                        <div className="flex justify-between text-xs text-muted-foreground mb-1">
                          <span>Progress</span>
                          <span>{Math.round(progress)}%</span>
                        </div>
                        <Progress value={progress} className="h-2" />
                      </div>
                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    </div>
                  </Link>
                )})) : (
                  <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg">
                    <CheckCircle className="w-12 h-12 text-green-500 mb-4" />
                    <p className="font-semibold">All New Hires Onboarded!</p>
                    <p className="text-sm text-muted-foreground">No pending onboarding processes at the moment.</p>
                  </div>
                )}
              </CardContent>
            </Card>
        }
        <Card className={(userRole === 'hr' || userRole === 'manager') ? "lg:col-span-3" : "lg:col-span-7"}>
          <CardHeader>
            <CardTitle>Recent Time-Off Requests</CardTitle>
            <CardDescription>
              A quick look at the latest leave requests.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentRequests.map((request: any) => {
               const employee = employees?.find((e: any) => e.id === request.employeeId);
               return (
                <div key={request.id} className="flex items-center space-x-4">
                  <Avatar>
                    <AvatarImage src={employee?.avatarUrl} alt={employee?.name} data-ai-hint="person face"/>
                    <AvatarFallback>{employee?.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{employee?.name}</p>
                    <p className="text-sm text-muted-foreground">{request.type} &middot; {request.startDate} - {request.endDate}</p>
                  </div>
                  <div className="ml-auto">
                    <Badge variant={request.status === 'Approved' ? 'default' : request.status === 'Pending' ? 'secondary' : 'destructive'} className="capitalize">{request.status.toLowerCase()}</Badge>
                  </div>
                </div>
               )
            })}
             <Link href="/time-off" className="!mt-6">
                <Button className="w-full" variant="outline">View All Requests</Button>
             </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
