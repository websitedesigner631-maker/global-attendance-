'use client';
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
    Card,
    CardContent,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Table,
    TableHeader,
    TableRow,
    TableHead,
    TableBody,
    TableCell,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Search, Plus, Edit, Trash2, Users, UserCheck, Shield, Sigma, Key, X, ArrowLeft } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
  DialogDescription,
} from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking, deleteDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, doc } from 'firebase/firestore';
import Link from 'next/link';


type Teacher = {
    id: string;
    name: string;
    email: string;
    password?: string;
};

const addTeacherSchema = z.object({
    name: z.string().min(1, 'Full Name is required'),
    email: z.string().email('A valid email is required'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
});

const editTeacherSchema = z.object({
    name: z.string().min(1, 'Full Name is required'),
    email: z.string().email('A valid email is required'),
    password: z.string().optional(),
});

export default function ManageTeachers() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();
  
  const teachersCollectionRef = useMemoFirebase(() => {
      if(!user) return null;
      return collection(firestore, 'organizations', user.uid, 'teachers');
  }, [firestore, user]);
  
  const { data: teachersData, isLoading } = useCollection<Teacher>(teachersCollectionRef);

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);


  const stats = {
      total: teachersData?.length || 0,
      active: teachersData?.length || 0, // Simplified
      admins: 0, // Simplified
      filtered: teachersData?.length || 0, // Will change with search
  }

  const statCards = [
    { title: 'Total Teachers', value: stats.total.toString(), icon: Users },
    { title: 'Active', value: stats.active.toString(), icon: UserCheck },
    { title: 'Admins', value: stats.admins.toString(), icon: Shield },
    { title: 'Filtered Results', value: stats.filtered.toString(), icon: Sigma },
]

  const addForm = useForm<z.infer<typeof addTeacherSchema>>({
    resolver: zodResolver(addTeacherSchema),
    defaultValues: {
        name: '',
        email: '',
        password: '',
    },
  });

  const editForm = useForm<z.infer<typeof editTeacherSchema>>({
    resolver: zodResolver(editTeacherSchema),
    defaultValues: {
        name: '',
        email: '',
        password: '',
    },
  });

  const handleAddClick = () => {
    addForm.reset({
        name: '',
        email: '',
        password: '',
    });
    setIsAddDialogOpen(true);
  };

  const handleEditClick = (teacher: Teacher) => {
    setSelectedTeacher(teacher);
    editForm.reset({
        name: teacher.name,
        email: teacher.email,
        password: '',
    });
    setIsEditDialogOpen(true);
  };
  
  const handleDeleteTeacher = (teacherId: string) => {
    if (!user) return;
    const docRef = doc(firestore, 'organizations', user.uid, 'teachers', teacherId);
    deleteDocumentNonBlocking(docRef);
    toast({
        title: 'Teacher Removed',
        description: 'The teacher has been successfully removed.',
        variant: 'destructive'
    });
  }

  const onEditSubmit = (values: z.infer<typeof editTeacherSchema>) => {
    if(!selectedTeacher || !user) return;

    const docRef = doc(firestore, 'organizations', user.uid, 'teachers', selectedTeacher.id);
    const updatedData: Partial<Teacher> = {
        name: values.name,
        email: values.email,
    };
    if (values.password && values.password.length > 0) {
        updatedData.password = values.password;
    }

    setDocumentNonBlocking(docRef, updatedData, { merge: true });

    setIsEditDialogOpen(false);
    toast({
        title: 'Teacher Updated',
        description: `${values.name}'s information has been successfully updated.`,
    });
  }

  const onAddSubmit = (values: z.infer<typeof addTeacherSchema>) => {
    if (!teachersCollectionRef) return;

    const newTeacher = {
        name: values.name,
        email: values.email,
        password: values.password,
    };
    addDocumentNonBlocking(teachersCollectionRef, newTeacher);
    setIsAddDialogOpen(false);
    toast({
        title: 'Teacher Added',
        description: `${values.name} has been successfully added.`,
    });
  };

  return (
    <div className="space-y-6">
       <div className="mb-4">
        <Button variant="outline" asChild>
          <Link href="/dashboard/manage-departments">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Departments
          </Link>
        </Button>
      </div>
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Manage Teachers</h1>
          <p className="text-muted-foreground">
            Manage teacher accounts and permissions ({stats.total}/5 accounts)
          </p>
        </div>
        <Button onClick={handleAddClick}>
          <Plus className="mr-2 h-4 w-4" /> Add Teacher
        </Button>
      </div>

       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title}>
                <CardContent className="p-4 flex items-center justify-between">
                    <div>
                        <p className="text-2xl font-bold">{stat.value}</p>
                        <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                    </div>
                    <Icon className="h-8 w-8 text-muted-foreground" />
                </CardContent>
              </Card>
            )
        })}
      </div>

      <Card>
        <CardContent className="p-4">
            <div className="mb-4">
                <div className="relative w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Search teachers by name..." className="pl-10" />
                </div>
            </div>
            <div className="overflow-x-auto">
                <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>TEACHER</TableHead>
                        <TableHead>EMAIL</TableHead>
                        <TableHead className="text-right">ACTIONS</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {isLoading && <TableRow><TableCell colSpan={3} className="text-center">Loading...</TableCell></TableRow>}
                    {!isLoading && teachersData && teachersData.length > 0 ? teachersData.map((teacher) => (
                    <TableRow key={teacher.id}>
                        <TableCell>
                            <div className="font-medium">{teacher.name}</div>
                        </TableCell>
                         <TableCell>
                            <div className="text-muted-foreground">{teacher.email}</div>
                        </TableCell>
                        <TableCell className="text-right">
                            <Button variant="ghost" size="icon" onClick={() => handleEditClick(teacher)}>
                                <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDeleteTeacher(teacher.id)}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </TableCell>
                    </TableRow>
                    )) : (
                        <TableRow>
                            <TableCell colSpan={3} className="text-center text-muted-foreground">
                                No teachers found.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
                </Table>
            </div>
        </CardContent>
      </Card>

      {/* Edit Teacher Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(onEditSubmit)}>
              <DialogHeader>
                <DialogTitle>Edit Teacher</DialogTitle>
                <DialogDescription>
                    Update the details for {selectedTeacher?.name}.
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
                  control={editForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name *</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={editForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email *</FormLabel>
                      <FormControl>
                        <Input type="email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={editForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>New Password (optional)</FormLabel>
                      <FormControl>
                        <Input type="password" {...field} placeholder="Leave blank to keep current" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <DialogFooter>
                <DialogClose asChild>
                    <Button type="button" variant="outline">
                        Cancel
                    </Button>
                </DialogClose>
                <Button type="submit">Update Teacher</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Add Teacher Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <Form {...addForm}>
            <form onSubmit={addForm.handleSubmit(onAddSubmit)}>
              <DialogHeader>
                <DialogTitle>Add Teacher</DialogTitle>
                <DialogClose asChild>
                    <button className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
                        <X className="h-4 w-4" />
                        <span className="sr-only">Close</span>
                    </button>
                </DialogClose>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <FormField
                  control={addForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Jane Doe" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={addForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email *</FormLabel>
                      <FormControl>
                        <Input type="email" {...field} placeholder="jane.doe@example.com" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={addForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password *</FormLabel>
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
                    <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                        Cancel
                    </Button>
                </DialogClose>
                <Button type="submit">Add Teacher</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

    

    

    