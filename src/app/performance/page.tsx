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

  const { visibleEmployees, userRole } = useMemo(() => {
    if (!user || !employees.length) {
      return { visibleEmployees: [], userRole: 'employee' as UserRole };
    }

    // In a real app, you'd fetch the user's full profile from Firestore
    // For this demo, we'll find them in the mock data by email.
    // A placeholder email is used if the firebase user has none.
    const currentUserEmail = user.email || 'olivia.m@nukari.com';
    const currentEmployee = employees.find(e => e.email === currentUserEmail);

    if (!currentEmployee) {
        return { visibleEmployees: [], userRole: 'employee' as UserRole };
    }

    let role: UserRole = 'employee';
    if (currentEmployee.department === 'HR') {
      role = 'hr';
    } else if (currentEmployee.title.includes('Manager') || currentEmployee.title.includes('Director')) {
      role = 'manager';
    }

    let filteredEmployees = [];
    switch (role) {
      case 'hr':
        filteredEmployees = employees;
        break;
      case 'manager':
        filteredEmployees = employees.filter(
          (e) => e.department === currentEmployee.department
        );
        break;
      case 'employee':
      default:
        filteredEmployees = [currentEmployee];
        break;
    }
    return { visibleEmployees: filteredEmployees, userRole: role };
  }, [user]);

  if (isUserLoading) {
    return <div className="p-8">Loading performance data...</div>;
  }
  
  const canStartReview = userRole === 'hr' || userRole === 'manager';

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Performance</h2>
      </div>

      {(userRole === 'hr') && (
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
      )}

      <Card>
        <CardHeader>
          <CardTitle>
            {userRole === 'employee' ? 'My Performance Review' : 'Upcoming Reviews'}
          </CardTitle>
          <CardDescription>
            {userRole === 'employee' 
              ? 'Your performance history.' 
              : `Manage and track employee performance reviews for your ${userRole === 'manager' ? 'department' : 'company'}.`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Last Review</TableHead>
                <TableHead>Next Review</TableHead>
                <TableHead className="text-right">Score</TableHead>
                {canStartReview && <TableHead>Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleEmployees.map((employee) => (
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
                  {canStartReview && (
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
        </CardContent>
      </Card>
    </div>
  );
}
