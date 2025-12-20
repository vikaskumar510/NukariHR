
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
import { employees, timeOffRequests } from '@/lib/data';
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
import { useState, useMemo } from 'react';
import { useUser } from '@/firebase';

type UserRole = 'employee' | 'manager' | 'hr';

export default function TimeOffPage() {
    const [requests, setRequests] = useState(timeOffRequests);
    const { user } = useUser();

    const userRole: UserRole = useMemo(() => {
        if (!user) return 'employee';
        const currentUserEmail = user.email || '';
        const currentEmployee = employees.find(e => e.email === currentUserEmail);
        if (currentEmployee?.department === 'HR') return 'hr';
        if (currentEmployee?.title.includes('Manager') || currentEmployee?.title.includes('Director')) return 'manager';
        return 'employee';
    }, [user]);

    const handleStatusChange = (requestId: string, status: 'Approved' | 'Denied') => {
        setRequests(prev => prev.map(req => req.id === requestId ? {...req, status} : req));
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
              {requests.map((request) => {
                const employee = employees.find(
                  (e) => e.id === request.employeeId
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
                              <Button size="icon" variant="outline" onClick={() => handleStatusChange(request.id, 'Approved')} aria-label="Approve">
                                <Check className="h-4 w-4" />
                              </Button>
                              <Button size="icon" variant="outline" onClick={() => handleStatusChange(request.id, 'Denied')} aria-label="Deny">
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
