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
import { Button } from '@/components/ui/button';
import { useUser, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { useMemo, useState } from 'react';
import { Download, ChevronsUpDown, User, Check } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { cn } from '@/lib/utils';
import { collection } from 'firebase/firestore';

type UserRole = 'employee' | 'hr';

export default function PayslipsPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');
  const [isComboboxOpen, setIsComboboxOpen] = useState(false);

  const employeesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'employees');
  }, [firestore]);
  const { data: employees, isLoading: isLoadingEmployees } = useCollection(employeesQuery);

  const { userRole, currentEmployee } = useMemo(() => {
    if (!user || !employees) return { userRole: 'employee' as UserRole, currentEmployee: null };

    const currentUserEmail = user.email || '';
    const employee = employees.find((e: any) => e.email === currentUserEmail);

    if (employee?.department === 'HR') {
      return { userRole: 'hr' as UserRole, currentEmployee: employee };
    }

    return { userRole: 'employee' as UserRole, currentEmployee: employee };
  }, [user, employees]);

  const targetEmployeeId = useMemo(() => {
      return userRole === 'hr' ? selectedEmployeeId : currentEmployee?.id;
  }, [userRole, selectedEmployeeId, currentEmployee]);

  const payslipsQuery = useMemoFirebase(() => {
    if (!firestore || !targetEmployeeId) return null;
    return collection(firestore, 'employees', targetEmployeeId, 'payslips');
  }, [firestore, targetEmployeeId]);
  const { data: userPayslips, isLoading: isLoadingPayslips } = useCollection(payslipsQuery);

  const selectedEmployee = useMemo(() => {
    if (userRole === 'hr') {
      return employees?.find((e: any) => e.id === selectedEmployeeId);
    }
    return currentEmployee;
  }, [userRole, selectedEmployeeId, currentEmployee, employees]);


  if (isUserLoading || isLoadingEmployees || isLoadingPayslips) {
    return <div className="p-8">Loading...</div>;
  }
  
  if (!user) {
    return <div className="p-8">Please log in to view payslips.</div>
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Payslips</h2>
      </div>

      {userRole === 'hr' && (
        <Card>
          <CardHeader>
            <CardTitle>Select Employee</CardTitle>
            <CardDescription>Choose an employee to view their payslips.</CardDescription>
          </CardHeader>
          <CardContent>
             <Popover open={isComboboxOpen} onOpenChange={setIsComboboxOpen}>
                <PopoverTrigger asChild>
                    <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={isComboboxOpen}
                    className="w-full md:w-[300px] justify-between"
                    >
                    {selectedEmployeeId
                        ? employees?.find((e: any) => e.id === selectedEmployeeId)?.name
                        : "Select employee..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[300px] p-0">
                    <Command>
                        <CommandInput placeholder="Search employee..." />
                        <CommandList>
                            <CommandEmpty>No employee found.</CommandEmpty>
                            <CommandGroup>
                                {employees?.map((employee: any) => (
                                <CommandItem
                                    key={employee.id}
                                    value={employee.name}
                                    onSelect={() => {
                                        setSelectedEmployeeId(employee.id)
                                        setIsComboboxOpen(false)
                                    }}
                                >
                                    <Check
                                    className={cn(
                                        "mr-2 h-4 w-4",
                                        selectedEmployeeId === employee.id ? "opacity-100" : "opacity-0"
                                    )}
                                    />
                                    {employee.name}
                                </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>
            {selectedEmployee ? `${selectedEmployee.name}'s Payslips` : 'My Payslips'}
          </CardTitle>
          <CardDescription>
            A record of all your monthly salary statements.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Pay Period</TableHead>
                <TableHead>Gross Salary</TableHead>
                <TableHead>Deductions</TableHead>
                <TableHead>Net Salary</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {userPayslips && userPayslips.length > 0 ? (
                userPayslips.map((slip: any) => (
                  <TableRow key={slip.id}>
                    <TableCell className="font-medium">
                      {slip.month}, {slip.year}
                    </TableCell>
                    <TableCell>{formatCurrency(slip.grossSalary)}</TableCell>
                    <TableCell>{formatCurrency(slip.deductions)}</TableCell>
                    <TableCell className="font-semibold">{formatCurrency(slip.netSalary)}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" asChild>
                        <a href={slip.fileUrl} download>
                          <Download className="mr-2 h-4 w-4" />
                          Download
                        </a>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    {userRole === 'hr' && !selectedEmployeeId ? 'Select an employee to see their payslips.' : 'No payslips found.'}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
