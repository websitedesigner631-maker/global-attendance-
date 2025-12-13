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
import { useToast } from '@/hooks/use-toast';
import { Plus, Trash2, Users, ArrowRight, X, User, Book, Edit, Mail } from 'lucide-react';
import Link from 'next/link';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { addDocumentNonBlocking, deleteDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';


type Class = {
  id: string;
  name: string;
  teacherName: string;
  teacherEmail: string;
  subject: string;
  password?: string;
};

type Teacher = {
  id: string;
  name: string;
  email: string;
};

type Subject = {
    id: string;
    name: string;
}

const classSchema = z.object({
  name: z.string().min(1, 'Section name is required'),
  teacherId: z.string().min(1, "Teacher's name is required"),
  teacherEmail: z.string().email().optional(),
  subjectId: z.string().min(1, 'Subject is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export default function ManageClasses({
  departmentId,
  yearId,
}: {
  departmentId: string;
  yearId: string;
}) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();
  const [isAddClassDialogOpen, setIsAddClassDialogOpen] = useState(false);
  const [isEditClassDialogOpen, setIsEditClassDialogOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState<Class | null>(null);
  const [subjectFilter, setSubjectFilter] = useState('All');

  const classesCollectionRef = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, 'organizations', user.uid, 'departments', departmentId, 'years', yearId, 'classes');
  }, [firestore, user, departmentId, yearId]);
  
  const teachersCollectionRef = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, 'organizations', user.uid, 'teachers');
  }, [firestore, user]);
  
  const subjectsCollectionRef = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, 'organizations', user.uid, 'subjects');
  }, [firestore, user]);

  const { data: classes, isLoading } = useCollection<Class>(classesCollectionRef);
  const { data: teachers, isLoading: isLoadingTeachers } = useCollection<Teacher>(teachersCollectionRef);
  const { data: subjects, isLoading: isLoadingSubjects } = useCollection<Subject>(subjectsCollectionRef);


  const classForm = useForm<z.infer<typeof classSchema>>({
    resolver: zodResolver(classSchema),
    defaultValues: {
      name: '',
      teacherId: '',
      teacherEmail: '',
      subjectId: '',
      password: '',
    },
  });

  const onAddClassSubmit = (values: z.infer<typeof classSchema>) => {
    if (!classesCollectionRef || !teachers || !subjects) return;
    const teacher = teachers.find(t => t.id === values.teacherId);
    const subject = subjects.find(s => s.id === values.subjectId);
    
    if (!teacher || !subject) {
        toast({ variant: 'destructive', title: 'Invalid Teacher or Subject' });
        return;
    }
    
    addDocumentNonBlocking(classesCollectionRef, {
        name: values.name,
        teacherName: teacher.name,
        teacherEmail: teacher.email,
        subject: subject.name,
        password: values.password
    });
    setIsAddClassDialogOpen(false);
    toast({
      title: 'Section Added',
      description: `${values.name} has been added.`,
    });
    classForm.reset();
  };
  
  const onEditClassSubmit = (values: z.infer<typeof classSchema>) => {
    if (!user || !selectedClass || !teachers || !subjects) return;
    const teacher = teachers.find(t => t.id === values.teacherId);
    const subject = subjects.find(s => s.id === values.subjectId);
    
    if (!teacher || !subject) {
        toast({ variant: 'destructive', title: 'Invalid Teacher or Subject' });
        return;
    }
    const classDocRef = doc(firestore, 'organizations', user.uid, 'departments', departmentId, 'years', yearId, 'classes', selectedClass.id);
    
    const updatedData: Partial<Class> = {
      name: values.name,
      teacherName: teacher.name,
      teacherEmail: teacher.email,
      subject: subject.name,
    };

    if (values.password) {
      updatedData.password = values.password;
    }

    setDocumentNonBlocking(classDocRef, updatedData, { merge: true });
    toast({
        title: 'Section Updated',
        description: `${values.name}'s details have been updated.`,
    });
    setIsEditClassDialogOpen(false);
    setSelectedClass(null);
  }

  const handleEditClick = (cls: Class) => {
    setSelectedClass(cls);
    const teacher = teachers?.find(t => t.name === cls.teacherName);
    const subject = subjects?.find(s => s.name === cls.subject);
    classForm.reset({
        name: cls.name,
        teacherId: teacher ? teacher.id : '',
        teacherEmail: teacher ? teacher.email : '',
        subjectId: subject ? subject.id : '',
        password: cls.password,
    });
    setIsEditClassDialogOpen(true);
  }

  const handleDeleteClass = (classId: string) => {
    if (!user) return;
    const docRef = doc(firestore, 'organizations', user.uid, 'departments', departmentId, 'years', yearId, 'classes', classId);
    deleteDocumentNonBlocking(docRef);
    toast({
        title: 'Section Removed',
        description: 'The section has been successfully removed.',
        variant: 'destructive'
    });
  };

  const filteredClasses = classes?.filter(c => subjectFilter === 'All' || c.subject === subjectFilter);

    useEffect(() => {
    const subscription = classForm.watch((value, { name }) => {
      if (name === 'teacherId' && teachers) {
        const selectedTeacher = teachers.find(t => t.id === value.teacherId);
        if (selectedTeacher) {
          classForm.setValue('teacherEmail', selectedTeacher.email);
        }
      }
    });
    return () => subscription.unsubscribe();
  }, [classForm, teachers]);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center gap-4">
        <div>
          <CardDescription>
            Add, edit, or remove sections for this academic year.
          </CardDescription>
        </div>
        <div className="flex items-center gap-2">
            <Select value={subjectFilter} onValueChange={setSubjectFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select Subject" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Subjects</SelectItem>
                {subjects?.map(subject => (
                  <SelectItem key={subject.id} value={subject.name}>{subject.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={() => setIsAddClassDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> Add Sec
            </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-4">
          {isLoading && <p>Loading sections...</p>}
          {!isLoading && filteredClasses && filteredClasses.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredClasses.map((cls) => (
                <Card key={cls.id}>
                    <CardHeader>
                        <CardTitle className="text-lg">{cls.name}</CardTitle>
                         <CardDescription className="flex items-center text-sm pt-1">
                            <User className="mr-2 h-4 w-4" />
                            {cls.teacherName}
                        </CardDescription>
                        <CardDescription className="flex items-center text-sm pt-1">
                            <Mail className="mr-2 h-4 w-4" />
                            {cls.teacherEmail}
                        </CardDescription>
                         <CardDescription className="flex items-center text-sm pt-1">
                            <Book className="mr-2 h-4 w-4" />
                            {cls.subject}
                        </CardDescription>
                    </CardHeader>
                  <CardContent className="flex items-center justify-between">
                    <div className='flex items-center text-muted-foreground text-sm'>
                        <Users className="mr-2 h-4 w-4" />
                        <span>0 Students</span>
                    </div>
                    <div>
                        <Button variant="ghost" size="icon" onClick={() => handleEditClick(cls)}>
                            <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDeleteClass(cls.id)}>
                            <Trash2 className="h-4 w-4" />
                        </Button>
                         <Button variant="ghost" size="icon" asChild>
                            <Link href={`/dashboard/manage-departments/${departmentId}/${yearId}/${cls.id}/attendance`}>
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-background rounded-lg">
              <Users className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">No Sections Found</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Get started by adding your first section, or adjust your filter.
              </p>
              <Button
                className="mt-6"
                onClick={() => setIsAddClassDialogOpen(true)}
              >
                <Plus className="mr-2 h-4 w-4" /> Add Sec
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Class Dialog */}
      <Dialog
        open={isAddClassDialogOpen}
        onOpenChange={setIsAddClassDialogOpen}
      >
        <DialogContent className="sm:max-w-[425px]">
          <Form {...classForm}>
            <form onSubmit={classForm.handleSubmit(onAddClassSubmit)}>
              <DialogHeader>
                <DialogTitle>Add New Section</DialogTitle>
                 <DialogClose asChild>
                    <button className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
                        <X className="h-4 w-4" />
                        <span className="sr-only">Close</span>
                    </button>
                </DialogClose>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <FormField
                  control={classForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Section Name</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="e.g. Section A, 10-A" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={classForm.control}
                  name="teacherId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Teacher</FormLabel>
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
                  control={classForm.control}
                  name="teacherEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input {...field} readOnly placeholder="Teacher's email" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={classForm.control}
                  name="subjectId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subject</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={isLoadingSubjects ? "Loading..." : "Select a subject"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {subjects?.map(subject => (
                            <SelectItem key={subject.id} value={subject.id}>{subject.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={classForm.control}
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
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => classForm.reset()}
                  >
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit">Add Section</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Edit Class Dialog */}
      <Dialog open={isEditClassDialogOpen} onOpenChange={setIsEditClassDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <Form {...classForm}>
            <form onSubmit={classForm.handleSubmit(onEditClassSubmit)}>
              <DialogHeader>
                <DialogTitle>Edit Section</DialogTitle>
                <DialogDescription>
                    Update the details for {selectedClass?.name}.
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
                  control={classForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Section Name</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={classForm.control}
                  name="teacherId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Teacher</FormLabel>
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
                  control={classForm.control}
                  name="teacherEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input {...field} readOnly placeholder="Teacher's email" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={classForm.control}
                  name="subjectId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subject</FormLabel>
                      <Select onValuechange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={isLoadingSubjects ? "Loading..." : "Select a subject"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                           {subjects?.map(subject => (
                            <SelectItem key={subject.id} value={subject.id}>{subject.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={classForm.control}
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
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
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
