'use client';
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Plus, Edit, Trash2, Building, ChevronRight, X, User } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

// Assuming teachers might be fetched or defined elsewhere
// For now, let's use a sample. In a real app, this would come from a data source.
const teachers = [
    { id: '1', name: 'Dr. Evelyn Reed' },
    { id: '2', name: 'Mr. Samuel Greene' },
    { id: '3', name: 'Ms. Clara Oswald' },
];

type Department = {
  id: string;
  name: string;
  hod: string; // Head of Department (Teacher's Name)
  years: {
    id: string;
    name: string;
    classes: { id: string; name: string }[];
  }[];
};

const departmentSchema = z.object({
  name: z.string().min(1, 'Department name is required'),
  hodId: z.string().min(1, 'Head of Department is required'),
});

const initialDepartments: Department[] = [];

export default function ManageDepartments() {
  const { toast } = useToast();
  const [departments, setDepartments] = useState(initialDepartments);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  const form = useForm<z.infer<typeof departmentSchema>>({
    resolver: zodResolver(departmentSchema),
    defaultValues: {
      name: '',
      hodId: '',
    },
  });

  const onAddSubmit = (values: z.infer<typeof departmentSchema>) => {
    const teacher = teachers.find(t => t.id === values.hodId);
    if (!teacher) {
        toast({
            variant: "destructive",
            title: "Invalid Teacher",
            description: "Please select a valid teacher.",
        });
        return;
    }

    const newDepartment: Department = {
      id: (departments.length + 1).toString(),
      name: values.name,
      hod: teacher.name,
      years: [],
    };
    setDepartments((prev) => [...prev, newDepartment]);
    setIsAddDialogOpen(false);
    toast({
      title: 'Department Added',
      description: `${values.name} has been successfully added with ${teacher.name} as HOD.`,
    });
    form.reset();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold">Manage Departments</h1>
          <p className="text-muted-foreground">
            Organize your institution by departments, years, and classes.
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> Add Department
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          {departments.length > 0 ? (
            <Accordion type="single" collapsible className="w-full">
              {departments.map((dept) => (
                <AccordionItem value={dept.id} key={dept.id}>
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-4 w-full">
                        <Building className="h-5 w-5 text-muted-foreground" />
                        <div className='flex justify-between w-full items-center'>
                           <span className="font-semibold text-lg">{dept.name}</span>
                           <div className="flex items-center gap-2 text-sm text-muted-foreground pr-4">
                                <User className="h-4 w-4" />
                                <span>HOD: {dept.hod}</span>
                           </div>
                        </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="pl-8 pr-4">
                        <div className="flex justify-between items-center mb-4">
                            <p className="text-muted-foreground">This department has {dept.years.length} year(s).</p>
                            <div>
                                <Button variant="outline" size="sm" className="mr-2">
                                    <Plus className="mr-2 h-4 w-4" /> Add Year
                                </Button>
                                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                        {dept.years.length > 0 ? (
                           <div className="space-y-2">
                                {dept.years.map(year => (
                                    <Card key={year.id}>
                                        <CardHeader className="p-4 flex flex-row items-center justify-between">
                                            <div>
                                                <CardTitle className="text-base">{year.name}</CardTitle>
                                                <CardDescription>{year.classes.length} classes</CardDescription>
                                            </div>
                                             <Button variant="ghost" size="icon">
                                                <ChevronRight className="h-4 w-4" />
                                            </Button>
                                        </CardHeader>
                                    </Card>
                                ))}
                           </div>
                        ) : (
                            <div className="text-center text-muted-foreground py-8 border-2 border-dashed rounded-lg">
                                <p>No years added yet.</p>
                                <Button variant="link">Add a Year</Button>
                            </div>
                        )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : (
            <div className="text-center py-16">
              <Building className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">No Departments Found</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Get started by adding your first department.
              </p>
              <Button className="mt-6" onClick={() => setIsAddDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" /> Add Department
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Department Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onAddSubmit)}>
              <DialogHeader>
                <DialogTitle>Add New Department</DialogTitle>
                <DialogClose asChild>
                    <button className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
                        <X className="h-4 w-4" />
                        <span className="sr-only">Close</span>
                    </button>
                </DialogClose>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Department Name</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="e.g. Science, Commerce, Arts"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="hodId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Head of Department (HOD)</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a teacher" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {teachers.map(teacher => (
                            <SelectItem key={teacher.id} value={teacher.id}>
                              {teacher.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline" onClick={() => form.reset()}>
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit">Add Department</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
