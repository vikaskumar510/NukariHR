'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Mail, Phone, MessageSquare } from 'lucide-react';
import { employees } from '@/lib/data';

const importantContacts = employees.filter(e => 
    ['Sales Director', 'HR Generalist', 'Product Manager'].includes(e.title)
);

export default function ContactsPage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Important Contacts</h2>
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
                  <AvatarImage src={contact.avatarUrl} alt={contact.name} data-ai-hint="person face" />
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
                 <Button className="w-full">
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
