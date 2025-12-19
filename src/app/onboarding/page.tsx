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
import { employees, onboardingTasks } from '@/lib/data';
import { useState, useMemo } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const newHires = employees.filter((e) => e.onboardingStatus !== 'Completed');

const taskCategories = {
    'HR & Paperwork': ['Complete HR paperwork (W-4, I-9)', 'Review company handbook'],
    'Accounts & Setup': ['Set up company email and accounts', 'Complete security training'],
    'Team & Culture': ['Introduction to team members'],
    'Role Specific': ['Complete sales training module']
}

export default function OnboardingPage() {
  const [selectedHireId, setSelectedHireId] = useState(newHires[0]?.id || '');
  const [tasks, setTasks] = useState(onboardingTasks);

  const selectedHire = useMemo(
    () => employees.find((e) => e.id === selectedHireId),
    [selectedHireId]
  );

  const currentTasks = useMemo(
      () => tasks[selectedHireId] || [],
      [tasks, selectedHireId]
  )

  const progress = useMemo(() => {
    const completedTasks = currentTasks.filter((t) => t.completed).length;
    return currentTasks.length > 0
      ? (completedTasks / currentTasks.length) * 100
      : 0;
  }, [currentTasks]);

  const handleTaskToggle = (taskId: string) => {
    setTasks(prevTasks => {
        const newTasksForHire = prevTasks[selectedHireId].map(task => 
            task.id === taskId ? { ...task, completed: !task.completed } : task
        );
        return {
            ...prevTasks,
            [selectedHireId]: newTasksForHire
        };
    })
  };

  const getTasksForCategory = (category: string) => {
      return currentTasks.filter(task => taskCategories[category as keyof typeof taskCategories]?.includes(task.title))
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
              {newHires.map((hire) => (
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
                        <span>{Math.round(progress)}%</span>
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
                  if (categoryTasks.length === 0) return null;

                  return (
                    <AccordionItem value={category} key={category}>
                        <AccordionTrigger className="text-lg font-medium">{category}</AccordionTrigger>
                        <AccordionContent>
                            <div className="space-y-4 pl-2">
                            {categoryTasks.map((task) => (
                                <div key={task.id} className="flex items-center space-x-3">
                                <Checkbox
                                    id={`task-${task.id}`}
                                    checked={task.completed}
                                    onCheckedChange={() => handleTaskToggle(task.id)}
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
           {!selectedHire && newHires.length === 0 && (
                <div className="text-center py-10">
                    <p className="text-muted-foreground">No new hires are currently being onboarded.</p>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
