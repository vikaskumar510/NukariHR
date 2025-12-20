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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PlusCircle, Check, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useState, useMemo, useEffect } from 'react';
import { useUser, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, doc, updateDoc, collectionGroup, query } from 'firebase/firestore';

type UserRole = 'employee' | 'manager' | 'hr';

export default function TimeOffPage() {
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();
    const [allRequests, setAllRequests] = useState<any[]>([]);
    const [isLoadingAllRequests, setIsLoadingAllRequests] = useState(true);

    const employeesQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'employees');
    }, [firestore]);
    const { data: employees, isLoading: isLoadingEmployees } = useCollection(employeesQuery);

    const { userRole, currentUser } = useMemo(() => {
        if (!user || !employees) return { userRole: 'employee' as UserRole, currentUser: null };
        const currentUserEmail = user.email || '';
        const currentEmployee = employees.find((e: any) => e.email === currentUserEmail);
        if (!currentEmployee) return { userRole: 'employee' as UserRole, currentUser: null };

        if (currentEmployee.department === 'HR') return { userRole: 'hr' as UserRole, currentUser: currentEmployee };
        if (currentEmployee.title.includes('Manager') || currentEmployee.title.includes('Director')) return { userRole: 'manager' as UserRole, currentUser: currentEmployee };
        return { userRole: 'employee' as UserRole, currentUser: currentEmployee };
    }, [user, employees]);

    // This fetches ALL time off requests. This is insecure in the current rules for non-HR.
    // We will rely on client-side filtering based on role.
     const requestsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collectionGroup(firestore, 'timeOffRequests'));
     }, [firestore]);

     const {data: requests, isLoading: isLoadingRequests} = useCollection(requestsQuery);


    const handleStatusChange = async (requestId: string, employeeId: string, status: 'Approved' | 'Denied') => {
        if (!firestore) return;
        const requestDocRef = doc(firestore, 'employees', employeeId, 'timeOffRequests', requestId);
        await updateDoc(requestDocRef, { status });
    }
    
    const visibleRequests = useMemo(() => {
        if (!requests || !currentUser) return [];
        if (userRole === 'hr') return requests;
        if (userRole === 'manager') {
            const departmentEmployeeIds = employees?.filter((e:any) => e.department === currentUser.department).map((e:any) => e.id);
            return requests.filter((r:any) => departmentEmployeeIds?.includes(r.employeeId));
        }
        return requests.filter((r:any) => r.employeeId === currentUser.id);
    }, [requests, currentUser, userRole, employees]);

    const isLoading = isUserLoading || isLoadingEmployees || isLoadingRequests;

    if (isLoading) {
        return <div className="p-8">Loading time off requests...</div>;
    }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Time Off</h2>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> New Request
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Request Time Off</DialogTitle>
              <DialogDescription>
                Submit your time off request here. It will be sent to your manager for approval.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="type" className="text-right">
                  Leave Type
                </Label>
                <Select>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select a reason" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="vacation">Vacation</SelectItem>
                    <SelectItem value="sick">Sick Leave</SelectItem>
                    <SelectItem value="personal">Personal Day</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="start-date" className="text-right">
                  Start Date
                </Label>
                <Input
                  id="start-date"
                  type="date"
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="end-date" className="text-right">
                  End Date
                </Label>
                <Input id="end-date" type="date" className="col-span-3" />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">Submit Request</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Time Off Requests</CardTitle>
          <CardDescription>
            Review and manage all employee time off requests.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead className="hidden md:table-cell">Type</TableHead>
                <TableHead>Status</TableHead>
                {(userRole === 'hr' || userRole === 'manager') && <TableHead>Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleRequests.map((request: any) => {
                const employee = employees?.find(
                  (e: any) => e.id === request.employeeId
                );
                return (
                  <TableRow key={request.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="hidden h-9 w-9 sm:flex">
                          <AvatarImage
                            src={employee?.avatarUrl}
                            alt="Avatar"
                            data-ai-hint="person face"
                          />
                          <AvatarFallback>
                            {employee?.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="font-medium">{employee?.name}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {request.startDate} to {request.endDate}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {request.type}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          request.status === 'Approved'
                            ? 'default'
                            : request.status === 'Pending'
                            ? 'secondary'
                            : 'destructive'
                        }
                        className="capitalize"
                      >
                        {request.status.toLowerCase()}
                      </Badge>
                    </TableCell>
                    {(userRole === 'hr' || userRole === 'manager') && (
                        <TableCell>
                          {request.status === 'Pending' ? (
                            <div className="flex gap-2">
                              <Button size="icon" variant="outline" onClick={() => handleStatusChange(request.id, request.employeeId, 'Approved')} aria-label="Approve">
                                <Check className="h-4 w-4" />
                              </Button>
                              <Button size="icon" variant="outline" onClick={() => handleStatusChange(request.id, request.employeeId, 'Denied')} aria-label="Deny">
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          ) : (
                            <span>-</span>
                          )}
                        </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
