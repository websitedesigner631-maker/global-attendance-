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
  DialogDescription,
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
import { Plus, Trash2, Building, ChevronRight, X, User, Lock } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import Link from 'next/link';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, doc, arrayUnion } from 'firebase/firestore';


const teachers = [
    { id: '1', name: 'Dr. Evelyn Reed' },
    { id: '2', name: 'Mr. Samuel Greene' },
    { id: '3', name: 'Ms. Clara Oswald' },
];

type Class = { 
  id: string; 
  name: string;
};

type Year = {
  id: string;
  name: string;
  classes: Class[];
};

type Department = {
  id: string;
  name: string;
  hod: string; 
  email: string;
  password?: string;
  years: Year[];
};

const departmentSchema = z.object({
  name: z.string().min(1, 'Department name is required'),
  hodId: z.string().min(1, 'Head of Department is required'),
  email: z.string().email('A valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const yearSchema = z.object({
  name: z.string().min(1, 'Year name is required'),
});

const authSchema = z.object({
  email: z.string().email('Please enter a valid email.'),
  password: z.string().min(1, 'Password is required.'),
});


export default function ManageDepartments() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();

  const departmentsCollectionRef = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, 'organizations', user.uid, 'departments');
  }, [firestore, user]);

  const { data: departments, isLoading } = useCollection<Department>(departmentsCollectionRef);
  
  const [isAddDeptDialogOpen, setIsAddDeptDialogOpen] = useState(false);
  const [isAddYearDialogOpen, setIsAddYearDialogOpen] = useState(false);
  const [isAuthDialogOpen, setIsAuthDialogOpen] = useState(false);
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);
  const [authedDepts, setAuthedDepts] = useState<string[]>([]);
  const [activeAccordionItem, setActiveAccordionItem] = useState<string | null>(null);
  
  const deptForm = useForm<z.infer<typeof departmentSchema>>({
    resolver: zodResolver(departmentSchema),
    defaultValues: { name: '', hodId: '', email: '', password: '' },
  });
  
  const authForm = useForm<z.infer<typeof authSchema>>({
    resolver: zodResolver(authSchema),
    defaultValues: { email: '', password: '' },
  });

  const yearForm = useForm<z.infer<typeof yearSchema>>({
    resolver: zodResolver(yearSchema),
    defaultValues: { name: '' },
  });

  const onAddDeptSubmit = (values: z.infer<typeof departmentSchema>) => {
    if (!departmentsCollectionRef) return;
    const teacher = teachers.find(t => t.id === values.hodId);
    if (!teacher) {
        toast({ variant: "destructive", title: "Invalid Teacher" });
        return;
    }
    const newDepartment = {
      name: values.name,
      hod: teacher.name,
      email: values.email,
      password: values.password,
      years: [],
    };
    addDocumentNonBlocking(departmentsCollectionRef, newDepartment);
    setIsAddDeptDialogOpen(false);
    toast({ title: 'Department Added', description: `${values.name} has been added.` });
    deptForm.reset();
  };

  const onAddYearSubmit = (values: z.infer<typeof yearSchema>) => {
    if (!selectedDept || !user) return;
    
    const newYear: Year = {
        id: new Date().getTime().toString(),
        name: values.name,
        classes: []
    }
    
    const deptDocRef = doc(firestore, 'organizations', user.uid, 'departments', selectedDept.id);
    updateDocumentNonBlocking(deptDocRef, {
        years: arrayUnion(newYear)
    });

    toast({ title: 'Year Added', description: `${values.name} has been added to the department.` });
    setIsAddYearDialogOpen(false);
    yearForm.reset();
  };
  
  const handleAddYearClick = (department: Department) => {
    setSelectedDept(department);
    setIsAddYearDialogOpen(true);
  };
  
  const handleDeleteDepartment = (deptId: string) => {
    if(!user) return;
    const docRef = doc(firestore, 'organizations', user.uid, 'departments', deptId);
    deleteDocumentNonBlocking(docRef);
    toast({
        title: 'Department Removed',
        description: 'The department has been successfully removed.',
        variant: 'destructive'
    });
  };
  
  const handleAccordionTriggerClick = (dept: Department) => {
    if (authedDepts.includes(dept.id)) {
      setActiveAccordionItem(activeAccordionItem === dept.id ? null : dept.id);
    } else {
      setSelectedDept(dept);
      setIsAuthDialogOpen(true);
    }
  };

  const onAuthSubmit = (values: z.infer<typeof authSchema>>) => {
    if (selectedDept && values.email === selectedDept.email && values.password === selectedDept.password) {
      setAuthedDepts(prev => [...prev, selectedDept.id]);
      setIsAuthDialogOpen(false);
      setActiveAccordionItem(selectedDept.id);
      authForm.reset();
      toast({ title: 'Access Granted', description: `You can now manage ${selectedDept.name}.` });
    } else {
      authForm.setError('root', { message: 'Invalid email or password.' });
      toast({ variant: 'destructive', title: 'Access Denied', description: 'Invalid email or password.' });
    }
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
        <Button onClick={() => setIsAddDeptDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> Add Department
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          {isLoading && <p>Loading departments...</p>}
          {!isLoading && departments && departments.length > 0 ? (
            <Accordion type="single" collapsible value={activeAccordionItem || undefined} onValueChange={setActiveAccordionItem} className="w-full">
              {departments.map((dept) => (
                <AccordionItem value={dept.id} key={dept.id}>
                  <AccordionTrigger className="hover:no-underline" onClick={() => handleAccordionTriggerClick(dept)}>
                    <div className="flex items-center gap-4 w-full">
                        <Building className="h-5 w-5 text-muted-foreground" />
                        <div className='flex justify-between w-full items-center'>
                           <span className="font-semibold text-lg">{dept.name}</span>
                           <div className="flex items-center gap-4 text-sm text-muted-foreground pr-4">
                                {authedDepts.includes(dept.id) ? (
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <User className="h-4 w-4" />
                                        <span>HOD: {dept.hod}</span>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <Lock className="h-4 w-4" />
                                        <span>Locked</span>
                                    </div>
                                )}
                           </div>
                        </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="pl-8 pr-4">
                        <div className="flex justify-between items-center mb-4">
                            <p className="text-muted-foreground">This department has {dept.years.length} year(s).</p>
                            <div>
                                <Button variant="outline" size="sm" className="mr-2" onClick={() => handleAddYearClick(dept)}>
                                    <Plus className="mr-2 h-4 w-4" /> Add Year
                                </Button>
                                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDeleteDepartment(dept.id)}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                        {dept.years.length > 0 ? (
                           <div className="space-y-2">
                                {dept.years.map(year => (
                                    <Card key={year.id} className="hover:bg-muted/50">
                                      <Link href={`/dashboard/manage-departments/${dept.id}/${year.id}`} className="block">
                                        <CardHeader className="p-4 flex flex-row items-center justify-between">
                                            <div>
                                                <CardTitle className="text-base">{year.name}</CardTitle>
                                                <CardDescription>{year.classes ? year.classes.length : 0} classes</CardDescription>
                                            </div>
                                             <Button variant="ghost" size="icon">
                                                <ChevronRight className="h-4 w-4" />
                                            </Button>
                                        </CardHeader>
                                      </Link>
                                    </Card>
                                ))}
                           </div>
                        ) : (
                            <div className="text-center text-muted-foreground py-8 border-2 border-dashed rounded-lg">
                                <p>No years added yet.</p>
                                <Button variant="link" onClick={() => handleAddYearClick(dept)}>Add a Year</Button>
                            </div>
                        )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : (
             <div className="text-center py-16 bg-background rounded-lg">
              <Building className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">No Departments Found</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Get started by adding your first department.
              </p>
              <Button className="mt-6" onClick={() => setIsAddDeptDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" /> Add Department
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Department Dialog */}
      <Dialog open={isAddDeptDialogOpen} onOpenChange={setIsAddDeptDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <Form {...deptForm}>
            <form onSubmit={deptForm.handleSubmit(onAddDeptSubmit)}>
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
                  control={deptForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Department Name</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="e.g. Science, Commerce, Arts"/>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={deptForm.control}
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
                            <SelectItem key={teacher.id} value={teacher.id}>{teacher.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={deptForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input type="email" {...field} placeholder="department.email@example.com"/>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={deptForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input type="password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline" onClick={() => deptForm.reset()}>Cancel</Button>
                </DialogClose>
                <Button type="submit">Add Department</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Add Year Dialog */}
      <Dialog open={isAddYearDialogOpen} onOpenChange={setIsAddYearDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <Form {...yearForm}>
            <form onSubmit={yearForm.handleSubmit(onAddYearSubmit)}>
              <DialogHeader>
                <DialogTitle>Add New Year</DialogTitle>
                <DialogClose asChild>
                    <button className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
                        <X className="h-4 w-4" /><span className="sr-only">Close</span>
                    </button>
                </DialogClose>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <FormField
                  control={yearForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Year Name</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="e.g. First Year, Second Year" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline" onClick={() => yearForm.reset()}>Cancel</Button>
                </DialogClose>
                <Button type="submit">Add Year</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Department Auth Dialog */}
      <Dialog open={isAuthDialogOpen} onOpenChange={setIsAuthDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <Form {...authForm}>
            <form onSubmit={authForm.handleSubmit(onAuthSubmit)}>
              <DialogHeader>
                <DialogTitle>Department Locked</DialogTitle>
                <DialogDescription>
                  Enter the credentials for the "{selectedDept?.name}" department to unlock it.
                </DialogDescription>
                <DialogClose asChild>
                    <button className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
                        <X className="h-4 w-4" /><span className="sr-only">Close</span>
                    </button>
                </DialogClose>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <FormField
                  control={authForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input type="email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={authForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input type="password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {authForm.formState.errors.root && (
                    <p className="text-sm font-medium text-destructive">{authForm.formState.errors.root.message}</p>
                )}
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline" onClick={() => authForm.reset()}>Cancel</Button>
                </DialogClose>
                <Button type="submit">Unlock</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
