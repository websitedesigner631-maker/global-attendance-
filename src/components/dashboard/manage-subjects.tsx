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
import { useToast } from '@/hooks/use-toast';
import { Plus, Trash2, BookOpen, Edit, X } from 'lucide-react';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking, deleteDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, doc } from 'firebase/firestore';


type Subject = {
  id: string;
  name: string;
};

const subjectSchema = z.object({
  name: z.string().min(1, 'Subject name is required'),
});


export default function ManageSubjects() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();
  const [isAddSubjectDialogOpen, setIsAddSubjectDialogOpen] = useState(false);
  const [isEditSubjectDialogOpen, setIsEditSubjectDialogOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);

  const subjectsCollectionRef = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, 'organizations', user.uid, 'subjects');
  }, [firestore, user]);

  const { data: subjects, isLoading } = useCollection<Subject>(subjectsCollectionRef);

  const subjectForm = useForm<z.infer<typeof subjectSchema>>({
    resolver: zodResolver(subjectSchema),
    defaultValues: { name: '' },
  });

  const onAddSubjectSubmit = (values: z.infer<typeof subjectSchema>) => {
    if (!subjectsCollectionRef) return;
    
    addDocumentNonBlocking(subjectsCollectionRef, { name: values.name });

    toast({ title: 'Subject Added', description: `${values.name} has been added.` });
    setIsAddSubjectDialogOpen(false);
    subjectForm.reset();
  };
  
  const onEditSubjectSubmit = (values: z.infer<typeof subjectSchema>) => {
    if (!user || !selectedSubject) return;
    
    const subjectDocRef = doc(firestore, 'organizations', user.uid, 'subjects', selectedSubject.id);
    
    setDocumentNonBlocking(subjectDocRef, { name: values.name }, { merge: true });
    toast({
        title: 'Subject Updated',
        description: `The subject has been updated to ${values.name}.`,
    });
    setIsEditSubjectDialogOpen(false);
    setSelectedSubject(null);
  }

  const handleEditClick = (subject: Subject) => {
    setSelectedSubject(subject);
    subjectForm.reset({
        name: subject.name,
    });
    setIsEditSubjectDialogOpen(true);
  }

  const handleDeleteSubject = (subjectId: string) => {
    if(!user) return;
    const docRef = doc(firestore, 'organizations', user.uid, 'subjects', subjectId);
    deleteDocumentNonBlocking(docRef);
    toast({
        title: 'Subject Removed',
        description: 'The subject has been successfully removed.',
        variant: 'destructive'
    });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
           <h1 className="text-2xl font-semibold">Manage Subjects</h1>
          <CardDescription>
            Add, edit, or remove subjects for your organization.
          </CardDescription>
        </div>
        <Button onClick={() => setIsAddSubjectDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> Add Subject
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          {isLoading && <p>Loading subjects...</p>}
          {!isLoading && subjects && subjects.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {subjects.map((subject) => (
                <Card key={subject.id}>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-base">{subject.name}</CardTitle>
                        <div>
                            <Button variant="ghost" size="icon" onClick={() => handleEditClick(subject)}>
                                <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDeleteSubject(subject.id)}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    </CardHeader>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-background rounded-lg">
              <BookOpen className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">No Subjects Found</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Get started by adding your first subject.
              </p>
              <Button
                className="mt-6"
                onClick={() => setIsAddSubjectDialogOpen(true)}
              >
                <Plus className="mr-2 h-4 w-4" /> Add Subject
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Subject Dialog */}
      <Dialog open={isAddSubjectDialogOpen} onOpenChange={setIsAddSubjectDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <Form {...subjectForm}>
            <form onSubmit={subjectForm.handleSubmit(onAddSubjectSubmit)}>
              <DialogHeader>
                <DialogTitle>Add New Subject</DialogTitle>
                <DialogClose asChild>
                    <button className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
                        <X className="h-4 w-4" /><span className="sr-only">Close</span>
                    </button>
                </DialogClose>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <FormField
                  control={subjectForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subject Name</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="e.g. Mathematics, History" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline" onClick={() => subjectForm.reset()}>Cancel</Button>
                </DialogClose>
                <Button type="submit">Add Subject</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Edit Subject Dialog */}
      <Dialog open={isEditSubjectDialogOpen} onOpenChange={setIsEditSubjectDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <Form {...subjectForm}>
            <form onSubmit={subjectForm.handleSubmit(onEditSubjectSubmit)}>
              <DialogHeader>
                <DialogTitle>Edit Subject</DialogTitle>
                <DialogDescription>
                    Update the subject name.
                </DialogDescription>
                <DialogClose asChild>
                    <button className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
                        <X className="h-4 w-4" /><span className="sr-only">Close</span>
                    </button>
                </DialogClose>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <FormField
                  control={subjectForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subject Name</FormLabel>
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
                  <Button type="button" variant="outline" onClick={() => subjectForm.reset()}>Cancel</Button>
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
