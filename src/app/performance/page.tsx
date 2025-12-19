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
import { employees } from '@/lib/data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { TrendingUp } from 'lucide-react';
import { useUser } from '@/firebase';
import { useMemo } from 'react';

const chartData = [
  { rating: '1', count: 2 },
  { rating: '2', count: 5 },
  { rating: '3', count: 15 },
  { rating: '4', count: 25 },
  { rating: '5', count: 12 },
];

const chartConfig = {
  count: {
    label: 'Employees',
    color: 'hsl(var(--primary))',
  },
} satisfies ChartConfig;

type UserRole = 'employee' | 'manager' | 'hr';

export default function PerformancePage() {
  const { user, isUserLoading } = useUser();

  const { currentEmployee, departmentEmployees, allEmployees, userRole } = useMemo(() => {
    if (!user || !employees.length) {
      return { currentEmployee: null, departmentEmployees: [], allEmployees: [], userRole: 'employee' as UserRole };
    }
    
    const currentUserEmail = user.email || 'olivia.m@nukari.com';
    const employee = employees.find(e => e.email === currentUserEmail);

    if (!employee) {
        return { currentEmployee: null, departmentEmployees: [], allEmployees: [], userRole: 'employee' as UserRole };
    }

    let role: UserRole = 'employee';
    if (employee.department === 'HR') {
      role = 'hr';
    } else if (employee.title.includes('Manager') || employee.title.includes('Director')) {
      role = 'manager';
    }

    let depEmployees = [];
    if (role === 'manager') {
        depEmployees = employees.filter(
          (e) => e.department === employee.department && e.id !== employee.id
        );
    }
    
    let allEmps = [];
    if (role === 'hr') {
        allEmps = employees.filter(e => e.id !== employee.id);
    }


    return { currentEmployee: employee, departmentEmployees: depEmployees, allEmployees: allEmps, userRole: role };
  }, [user]);

  if (isUserLoading) {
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
            {(canStartReview && !isOwn) && <TableHead>Actions</TableHead>}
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
                <TableCell>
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
  )

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Performance</h2>
      </div>

      {currentEmployee &&
        <Card>
            <CardHeader>
            <CardTitle>My Performance Review</CardTitle>
            <CardDescription>
                Your personal performance history.
            </CardDescription>
            </CardHeader>
            <CardContent>
                {renderEmployeeTable([currentEmployee], true)}
            </CardContent>
        </Card>
      }

      {userRole === 'manager' && departmentEmployees.length > 0 && (
         <Card>
            <CardHeader>
            <CardTitle>Your Department's Performance</CardTitle>
            <CardDescription>
                Manage and track employee performance reviews for your department.
            </CardDescription>
            </CardHeader>
            <CardContent>
                {renderEmployeeTable(departmentEmployees)}
            </CardContent>
        </Card>
      )}

      {userRole === 'hr' && (
        <>
            <Card>
            <CardHeader>
                <CardTitle>Performance Distribution</CardTitle>
                <CardDescription>
                Company-wide performance review ratings for the last cycle.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
                <BarChart accessibilityLayer data={chartData}>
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

            <Card>
                <CardHeader>
                <CardTitle>Company-Wide Performance</CardTitle>
                <CardDescription>
                    Manage and track performance reviews for all employees.
                </CardDescription>
                </CardHeader>
                <CardContent>
                    {renderEmployeeTable(allEmployees)}
                </CardContent>
            </Card>
        </>
      )}
    </div>
  );
}
