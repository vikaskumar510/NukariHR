'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Mail, Phone, MessageSquare, Edit } from 'lucide-react';
import { employees } from '@/lib/data';
import { useUser } from '@/firebase';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

export default function ContactsPage() {
  const { user } = useUser();
  const router = useRouter();

  // These would typically be managed in a database
  const [importantContactIds, setImportantContactIds] = useState([
    '2',
    '3',
    '6',
  ]);

  const importantContacts = useMemo(() => {
    return employees.filter((e) => importantContactIds.includes(e.id));
  }, [importantContactIds]);

  const isHrUser = useMemo(() => {
    if (!user) return false;
    const currentUserEmail = user.email;
    const currentEmployee = employees.find(
      (e) => e.email === currentUserEmail
    );
    return currentEmployee?.department === 'HR';
  }, [user]);

  const handleToggleImportant = (employeeId: string) => {
    setImportantContactIds((prev) =>
      prev.includes(employeeId)
        ? prev.filter((id) => id !== employeeId)
        : [...prev, employeeId]
    );
  };
  
  const handleSendMessage = () => {
    router.push('/chat');
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Important Contacts</h2>
        {isHrUser && (
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Edit className="mr-2 h-4 w-4" /> Manage Contacts
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Manage Important Contacts</DialogTitle>
                <DialogDescription>
                  Select the employees to display on the important contacts
                  list.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4 max-h-96 overflow-y-auto">
                {employees.map((employee) => (
                  <div key={employee.id} className="flex items-center space-x-3 rounded-md border p-3">
                    <Checkbox
                      id={`contact-${employee.id}`}
                      checked={importantContactIds.includes(employee.id)}
                      onCheckedChange={() => handleToggleImportant(employee.id)}
                    />
                    <Label
                      htmlFor={`contact-${employee.id}`}
                      className="flex-1"
                    >
                      <div className="font-medium">{employee.name}</div>
                      <div className="text-xs text-muted-foreground">{employee.title}</div>
                    </Label>
                  </div>
                ))}
              </div>
              <DialogFooter>
                 <Button>Save Changes</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Key Personnel</CardTitle>
          <CardDescription>
            Quickly find contact information for managers, HR, and IT support.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {importantContacts.map((contact) => (
            <Card key={contact.id} className="flex flex-col">
              <CardHeader className="flex items-center gap-4">
                <Avatar className="h-20 w-20 border-2 border-primary">
                  <AvatarImage
                    src={contact.avatarUrl}
                    alt={contact.name}
                    data-ai-hint="person face"
                  />
                  <AvatarFallback>{contact.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="text-center">
                  <CardTitle className="text-xl">{contact.name}</CardTitle>
                  <CardDescription>{contact.title}</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="flex-grow space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  <span>{contact.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  <span>{contact.phone}</span>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full" onClick={handleSendMessage}>
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Send Message
                </Button>
              </CardFooter>
            </Card>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
