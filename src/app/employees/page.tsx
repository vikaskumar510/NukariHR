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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MoreHorizontal } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useUser, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { useMemo } from 'react';
import { collection, query, where } from 'firebase/firestore';

const departments = ['All', 'Engineering', 'Sales', 'Marketing', 'HR', 'Design', 'Finance'];
type UserRole = 'employee' | 'manager' | 'hr';

export default function EmployeesPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const employeesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'employees');
  }, [firestore]);
  const { data: employees, isLoading: isLoadingEmployees } = useCollection(employeesQuery);

  const { visibleEmployees, currentUser, userRole } = useMemo(() => {
    if (!user || !employees) {
      return { visibleEmployees: [], currentUser: null, userRole: 'employee' as UserRole };
    }
    const currentUserEmail = user.email || '';
    const currentEmployee = employees.find((e:any) => e.email === currentUserEmail);

    if (!currentEmployee) {
      return { visibleEmployees: [], currentUser: null, userRole: 'employee' as UserRole };
    }
    
    let role: UserRole = 'employee';
    if (currentEmployee.department === 'HR') role = 'hr';
    else if (currentEmployee.title.includes('Manager') || currentEmployee.title.includes('Director')) role = 'manager';

    const companyEmployees = employees.filter((e:any) => e.companyId === currentEmployee.companyId);

    return { visibleEmployees: companyEmployees, currentUser: currentEmployee, userRole: role };
  }, [user, employees]);
  
  if (isUserLoading || isLoadingEmployees) {
    return <div className="p-8">Loading employees...</div>;
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Employees</h2>
      </div>
      <Tabs defaultValue="All">
        <div className="flex items-center">
          <TabsList>
            {departments.map((dep) => (
              <TabsTrigger key={dep} value={dep}>
                {dep}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {departments.map((dep) => (
          <TabsContent key={dep} value={dep}>
            <Card>
              <CardHeader>
                <CardTitle>
                  {dep} Employees
                </CardTitle>
                <CardDescription>
                  A list of all employees in the {dep.toLowerCase()} department.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="hidden w-[100px] sm:table-cell">
                        <span className="sr-only">Avatar</span>
                      </TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>Company</TableHead>
                      <TableHead className="hidden md:table-cell">
                        Department
                      </TableHead>
                      <TableHead className="hidden md:table-cell">
                        Status
                      </TableHead>
                      {(userRole === 'hr' || userRole === 'manager') && 
                        <TableHead>
                          <span className="sr-only">Actions</span>
                        </TableHead>
                      }
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibleEmployees
                      .filter((e: any) => dep === 'All' || e.department === dep)
                      .map((employee: any) => (
                        <TableRow key={employee.id}>
                          <TableCell className="hidden sm:table-cell">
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
                          </TableCell>
                          <TableCell className="font-medium">
                            {employee.name}
                          </TableCell>
                          <TableCell>{employee.title}</TableCell>
                          <TableCell>{employee.companyName}</TableCell>
                          <TableCell className="hidden md:table-cell">
                            {employee.department}
                          </TableCell>
                          <TableCell className="hidden md:table-cell">
                             <Badge variant={employee.status === 'Active' ? 'secondary' : 'outline'}>
                                {employee.status}
                             </Badge>
                          </TableCell>
                          {(userRole === 'hr' || (userRole === 'manager' && employee.id !== currentUser?.id)) && 
                              <TableCell>
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button
                                      aria-haspopup="true"
                                      size="icon"
                                      variant="ghost"
                                    >
                                      <MoreHorizontal className="h-4 w-4" />
                                      <span className="sr-only">Toggle menu</span>
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                    <DropdownMenuItem>View Profile</DropdownMenuItem>
                                    <DropdownMenuItem>Edit</DropdownMenuItem>
                                    {userRole === 'hr' && <DropdownMenuItem className="text-destructive">
                                      Delete
                                    </DropdownMenuItem>}
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </TableCell>
                          }
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
