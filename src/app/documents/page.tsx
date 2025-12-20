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
import { useUser, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { useMemo, useState, useRef } from 'react';
import { Download, FileText, Upload } from 'lucide-react';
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
import { collection, addDoc } from 'firebase/firestore';

export default function DocumentsPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const [newFile, setNewFile] = useState<File | null>(null);
  const [newCategory, setNewCategory] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentUserQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'employees');
  }, [firestore, user]);
  const { data: employees, isLoading: isLoadingEmployees } = useCollection(currentUserQuery);

  const currentEmployee = useMemo(() => {
    if (!user || !employees) return null;
    return employees.find((e: any) => e.email === user.email);
  }, [user, employees]);

  const documentsQuery = useMemoFirebase(() => {
    if (!firestore || !currentEmployee) return null;
    return collection(firestore, 'employees', currentEmployee.id, 'documents');
  }, [firestore, currentEmployee]);
  const { data: documents, isLoading: isLoadingDocuments } = useCollection(documentsQuery);

  const handleFileUpload = async () => {
    if (!newFile || !newCategory || !firestore || !currentEmployee) {
      alert("Please select a file and enter a category.");
      return;
    }

    const newDocument = {
      employeeId: currentEmployee.id,
      name: newFile.name,
      category: newCategory,
      uploadDate: new Date().toISOString().split('T')[0],
      // In a real app, you would upload the file to Firebase Storage and store the URL here
    };

    const documentsCollectionRef = collection(firestore, 'employees', currentEmployee.id, 'documents');
    await addDoc(documentsCollectionRef, newDocument);
    
    // Reset form and close dialog
    setNewFile(null);
    setNewCategory('');
    if(fileInputRef.current) fileInputRef.current.value = '';
    setIsDialogOpen(false);
  }

  if (isUserLoading || isLoadingEmployees || isLoadingDocuments) {
    return <div className="p-8">Loading documents...</div>;
  }
  
  if (!user) {
    return <div className="p-8">Please log in to view your documents.</div>
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">My Documents</h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Upload className="mr-2 h-4 w-4" /> Upload Document
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Upload Document</DialogTitle>
              <DialogDescription>
                Select a file from your device and enter a category for it.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="file" className="text-right">
                  File
                </Label>
                <Input
                  id="file"
                  type="file"
                  className="col-span-3"
                  ref={fileInputRef}
                  onChange={(e) => setNewFile(e.target.files?.[0] || null)}
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="category" className="text-right">
                  Category
                </Label>
                <Input
                  id="category"
                  className="col-span-3"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="e.g., 10th Marksheet, Resume"
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleFileUpload}>Upload</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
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
              {documents && documents.length > 0 ? (
                documents.map((doc: any) => (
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
