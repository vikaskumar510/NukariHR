'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Users,
  CalendarClock,
  TrendingUp,
  ClipboardList,
  FileDown,
  Bell,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useUser, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { useMemo, useState, useEffect } from 'react';
import { collection, query, where, getDocs, Query } from 'firebase/firestore';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from '@/components/ui/chart';
import { Bar, BarChart, CartesianGrid, XAxis, Pie, PieChart, Cell } from 'recharts';

const chartConfig = {
  employees: {
    label: 'Employees',
  },
  engineering: { label: 'Engineering', color: 'hsl(var(--chart-1))' },
  sales: { label: 'Sales', color: 'hsl(var(--chart-2))' },
  marketing: { label: 'Marketing', color: 'hsl(var(--chart-3))' },
  hr: { label: 'HR', color: 'hsl(var(--chart-4))' },
  design: { label: 'Design', color: 'hsl(var(--chart-5))' },
  finance: { label: 'Finance', color: 'hsl(var(--chart-1))' },
} satisfies ChartConfig;

const COLORS = [
    'hsl(var(--chart-1))',
    'hsl(var(--chart-2))',
    'hsl(var(--chart-3))',
    'hsl(var(--chart-4))',
    'hsl(var(--chart-5))',
];

export default function Dashboard() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);

  const employeesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'employees');
  }, [firestore]);

  const { data: employees, isLoading: isLoadingEmployees } = useCollection(employeesQuery);

  const { currentUser, userRole } = useMemo(() => {
    if (!user || !employees) return { currentUser: null, userRole: 'employee' };

    const employee = employees.find((e: any) => e.email === user.email);
    if (!employee) return { currentUser: null, userRole: 'employee' };
    
    let role = 'employee';
    if (employee.department === 'HR') role = 'hr';
    else if (employee.title.includes('Manager') || employee.title.includes('Director')) role = 'manager';
    
    return { currentUser: employee, userRole: role };
  }, [user, employees]);

  useEffect(() => {
    if (!firestore || !currentUser || !employees || (userRole !== 'hr' && userRole !== 'manager')) {
      setPendingRequestsCount(0);
      return;
    }

    const fetchPendingRequests = async () => {
      const relevantEmployees =
        userRole === 'hr'
          ? employees
          : employees.filter((e: any) => e.department === currentUser.department);

      let totalPending = 0;
      for (const emp of relevantEmployees) {
        const requestsRef = collection(firestore, 'employees', emp.id, 'timeOffRequests');
        const q = query(requestsRef, where('status', '==', 'Pending'));
        try {
          const querySnapshot = await getDocs(q);
          totalPending += querySnapshot.size;
        } catch (error) {
          console.error(`Failed to fetch pending requests for employee ${emp.id}:`, error);
        }
      }
      setPendingRequestsCount(totalPending);
    };

    fetchPendingRequests();
  }, [firestore, currentUser, employees, userRole]);

  const departmentDistribution = useMemo(() => {
    if (!employees) return [];
    const counts = employees.reduce((acc, emp) => {
        const dep = emp.department || 'Unknown';
        acc[dep] = (acc[dep] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [employees]);
  
  const performanceData = [
      { month: 'Jan', average: 4.2 },
      { month: 'Feb', average: 4.5 },
      { month: 'Mar', average: 4.3 },
      { month: 'Apr', average: 4.6 },
      { month: 'May', average: 4.8 },
      { month: 'Jun', average: 4.7 },
  ];

  const reports = [
    { name: 'Full Employee List', description: 'All active and inactive employee profiles.' },
    { name: 'Monthly Leave Report', description: 'Summary of all approved leave for the last month.' },
    { name: 'Performance Review Summary', description: 'Aggregated performance scores by department.' },
    { name: 'New Hires Report', description: 'List of all employees hired in the last quarter.' }
  ]
  
  const notifications = [
      { title: 'New Leave Request', description: 'Liam Johnson has requested sick leave.', time: '5m ago' },
      { title: 'Onboarding Complete', description: 'Sophia Nguyen has completed all onboarding tasks.', time: '1h ago'},
      { title: 'Performance Review Due', description: 'Your performance review with your manager is scheduled for next week.', time: '3d ago'}
  ]

  if (isLoadingEmployees || !currentUser) {
    return <div className="flex h-screen items-center justify-center">Loading Dashboard...</div>;
  }

  const overviewCards = [
    {
      title: 'Total Employees',
      value: employees?.length || 0,
      icon: Users,
      change: '+2 this month',
      href: '/employees',
    },
    {
      title: 'Pending Leave',
      value: pendingRequestsCount,
      icon: CalendarClock,
      change: '+5% from last month',
      href: '/time-off',
    },
    {
      title: 'High Performers',
      value: '12',
      icon: TrendingUp,
      change: 'Top 10%',
      href: '/performance',
    },
    {
      title: 'Onboarding Tasks',
      value: '8',
      icon: ClipboardList,
      change: '3 overdue',
      href: '/onboarding',
    },
  ];

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
      </div>
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {overviewCards.map((card) => (
              <Link href={card.href} key={card.title}>
                <Card className="hover:bg-card/90 transition-colors">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      {card.title}
                    </CardTitle>
                    <card.icon className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{card.value}</div>
                    <p className="text-xs text-muted-foreground">
                      {card.change}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4">
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>
                  You have 5 new leave requests to review.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>
                        <div className="font-medium">Liam Johnson</div>
                        <div className="hidden text-sm text-muted-foreground md:inline">
                          liam@example.com
                        </div>
                      </TableCell>
                      <TableCell>Sick Leave</TableCell>
                      <TableCell>
                        <Badge variant="secondary">Pending</Badge>
                      </TableCell>
                      <TableCell>2023-06-23</TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="sm">
                          Review
                        </Button>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            <Card className="col-span-3">
              <CardHeader>
                <CardTitle>Team Members</CardTitle>
                <CardDescription>
                  Recently active members of your team.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-8">
                  {employees?.slice(0, 5).map((employee: any) => (
                    <div className="flex items-center" key={employee.id}>
                      <Avatar className="h-9 w-9">
                        <AvatarImage
                          src={employee.avatarUrl}
                          alt="Avatar"
                          data-ai-hint="person face"
                        />
                        <AvatarFallback>
                          {employee.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="ml-4 space-y-1">
                        <p className="text-sm font-medium leading-none">
                          {employee.name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {employee.email}
                        </p>
                      </div>
                      <div className="ml-auto font-medium">
                        <Badge variant="outline">{employee.department}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        <TabsContent value="analytics" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                 <Card className="col-span-4">
                    <CardHeader>
                        <CardTitle>Performance Trend</CardTitle>
                        <CardDescription>Average performance rating over the last 6 months.</CardDescription>
                    </CardHeader>
                    <CardContent className="pl-2">
                         <ChartContainer config={chartConfig} className="h-[250px] w-full">
                            <BarChart data={performanceData}>
                                <CartesianGrid vertical={false} />
                                <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
                                <ChartTooltip content={<ChartTooltipContent />} />
                                <Bar dataKey="average" fill="hsl(var(--primary))" radius={8} />
                            </BarChart>
                        </ChartContainer>
                    </CardContent>
                </Card>
                 <Card className="col-span-3">
                    <CardHeader>
                        <CardTitle>Employee Distribution</CardTitle>
                        <CardDescription>Headcount by department.</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <ChartContainer config={chartConfig} className="h-[250px] w-full">
                            <PieChart>
                                <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                                <Pie data={departmentDistribution} dataKey="value" nameKey="name" innerRadius={50} strokeWidth={5}>
                                     {departmentDistribution.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ChartContainer>
                    </CardContent>
                </Card>
            </div>
        </TabsContent>
        <TabsContent value="reports" className="space-y-4">
            <Card>
                <CardHeader>
                    <CardTitle>Report Center</CardTitle>
                    <CardDescription>Generate and download company reports.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Report Name</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {reports.map((report) => (
                                <TableRow key={report.name}>
                                    <TableCell className="font-medium">{report.name}</TableCell>
                                    <TableCell className="text-muted-foreground">{report.description}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="outline" size="sm">
                                            <FileDown className="mr-2 h-4 w-4" />
                                            Download
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="notifications" className="space-y-4">
             <Card>
                <CardHeader>
                    <CardTitle>Recent Notifications</CardTitle>
                    <CardDescription>Your latest alerts and updates.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                   {notifications.map((notification, index) => (
                       <div key={index} className="flex items-start gap-4 p-4 border rounded-lg">
                           <div className="bg-primary/10 text-primary p-3 rounded-full">
                                <Bell className="h-5 w-5"/>
                           </div>
                           <div className="flex-1">
                                <p className="font-medium">{notification.title}</p>
                                <p className="text-sm text-muted-foreground">{notification.description}</p>
                           </div>
                           <p className="text-xs text-muted-foreground">{notification.time}</p>
                       </div>
                   ))}
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
