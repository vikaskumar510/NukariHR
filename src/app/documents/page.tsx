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
import { useUser } from '@/firebase';
import { employees, documents } from '@/lib/data';
import { useMemo } from 'react';
import { Download, FileText, Upload } from 'lucide-react';

export default function DocumentsPage() {
  const { user, isUserLoading } = useUser();

  const userDocuments = useMemo(() => {
    if (!user) return [];
    
    // In a real app, you'd fetch the employee profile from Firestore
    // For this demo, we'll find them in the mock data by email.
    // A placeholder email is used if the firebase user has none.
    const currentUserEmail = user.email || 'olivia.m@nukari.com';
    const currentEmployee = employees.find(e => e.email === currentUserEmail);
    
    if (!currentEmployee) return [];
    
    return documents.filter(doc => doc.employeeId === currentEmployee.id);
  }, [user]);

  if (isUserLoading) {
    return <div className="p-8">Loading documents...</div>;
  }
  
  if (!user) {
    return <div className="p-8">Please log in to view your documents.</div>
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">My Documents</h2>
        <Button>
          <Upload className="mr-2 h-4 w-4" /> Upload Document
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Document Center</CardTitle>
          <CardDescription>
            Access and manage your personal and company documents.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Document Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Upload Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {userDocuments.length > 0 ? (
                userDocuments.map((doc) => (
                  <TableRow key={doc.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        {doc.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{doc.category}</Badge>
                    </TableCell>
                    <TableCell>{doc.uploadDate}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm">
                        <Download className="mr-2 h-4 w-4" />
                        Download
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    No documents found.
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
