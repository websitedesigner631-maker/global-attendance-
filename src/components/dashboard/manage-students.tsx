'use client';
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
import { Search, Plus, Edit, Trash2, Users, BookOpen, Library, Sigma } from 'lucide-react';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';

const studentsData: any[] = [];

export default function ManageStudents() {
  const firestore = useFirestore();
  const { user } = useUser();
  const studentsCollection = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, 'organizations', user.uid, 'students');
  }, [firestore, user]);
  const { data: students, isLoading } = useCollection(studentsCollection);

  const stats = [
    { title: 'Total Students', value: students?.length || '0', icon: Users },
    { title: 'Classes', value: '0', icon: BookOpen },
    { title: 'Sections', value: '0', icon: Library },
    { title: 'Filtered Results', value: students?.length || '0', icon: Sigma },
  ]


  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Manage Students</h1>
          <p className="text-muted-foreground">
            Add, edit, and remove student records
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" /> Add Student
        </Button>
      </div>

       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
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
                    <Input placeholder="Search students by name, roll no, class, or email..." className="pl-10" />
                </div>
            </div>
            <div className="overflow-x-auto">
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>ROLL NO</TableHead>
                    <TableHead>NAME</TableHead>
                    <TableHead>CLASS</TableHead>
                    <TableHead>EMAIL</TableHead>
                    <TableHead>GUARDIAN</TableHead>
                    <TableHead className="text-right">ACTIONS</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {isLoading && <TableRow><TableCell colSpan={6} className="text-center">Loading...</TableCell></TableRow>}
                    {!isLoading && students && students.length > 0 ? students.map((student) => (
                    <TableRow key={student.rollNo}>
                        <TableCell>{student.rollNo}</TableCell>
                        <TableCell className="font-medium">{student.name}</TableCell>
                        <TableCell>{student.class}</TableCell>
                        <TableCell>{student.email}</TableCell>
                        <TableCell>
                            <div>{student.guardian}</div>
                            <div className="text-xs text-muted-foreground">{student.guardianPhone}</div>
                        </TableCell>
                        <TableCell className="text-right">
                        <Button variant="ghost" size="icon">
                            <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                        </TableCell>
                    </TableRow>
                    )) : (
                        <TableRow>
                            <TableCell colSpan={6} className="text-center text-muted-foreground">
                                No students found.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
                </Table>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
