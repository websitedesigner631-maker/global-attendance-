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
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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
    phone: string;
    subjects: string[];
    classes: string[];
    role: string;
    status: string;
};

const teacherSchema = z.object({
    name: z.string().min(1, 'Full Name is required'),
    email: z.string().email('Invalid email address'),
    phone: z.string().optional(),
    role: z.enum(['Teacher', 'Admin', 'Viewer']),
    subjects: z.string(),
    classes: z.string(),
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
      active: teachersData?.filter(t => t.status === 'Active').length || 0,
      admins: teachersData?.filter(t => t.role === 'Admin').length || 0,
      filtered: teachersData?.length || 0, // Will change with search
  }

  const statCards = [
    { title: 'Total Teachers', value: stats.total.toString(), icon: Users },
    { title: 'Active', value: stats.active.toString(), icon: UserCheck },
    { title: 'Admins', value: stats.admins.toString(), icon: Shield },
    { title: 'Filtered Results', value: stats.filtered.toString(), icon: Sigma },
]

  const form = useForm<z.infer<typeof teacherSchema>>({
    resolver: zodResolver(teacherSchema),
    defaultValues: {
        name: '',
        email: '',
        phone: '',
        role: 'Teacher',
        subjects: '',
        classes: '',
    },
  });

  const handleAddClick = () => {
    form.reset({
        name: '',
        email: '',
        phone: '',
        role: 'Teacher',
        subjects: '',
        classes: '',
    });
    setIsAddDialogOpen(true);
  };

  const handleEditClick = (teacher: Teacher) => {
    setSelectedTeacher(teacher);
    form.reset({
        name: teacher.name,
        email: teacher.email,
        phone: teacher.phone,
        role: teacher.role as 'Teacher' | 'Admin' | 'Viewer',
        subjects: teacher.subjects.join(', '),
        classes: teacher.classes.join(', '),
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

  const onEditSubmit = (values: z.infer<typeof teacherSchema>) => {
    if(!selectedTeacher || !user) return;

    const docRef = doc(firestore, 'organizations', user.uid, 'teachers', selectedTeacher.id);
    const updatedData = {
        name: values.name,
        email: values.email,
        phone: values.phone || '',
        role: values.role,
        subjects: values.subjects.split(',').map(s => s.trim()).filter(Boolean),
        classes: values.classes.split(',').map(c => c.trim()).filter(Boolean),
    }
    setDocumentNonBlocking(docRef, updatedData, { merge: true });

    setIsEditDialogOpen(false);
    toast({
        title: 'Teacher Updated',
        description: `${values.name}'s information has been successfully updated.`,
    });
  }

  const onAddSubmit = (values: z.infer<typeof teacherSchema>) => {
    if (!teachersCollectionRef) return;

    const newTeacher = {
        name: values.name,
        email: values.email,
        phone: values.phone || '',
        role: values.role,
        subjects: values.subjects.split(',').map(s => s.trim()).filter(Boolean),
        classes: values.classes.split(',').map(c => c.trim()).filter(Boolean),
        status: 'Active',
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
                    <Input placeholder="Search teachers by name, email, or subject..." className="pl-10" />
                </div>
            </div>
            <div className="overflow-x-auto">
                <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>TEACHER</TableHead>
                        <TableHead>SUBJECTS</TableHead>
                        <TableHead>CLASSES</TableHead>
                        <TableHead>ROLE</TableHead>
                        <TableHead>STATUS</TableHead>
                        <TableHead className="text-right">ACTIONS</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {isLoading && <TableRow><TableCell colSpan={6} className="text-center">Loading...</TableCell></TableRow>}
                    {!isLoading && teachersData && teachersData.length > 0 ? teachersData.map((teacher) => (
                    <TableRow key={teacher.id}>
                        <TableCell>
                            <div className="font-medium">{teacher.name}</div>
                            <div className="text-xs text-muted-foreground">{teacher.email}</div>
                        </TableCell>
                        <TableCell>
                            <div className="flex flex-wrap gap-1">
                                {teacher.subjects.map(subject => <Badge key={subject} variant="secondary">{subject}</Badge>)}
                            </div>
                        </TableCell>
                        <TableCell>{teacher.classes.join(', ')}</TableCell>
                        <TableCell>
                            <Badge variant={teacher.role === 'Admin' ? 'default' : 'outline'} className={teacher.role === 'Admin' ? 'bg-primary/20 text-primary border-primary/20' : ''}>{teacher.role}</Badge>
                        </TableCell>
                        <TableCell>
                            <Badge variant={teacher.status === 'Active' ? 'default' : 'destructive'} className={teacher.status === 'Active' ? 'bg-green-500/20 text-green-700 border-green-500/20 dark:bg-green-500/20 dark:text-green-300' : 'bg-yellow-500/20 text-yellow-700 border-yellow-500/20 dark:bg-yellow-500/20 dark:text-yellow-300'}>
                                {teacher.status}
                            </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                            <Button variant="ghost" size="icon" onClick={() => handleEditClick(teacher)}>
                                <Edit className="h-4 w-4" />
                            </Button>
                             <Button variant="ghost" size="icon">
                                <Key className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDeleteTeacher(teacher.id)}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </TableCell>
                    </TableRow>
                    )) : (
                        <TableRow>
                            <TableCell colSpan={6} className="text-center text-muted-foreground">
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
        <DialogContent className="sm:max-w-[425px] md:max-w-lg">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onEditSubmit)}>
              <DialogHeader>
                <DialogTitle>Edit Teacher</DialogTitle>
                <DialogClose asChild>
                    <button className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
                        <X className="h-4 w-4" />
                        <span className="sr-only">Close</span>
                    </button>
                </DialogClose>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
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
                    control={form.control}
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
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="role"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Role *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a role" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="Teacher">Teacher</SelectItem>
                                <SelectItem value="Admin">Admin</SelectItem>
                                <SelectItem value="Viewer">Viewer</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                    control={form.control}
                    name="subjects"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Subjects (comma-separated)</FormLabel>
                            <FormControl>
                                <Input {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="classes"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Classes (comma-separated)</FormLabel>
                            <FormControl>
                                <Input {...field} />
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
        <DialogContent className="sm:max-w-[425px] md:max-w-lg">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onAddSubmit)}>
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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name *</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="John Doe" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email *</FormLabel>
                        <FormControl>
                          <Input type="email" {...field} placeholder="john.doe@example.com"/>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="role"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Role *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a role" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="Teacher">Teacher</SelectItem>
                                <SelectItem value="Admin">Admin</SelectItem>
                                <SelectItem value="Viewer">Viewer</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                    control={form.control}
                    name="subjects"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Subjects (comma-separated)</FormLabel>
                            <FormControl>
                                <Input {...field} placeholder="e.g. Math, Science" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="classes"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Classes (comma-separated)</FormLabel>
                            <FormControl>
                                <Input {...field} placeholder="e.g. 10-A, 11-B" />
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

    
