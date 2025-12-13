'use client';
import { useState } from 'react';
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
import { Plus, Trash2, Building, ChevronRight, X, User, Edit, UserCog } from 'lucide-react';
import Link from 'next/link';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking, deleteDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, doc } from 'firebase/firestore';


type Teacher = {
  id: string;
  name: string;
};

type Year = {
  id: string;
  name: string;
};

type Department = {
  id: string;
  name: string;
  hod: string; 
  email: string;
  password?: string;
  years?: Year[];
};

const departmentSchema = z.object({
  name: z.string().min(1, 'Department name is required'),
  hodId: z.string().min(1, 'Head of Department is required'),
  email: z.string().email('A valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters').optional().or(z.literal('')),
});


export default function ManageDepartments() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();

  const departmentsCollectionRef = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, 'organizations', user.uid, 'departments');
  }, [firestore, user]);

  const teachersCollectionRef = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, 'organizations', user.uid, 'teachers');
  }, [firestore, user]);

  const { data: departments, isLoading } = useCollection<Department>(departmentsCollectionRef);
  const { data: teachers, isLoading: isLoadingTeachers } = useCollection<Teacher>(teachersCollectionRef);
  
  const [isAddDeptDialogOpen, setIsAddDeptDialogOpen] = useState(false);
  const [isEditDeptDialogOpen, setIsEditDeptDialogOpen] = useState(false);
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);
  
  const deptForm = useForm<z.infer<typeof departmentSchema>>({
    resolver: zodResolver(departmentSchema),
    defaultValues: { name: '', hodId: '', email: '', password: '' },
  });

  const onAddDeptSubmit = (values: z.infer<typeof departmentSchema>) => {
    if (!departmentsCollectionRef || !teachers) return;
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
  
  const onEditDeptSubmit = (values: z.infer<typeof departmentSchema>) => {
    if (!user || !selectedDept || !teachers) return;
    const teacher = teachers.find(t => t.id === values.hodId);
    if (!teacher) {
        toast({ variant: "destructive", title: "Invalid Teacher" });
        return;
    }
    
    const deptDocRef = doc(firestore, 'organizations', user.uid, 'departments', selectedDept.id);
    const updatedData: Partial<z.infer<typeof departmentSchema>> & { hod: string } = {
        name: values.name,
        hod: teacher.name,
        email: values.email,
    };
    if (values.password) {
        updatedData.password = values.password;
    }

    setDocumentNonBlocking(deptDocRef, updatedData, { merge: true });
    toast({
        title: 'Department Updated',
        description: `${values.name}'s details have been updated.`,
    });
    setIsEditDeptDialogOpen(false);
    setSelectedDept(null);
  }

  const handleEditClick = (dept: Department) => {
    setSelectedDept(dept);
    const teacher = teachers?.find(t => t.name === dept.hod);
    deptForm.reset({
        name: dept.name,
        hodId: teacher ? teacher.id : '',
        email: dept.email,
        password: '',
    });
    setIsEditDeptDialogOpen(true);
  }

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

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold">Manage Departments</h1>
          <p className="text-muted-foreground">
            Organize your institution by departments, years, and classes.
          </p>
        </div>
        <div className="flex items-center gap-2">
            <Button variant="outline" asChild>
                <Link href="/dashboard/manage-teachers">
                    <UserCog className="mr-2 h-4 w-4" /> Manage Teachers
                </Link>
            </Button>
            <Button onClick={() => setIsAddDeptDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> Add Department
            </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-4">
          {isLoading && <p>Loading departments...</p>}
          {!isLoading && departments && departments.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {departments.map((dept) => (
                <Card key={dept.id}>
                    <CardHeader>
                        <div className="flex justify-between items-start">
                            <CardTitle className="text-lg">{dept.name}</CardTitle>
                            <div className="flex -mt-2 -mr-2">
                                <Button variant="ghost" size="icon" onClick={() => handleEditClick(dept)}>
                                    <Edit className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDeleteDepartment(dept.id)}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                         <CardDescription className="flex items-center text-sm">
                            <User className="mr-2 h-4 w-4" />
                            HOD: {dept.hod}
                        </CardDescription>
                    </CardHeader>
                  <CardContent className="flex items-center justify-between">
                     <div className='flex items-center text-muted-foreground text-sm'>
                        <span>{dept.years ? dept.years.length : 0} Year(s)</span>
                    </div>
                     <Button variant="outline" size="sm" asChild>
                        <Link href={`/dashboard/manage-departments/${dept.id}`}>
                            Manage Years <ChevronRight className="ml-2 h-4 w-4" />
                        </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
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
                            <SelectValue placeholder={isLoadingTeachers ? "Loading..." : "Select a teacher"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {teachers?.map(teacher => (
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
      
       {/* Edit Department Dialog */}
      <Dialog open={isEditDeptDialogOpen} onOpenChange={setIsEditDeptDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <Form {...deptForm}>
            <form onSubmit={deptForm.handleSubmit(onEditDeptSubmit)}>
              <DialogHeader>
                <DialogTitle>Edit Department</DialogTitle>
                <DialogDescription>
                    Update the details for {selectedDept?.name}.
                </DialogDescription>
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
                        <Input {...field} />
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
                            <SelectValue placeholder={isLoadingTeachers ? "Loading..." : "Select a teacher"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {teachers?.map(teacher => (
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
                        <Input type="email" {...field} />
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
                      <FormLabel>New Password (optional)</FormLabel>
                      <FormControl>
                        <Input type="password" {...field} placeholder="Leave blank to keep current password"/>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline">Cancel</Button>
                </DialogClose>
                <Button type="submit">Save Changes</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
