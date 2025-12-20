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
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from '@/components/ui/chart';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { TrendingUp } from 'lucide-react';
import { useUser, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { useMemo } from 'react';
import { collection } from 'firebase/firestore';

const chartConfig = {
  count: {
    label: 'Employees',
    color: 'hsl(var(--primary))',
  },
} satisfies ChartConfig;

type UserRole = 'employee' | 'manager' | 'hr';

const calculatePerformanceDistribution = (employeeList: any[]) => {
    const distribution = [
        { rating: '1', count: 0 },
        { rating: '2', count: 0 },
        { rating: '3', count: 0 },
        { rating: '4', count: 0 },
        { rating: '5', count: 0 },
    ];
    employeeList.forEach(emp => {
        const score = Math.round(emp.performanceScore);
        if (score >= 1 && score <= 5) {
            distribution[score - 1].count++;
        }
    });
    return distribution;
}


export default function PerformancePage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const employeesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'employees');
  }, [firestore]);
  const { data: employees, isLoading: isLoadingEmployees } = useCollection(employeesQuery);

  const { currentEmployee, departmentEmployees, allEmployees, userRole } = useMemo(() => {
    if (!user || !employees) {
      return { currentEmployee: null, departmentEmployees: [], allEmployees: [], userRole: 'employee' as UserRole };
    }
    
    const currentUserEmail = user.email || '';
    const employee = employees.find((e: any) => e.email === currentUserEmail);

    if (!employee) {
        return { currentEmployee: null, departmentEmployees: [], allEmployees: [], userRole: 'employee' as UserRole };
    }

    let role: UserRole = 'employee';
    if (employee.department === 'HR') {
      role = 'hr';
    } else if (employee.title.includes('Manager') || employee.title.includes('Director')) {
      role = 'manager';
    }

    let depEmployees: any[] = [];
    if (role === 'manager') {
        depEmployees = employees.filter(
          (e: any) => e.department === employee.department && e.id !== employee.id
        );
    }
    
    let allEmps: any[] = [];
    if (role === 'hr') {
        allEmps = employees.filter((e: any) => e.id !== employee.id);
    }


    return { currentEmployee: employee, departmentEmployees: depEmployees, allEmployees: allEmps, userRole: role };
  }, [user, employees]);

  const companyChartData = useMemo(() => calculatePerformanceDistribution(employees || []), [employees]);
  const departmentChartData = useMemo(() => calculatePerformanceDistribution(departmentEmployees), [departmentEmployees]);


  if (isUserLoading || isLoadingEmployees) {
    return <div className="p-8">Loading performance data...</div>;
  }
  
  const canStartReview = userRole === 'hr' || userRole === 'manager';

  const renderEmployeeTable = (employeeList: any[], isOwn: boolean = false) => (
     <Table>
        <TableHeader>
            <TableRow>
            <TableHead>Employee</TableHead>
            <TableHead>Last Review</TableHead>
            <TableHead>Next Review</TableHead>
            <TableHead className="text-right">Score</TableHead>
            {(canStartReview && !isOwn) && <TableHead className="text-right">Actions</TableHead>}
            </TableRow>
        </TableHeader>
        <TableBody>
            {employeeList.map((employee) => (
            <TableRow key={employee.id}>
                <TableCell>
                <div className="flex items-center gap-3">
                    <Avatar className="hidden h-9 w-9 sm:flex">
                    <AvatarImage
                        src={employee.avatarUrl}
                        alt="Avatar"
                        data-ai-hint="person face"
                    />
                    <AvatarFallback>
                        {employee.name.charAt(0)}
                    </AvatarFallback>
                    </Avatar>
                    <div className="font-medium">{employee.name}</div>
                </div>
                </TableCell>
                <TableCell>{employee.lastReview}</TableCell>
                <TableCell>{employee.nextReview}</TableCell>
                <TableCell className="text-right">
                {employee.performanceScore > 0
                    ? employee.performanceScore.toFixed(1)
                    : 'N/A'}
                </TableCell>
                {(canStartReview && !isOwn) && (
                <TableCell className="text-right">
                    <Button variant="outline" size="sm">
                    <TrendingUp className="mr-2 h-4 w-4" />
                    Start Review
                    </Button>
                </TableCell>
                )}
            </TableRow>
            ))}
        </TableBody>
    </Table>
  );

  const renderPerfDistributionCard = (title: string, description: string, data: any[]) => (
    <Card>
        <CardHeader>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
            <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
            <BarChart accessibilityLayer data={data}>
                <CartesianGrid vertical={false} />
                <XAxis
                dataKey="rating"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
                tickFormatter={(value) => `⭐️ ${value}`}
                />
                <YAxis />
                <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="dot" />}
                />
                <Bar dataKey="count" fill="var(--color-count)" radius={4} />
            </BarChart>
            </ChartContainer>
        </CardContent>
    </Card>
  )

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Performance</h2>
      </div>

      <div className="grid gap-6 md:grid-cols-5">
        <div className="md:col-span-2">
            {renderPerfDistributionCard("Company-Wide Performance", "Performance ratings across the entire company.", companyChartData)}
        </div>
        <Card className="md:col-span-3">
            <CardHeader>
            <CardTitle>My Performance Review</CardTitle>
            <CardDescription>
                Your personal performance history.
            </CardDescription>
            </CardHeader>
            <CardContent>
                {currentEmployee ? renderEmployeeTable([currentEmployee], true) : <p>Your performance data is not available yet.</p>}
            </CardContent>
        </Card>
      </div>

      {userRole === 'manager' && departmentEmployees.length > 0 && (
          <div className="grid gap-6 md:grid-cols-5">
            <div className="md:col-span-2">
                {renderPerfDistributionCard("Department Performance", "Performance distribution in your department.", departmentChartData)}
            </div>
            <Card className="md:col-span-3">
                <CardHeader>
                <CardTitle>Department Reviews</CardTitle>
                <CardDescription>
                    Manage performance reviews for your department.
                </CardDescription>
                </CardHeader>
                <CardContent>
                    {renderEmployeeTable(departmentEmployees)}
                </CardContent>
            </Card>
         </div>
      )}

      {userRole === 'hr' && (
        <Card>
            <CardHeader>
            <CardTitle>All Employee Reviews</CardTitle>
            <CardDescription>
                Manage and track performance for all employees.
            </CardDescription>
            </CardHeader>
            <CardContent>
                {renderEmployeeTable(allEmployees)}
            </CardContent>
        </Card>
      )}
    </div>
  );
}
