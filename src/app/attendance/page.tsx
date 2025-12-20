'use client';

import { useState, useMemo, useEffect } from 'react';
import { useUser, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { format, getDay, isSameDay, isValid } from 'date-fns';
import { collection, doc } from 'firebase/firestore';

type UserRole = 'employee' | 'manager' | 'hr';
type AttendanceStatus = 'Present' | 'Absent' | 'Half-day' | 'On Leave';

export default function AttendancePage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [date, setDate] = useState<Date | undefined>(new Date(2024, 6, 1));

  const employeesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'employees');
  }, [firestore]);
  const { data: employees, isLoading: isLoadingEmployees } = useCollection(employeesQuery);

  const { userRole, currentEmployee, visibleEmployees } = useMemo(() => {
    if (!user || !employees) return { userRole: 'employee' as UserRole, currentEmployee: null, visibleEmployees: [] };

    const currentUserEmail = user.email || '';
    const employee = employees.find((e: any) => e.email === currentUserEmail);

    let role: UserRole = 'employee';
    if (employee?.department === 'HR') role = 'hr';
    else if (employee?.title.includes('Manager') || employee?.title.includes('Director')) role = 'manager';

    let filteredEmployees: any[] = [];
    if (role === 'hr' && employees) {
      filteredEmployees = employees.filter(e => e.companyId === employee.companyId);
    } else if (role === 'manager' && employee && employees) {
      filteredEmployees = employees.filter((e: any) => e.department === employee.department && e.companyId === employee.companyId);
    } else if (employee) {
      filteredEmployees = [employee];
    }

    return { userRole: role, currentEmployee: employee, visibleEmployees: filteredEmployees };
  }, [user, employees]);

  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');

  useEffect(() => {
    if (userRole === 'employee' && currentEmployee) {
      setSelectedEmployeeId(currentEmployee.id);
    } else if ((userRole === 'manager' || userRole === 'hr') && visibleEmployees.length > 0 && !selectedEmployeeId) {
      setSelectedEmployeeId(visibleEmployees[0].id);
    }
  }, [userRole, currentEmployee, visibleEmployees, selectedEmployeeId]);

  const attendanceQuery = useMemoFirebase(() => {
    if (!firestore || !selectedEmployeeId) return null;
    return collection(firestore, 'employees', selectedEmployeeId, 'attendance');
  }, [firestore, selectedEmployeeId]);

  const { data: currentAttendance, isLoading: isLoadingAttendance } = useCollection(attendanceQuery);


  const getStatusForDay = (day: Date) => {
    const record = currentAttendance?.find((a: any) => isSameDay(new Date(a.date), day));
    return record?.status;
  };

  const statusColors: Record<AttendanceStatus, string> = {
    Present: 'bg-green-500',
    Absent: 'bg-red-500',
    'Half-day': 'bg-yellow-500',
    'On Leave': 'bg-blue-500',
  };
  
  const DayWithStatus = ({ date }: { date: Date }) => {
    if (!isValid(date)) {
      return null;
    }
    
    const status = getStatusForDay(date);
    const dayOfWeek = getDay(date);

    if (dayOfWeek === 0 || dayOfWeek === 6) { // Weekend
      return <div className="text-muted-foreground">{format(date, 'd')}</div>;
    }

    return (
      <div className="relative flex items-center justify-center h-full">
        <span>{format(date, 'd')}</span>
        {status && (
          <div className={`absolute bottom-1 w-2 h-2 rounded-full ${statusColors[status]}`}></div>
        )}
      </div>
    );
  };

  const attendanceSummary = useMemo(() => {
    if (!currentAttendance) return {};
    return currentAttendance.reduce((acc, record: any) => {
      acc[record.status] = (acc[record.status] || 0) + 1;
      return acc;
    }, {} as Record<AttendanceStatus, number>);
  }, [currentAttendance]);

  if (isLoadingEmployees) {
      return <div className="p-8">Loading...</div>
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Attendance</h2>
      </div>

      {(userRole === 'hr' || userRole === 'manager') && (
        <Card>
          <CardHeader>
            <CardTitle>Select Employee</CardTitle>
            <CardDescription>
              Choose an employee to view their attendance record.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Select onValueChange={setSelectedEmployeeId} value={selectedEmployeeId}>
              <SelectTrigger className="w-full md:w-[300px]">
                <SelectValue placeholder="Select an employee..." />
              </SelectTrigger>
              <SelectContent>
                {visibleEmployees.map((e: any) => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>July 2024 Attendance</CardTitle>
            <div className="flex justify-end gap-4 mt-2">
              {Object.entries(statusColors).map(([status, color]) => (
                <div key={status} className="flex items-center gap-2 text-sm">
                  <div className={`w-3 h-3 rounded-full ${color}`}></div>
                  <span>{status}</span>
                </div>
              ))}
            </div>
          </CardHeader>
          <CardContent className="flex justify-center">
             {isLoadingAttendance ? <p>Loading attendance...</p> : 
                <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                month={new Date(2024, 6, 1)}
                className="p-0"
                components={{
                    Day: (props) => <DayWithStatus date={props.date} />,
                }}
                classNames={{
                    day_selected: "bg-transparent text-primary-foreground",
                    day: "h-12 w-12",
                }}
                />
             }
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Monthly Summary</CardTitle>
            <CardDescription>Overview of attendance for the selected month.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             {Object.entries(attendanceSummary).map(([status, count]) => (
                <div key={status} className="flex items-center justify-between">
                    <div className='flex items-center gap-2'>
                        <div className={`w-3 h-3 rounded-full ${statusColors[status as AttendanceStatus]}`}></div>
                        <span className="text-sm font-medium">{status}</span>
                    </div>
                    <Badge variant="secondary">{count} days</Badge>
                </div>
             ))}
              {Object.keys(attendanceSummary).length === 0 && !isLoadingAttendance && (
                <p className="text-sm text-muted-foreground text-center py-8">No attendance data for this month.</p>
              )}
               {isLoadingAttendance && <p className="text-sm text-muted-foreground text-center py-8">Loading summary...</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
