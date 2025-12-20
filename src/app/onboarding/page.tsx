'use client';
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { useState, useMemo, useEffect } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { useUser, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, doc, updateDoc } from 'firebase/firestore';

const taskCategories = {
    'HR & Paperwork': ['Complete HR paperwork (W-4, I-9)', 'Review company handbook'],
    'Accounts & Setup': ['Set up company email and accounts', 'Complete security training'],
    'Team & Culture': ['Introduction to team members'],
    'Role Specific': ['Complete sales training module']
}

export default function OnboardingPage() {
  const firestore = useFirestore();
  const { user } = useUser();
  
  const employeesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'employees');
  }, [firestore]);
  const { data: employees, isLoading: isLoadingEmployees } = useCollection(employeesQuery);

  const { newHires, currentUser } = useMemo(() => {
      if (!employees || !user) return { newHires: [], currentUser: null };
      const emp = employees.find((e: any) => e.email === user.email);
      const companyNewHires = employees.filter((e: any) => e.companyId === emp?.companyId && e.onboardingStatus !== 'Completed');
      return { newHires: companyNewHires, currentUser: emp };
  }, [employees, user]);

  const [selectedHireId, setSelectedHireId] = useState('');

  useEffect(() => {
    if (newHires.length > 0 && !selectedHireId) {
      setSelectedHireId(newHires[0].id);
    }
  }, [newHires, selectedHireId]);

  const tasksQuery = useMemoFirebase(() => {
    if (!firestore || !selectedHireId) return null;
    return collection(firestore, 'employees', selectedHireId, 'onboardingTasks');
  }, [firestore, selectedHireId]);
  const { data: tasks, isLoading: isLoadingTasks } = useCollection(tasksQuery);

  const selectedHire = useMemo(
    () => employees?.find((e: any) => e.id === selectedHireId),
    [selectedHireId, employees]
  );

  const progress = useMemo(() => {
    if (!tasks || tasks.length === 0) return 0;
    const completedTasks = tasks.filter((t: any) => t.completed).length;
    return (completedTasks / tasks.length) * 100;
  }, [tasks]);

  const handleTaskToggle = async (taskId: string, currentStatus: boolean) => {
    if (!firestore || !selectedHireId) return;
    const taskDocRef = doc(firestore, 'employees', selectedHireId, 'onboardingTasks', taskId);
    await updateDoc(taskDocRef, { completed: !currentStatus });
  };

  const getTasksForCategory = (category: string) => {
      if (!tasks) return [];
      return tasks.filter((task: any) => taskCategories[category as keyof typeof taskCategories]?.includes(task.title))
  }

  if (isLoadingEmployees) {
    return <div className="p-8">Loading...</div>;
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Onboarding</h2>
      </div>

      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>New Hire Onboarding Tracker</CardTitle>
          <CardDescription>
            Select a new hire to view and manage their onboarding progress.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Select onValueChange={setSelectedHireId} value={selectedHireId}>
            <SelectTrigger className="w-full md:w-1/2">
              <SelectValue placeholder="Select a new hire..." />
            </SelectTrigger>
            <SelectContent>
              {newHires.map((hire: any) => (
                <SelectItem key={hire.id} value={hire.id}>
                  {hire.name} - {hire.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {selectedHire && (
            <Card className="bg-secondary/50">
              <CardHeader className="flex flex-row items-center gap-4">
                <Avatar className="h-16 w-16 border">
                  <AvatarImage
                    src={selectedHire.avatarUrl}
                    alt={selectedHire.name}
                    data-ai-hint="person face"
                  />
                  <AvatarFallback>
                    {selectedHire.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <CardTitle>{selectedHire.name}</CardTitle>
                  <CardDescription>{selectedHire.title}</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                    <div className="flex justify-between text-sm text-muted-foreground">
                        <span>Progress</span>
                        <span>{isLoadingTasks ? 'Loading...' : `${Math.round(progress)}%`}</span>
                    </div>
                  <Progress value={progress} />
                </div>
              </CardContent>
            </Card>
          )}

          {selectedHire && (
            <Accordion type="multiple" defaultValue={Object.keys(taskCategories)} className="w-full">
              {Object.keys(taskCategories).map(category => {
                  const categoryTasks = getTasksForCategory(category);
                  if (isLoadingTasks) return null;
                  if (categoryTasks.length === 0) return null;

                  return (
                    <AccordionItem value={category} key={category}>
                        <AccordionTrigger className="text-lg font-medium">{category}</AccordionTrigger>
                        <AccordionContent>
                            <div className="space-y-4 pl-2">
                            {categoryTasks.map((task: any) => (
                                <div key={task.id} className="flex items-center space-x-3">
                                <Checkbox
                                    id={`task-${task.id}`}
                                    checked={task.completed}
                                    onCheckedChange={() => handleTaskToggle(task.id, task.completed)}
                                />
                                <Label
                                    htmlFor={`task-${task.id}`}
                                    className={`flex-1 ${
                                    task.completed ? 'text-muted-foreground line-through' : ''
                                    }`}
                                >
                                    {task.title}
                                </Label>
                                </div>
                            ))}
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                  )
                })}
            </Accordion>
          )}
           {!selectedHire && newHires.length === 0 && !isLoadingEmployees && (
                <div className="text-center py-10">
                    <p className="text-muted-foreground">No new hires are currently being onboarded.</p>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
