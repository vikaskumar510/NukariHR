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
import { employees, documents as initialDocuments, Document } from '@/lib/data';
import { useMemo, useState, useRef } from 'react';
import { Download, FileText, Upload, ChevronsUpDown, Check } from 'lucide-react';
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


const categories = [
    { value: '10th Marksheet', label: '10th Marksheet' },
    { value: '12th Marksheet', label: '12th Marksheet' },
    { value: 'Graduation Certificate', label: 'Graduation Certificate' },
    { value: 'Resume', label: 'Resume' },
    { value: 'ID Proof', label: 'ID Proof' },
]

export default function DocumentsPage() {
  const { user, isUserLoading } = useUser();
  const [documents, setDocuments] = useState<Document[]>(initialDocuments);
  const [newFile, setNewFile] = useState<File | null>(null);
  const [newCategory, setNewCategory] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isComboboxOpen, setIsComboboxOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const userDocuments = useMemo(() => {
    if (!user) return [];
    
    const currentUserEmail = user.email || 'olivia.m@nukari.com';
    const currentEmployee = employees.find(e => e.email === currentUserEmail);
    
    if (!currentEmployee) return [];
    
    return documents.filter(doc => doc.employeeId === currentEmployee.id);
  }, [user, documents]);
  
  const handleFileUpload = () => {
    if (!newFile || !newCategory) {
      alert("Please select a file and a category.");
      return;
    }

    const currentUserEmail = user?.email || 'olivia.m@nukari.com';
    const currentEmployee = employees.find(e => e.email === currentUserEmail);

    if (!currentEmployee) {
        alert("Could not find current employee.");
        return;
    }

    const newDocument: Document = {
      id: `doc${documents.length + 1}`,
      employeeId: currentEmployee.id,
      name: newFile.name,
      category: newCategory as Document['category'],
      uploadDate: new Date().toISOString().split('T')[0],
    };

    setDocuments(prevDocs => [...prevDocs, newDocument]);
    
    // Reset form and close dialog
    setNewFile(null);
    setNewCategory('');
    if(fileInputRef.current) fileInputRef.current.value = '';
    setIsDialogOpen(false);
  }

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
                Select a file from your device and choose or enter a category.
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
                <Popover open={isComboboxOpen} onOpenChange={setIsComboboxOpen}>
                    <PopoverTrigger asChild>
                        <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={isComboboxOpen}
                        className="col-span-3 justify-between"
                        >
                        {newCategory
                            ? categories.find((c) => c.value === newCategory)?.label || newCategory
                            : "Select or type category..."}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[300px] p-0">
                        <Command>
                            <CommandInput 
                                placeholder="Search or type category..."
                                onValueChange={(value) => setNewCategory(value)}
                                value={newCategory}
                            />
                            <CommandList>
                                <CommandEmpty>No category found.</CommandEmpty>
                                <CommandGroup>
                                    {categories.map((category) => (
                                    <CommandItem
                                        key={category.value}
                                        value={category.value}
                                        onSelect={(currentValue) => {
                                            setNewCategory(currentValue === newCategory ? '' : currentValue)
                                            setIsComboboxOpen(false)
                                        }}
                                    >
                                        <Check
                                        className={cn(
                                            "mr-2 h-4 w-4",
                                            newCategory === category.value ? "opacity-100" : "opacity-0"
                                        )}
                                        />
                                        {category.label}
                                    </CommandItem>
                                    ))}
                                </CommandGroup>
                            </CommandList>
                        </Command>
                    </PopoverContent>
                </Popover>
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
