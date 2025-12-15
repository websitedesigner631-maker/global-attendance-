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
import { Plus, Trash2, Calendar, ChevronRight, X, Book, Edit } from 'lucide-react';
import Link from 'next/link';
import { useDoc, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { doc, arrayUnion, arrayRemove } from 'firebase/firestore';


type Year = {
  id: string;
  name: string;
};

type Department = {
  id: string;
  name: string;
  years?: Year[];
};

const yearSchema = z.object({
  name: z.string().min(1, 'Year name is required'),
});


export default function ManageYears({ departmentId }: { departmentId: string }) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();
  const [isAddYearDialogOpen, setIsAddYearDialogOpen] = useState(false);
  const [isEditYearDialogOpen, setIsEditYearDialogOpen] = useState(false);
  const [selectedYear, setSelectedYear] = useState<Year | null>(null);

  const departmentRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'organizations', user.uid, 'departments', departmentId);
  }, [firestore, user, departmentId]);

  const { data: department, isLoading } = useDoc<Department>(departmentRef);

  const yearForm = useForm<z.infer<typeof yearSchema>>({
    resolver: zodResolver(yearSchema),
    defaultValues: { name: '' },
  });

  const onAddYearSubmit = (values: z.infer<typeof yearSchema>) => {
    if (!departmentRef) return;
    
    const newYear: Year = {
        id: new Date().getTime().toString(),
        name: values.name,
    }
    
    setDocumentNonBlocking(departmentRef, {
        years: arrayUnion(newYear)
    }, { merge: true });

    toast({ title: 'Year Added', description: `${values.name} has been added to the department.` });
    setIsAddYearDialogOpen(false);
    yearForm.reset();
  };

  const onEditYearSubmit = (values: z.infer<typeof yearSchema>) => {
    if (!departmentRef || !selectedYear || !department?.years) return;

    const updatedYears = department.years.map(y =>
      y.id === selectedYear.id ? { ...y, name: values.name } : y
    );

    setDocumentNonBlocking(departmentRef, { years: updatedYears }, { merge: true });

    toast({
      title: 'Year Updated',
      description: `The year has been updated to ${values.name}.`,
    });
    setIsEditYearDialogOpen(false);
    setSelectedYear(null);
  };

  const handleEditClick = (year: Year) => {
    setSelectedYear(year);
    yearForm.reset({ name: year.name });
    setIsEditYearDialogOpen(true);
  };
  
  const handleDeleteYear = (yearToDelete: Year) => {
    if(!departmentRef || !department || !department.years) return;
    
    const updatedYears = department.years.filter(y => y.id !== yearToDelete.id);

    setDocumentNonBlocking(departmentRef, { years: updatedYears }, { merge: true });
    
    toast({
        title: 'Year Removed',
        description: 'The year has been successfully removed.',
        variant: 'destructive'
    });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
           <h1 className="text-2xl font-semibold">Manage Years for {department?.name}</h1>
          <CardDescription>
            Add, edit, or remove academic years for this department.
          </CardDescription>
        </div>
        <div className="flex items-center gap-2">
            <Button variant="outline" asChild>
                <Link href={`/dashboard/manage-subjects?departmentId=${departmentId}`}>
                    <Book className="mr-2 h-4 w-4" /> Manage Subjects
                </Link>
            </Button>
            <Button onClick={() => setIsAddYearDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" /> Add Year
            </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-4">
          {isLoading && <p>Loading years...</p>}
          {!isLoading && department && department.years && department.years.length > 0 ? (
            <div className="space-y-2">
                {department.years.map(year => (
                    <Card key={year.id} className="hover:bg-muted/50">
                        <CardHeader className="p-4 flex flex-row items-center justify-between">
                            <Link href={`/dashboard/manage-departments/${departmentId}/${year.id}`} className="flex-1">
                                <CardTitle className="text-base">{year.name}</CardTitle>
                            </Link>
                             <div className="flex items-center">
                                <Button variant="ghost" size="icon" onClick={() => handleEditClick(year)}>
                                    <Edit className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDeleteYear(year)}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                                <Link href={`/dashboard/manage-departments/${departmentId}/${year.id}`}>
                                    <Button variant="ghost" size="icon">
                                        <ChevronRight className="h-4 w-4" />
                                    </Button>
                                </Link>
                            </div>
                        </CardHeader>
                    </Card>
                ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-background rounded-lg">
              <Calendar className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">No Years Found</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Get started by adding an academic year.
              </p>
              <Button
                className="mt-6"
                onClick={() => setIsAddYearDialogOpen(true)}
              >
                <Plus className="mr-2 h-4 w-4" /> Add Year
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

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
                        <Input {...field} placeholder="e.g. First Year, 2024-25" />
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

      {/* Edit Year Dialog */}
      <Dialog open={isEditYearDialogOpen} onOpenChange={setIsEditYearDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <Form {...yearForm}>
            <form onSubmit={yearForm.handleSubmit(onEditYearSubmit)}>
              <DialogHeader>
                <DialogTitle>Edit Year</DialogTitle>
                <DialogDescription>Update the name for this academic year.</DialogDescription>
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
                        <Input {...field} placeholder="e.g. First Year, 2024-25" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline" onClick={() => { yearForm.reset(); setSelectedYear(null); }}>Cancel</Button>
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
