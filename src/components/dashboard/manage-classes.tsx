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
import { Plus, Trash2, Users, ArrowRight, X, User } from 'lucide-react';
import Link from 'next/link';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { addDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';


type Class = {
  id: string;
  name: string;
  teacherName: string;
  teacherEmail: string;
};

const classSchema = z.object({
  name: z.string().min(1, 'Section name is required'),
  teacherName: z.string().min(1, "Teacher's name is required"),
  teacherEmail: z.string().email("Invalid email for teacher"),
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

  const classesCollectionRef = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, 'organizations', user.uid, 'departments', departmentId, 'years', yearId, 'classes');
  }, [firestore, user, departmentId, yearId]);

  const { data: classes, isLoading } = useCollection<Class>(classesCollectionRef);

  const classForm = useForm<z.infer<typeof classSchema>>({
    resolver: zodResolver(classSchema),
    defaultValues: {
      name: '',
      teacherName: '',
      teacherEmail: '',
      password: '',
    },
  });

  const onAddClassSubmit = (values: z.infer<typeof classSchema>) => {
    if (!classesCollectionRef) return;
    const newClass = {
      name: values.name,
      teacherName: values.teacherName,
      teacherEmail: values.teacherEmail,
    };
    addDocumentNonBlocking(classesCollectionRef, newClass);
    setIsAddClassDialogOpen(false);
    toast({
      title: 'Class Added',
      description: `${values.name} has been added.`,
    });
    classForm.reset();
  };
  
  const handleDeleteClass = (classId: string) => {
    if (!user) return;
    const docRef = doc(firestore, 'organizations', user.uid, 'departments', departmentId, 'years', yearId, 'classes', classId);
    deleteDocumentNonBlocking(docRef);
    toast({
        title: 'Class Removed',
        description: 'The class has been successfully removed.',
        variant: 'destructive'
    });
  };


  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <CardDescription>
            Add, edit, or remove classes/sections for this academic year.
          </CardDescription>
        </div>
        <Button onClick={() => setIsAddClassDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> Add Class
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          {isLoading && <p>Loading classes...</p>}
          {!isLoading && classes && classes.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {classes.map((cls) => (
                <Card key={cls.id}>
                    <CardHeader>
                        <CardTitle className="text-lg">{cls.name}</CardTitle>
                         <CardDescription className="flex items-center text-sm">
                            <User className="mr-2 h-4 w-4" />
                            {cls.teacherName}
                        </CardDescription>
                    </CardHeader>
                  <CardContent className="flex items-center justify-between">
                    <div className='flex items-center text-muted-foreground text-sm'>
                        <Users className="mr-2 h-4 w-4" />
                        <span>0 Students</span>
                    </div>
                    <div>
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
              <h3 className="mt-4 text-lg font-semibold">No Classes Found</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Get started by adding your first class or section.
              </p>
              <Button
                className="mt-6"
                onClick={() => setIsAddClassDialogOpen(true)}
              >
                <Plus className="mr-2 h-4 w-4" /> Add Class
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
                <DialogTitle>Add New Class/Section</DialogTitle>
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
                  name="teacherName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Teacher Name</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="e.g. John Doe" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={classForm.control}
                  name="teacherEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Teacher Email</FormLabel>
                      <FormControl>
                        <Input type="email" {...field} placeholder="e.g. john.doe@example.com" />
                      </FormControl>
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
                <Button type="submit">Add Class</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
