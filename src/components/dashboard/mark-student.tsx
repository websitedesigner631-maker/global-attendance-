'use client';
import { useState } from 'react';
import {
  Card,
  CardContent,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Search, Filter, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';

type Status = 'Present' | 'Absent' | 'Late' | 'Unmarked';
type StudentAttendance = { id: string; rollNo: string; name: string; class: string; status: Status };

export default function MarkStudentAttendance() {
    const firestore = useFirestore();
    const { user } = useUser();
    const [filter, setFilter] = useState('All');

    const studentsAttendanceCollectionRef = useMemoFirebase(() => {
        if (!user) return null;
        return collection(firestore, 'organizations', user.uid, 'studentAttendance');
    }, [firestore, user]);

    const { data: students, isLoading } = useCollection<StudentAttendance>(studentsAttendanceCollectionRef);

    const handleStatusChange = (studentId: string, newStatus: Status) => {
        if (!user) return;
        const docRef = doc(firestore, 'organizations', user.uid, 'studentAttendance', studentId);
        setDocumentNonBlocking(docRef, { status: newStatus }, { merge: true });
    }

    const getStats = () => {
        const total = students?.length || 0;
        const present = students?.filter(s => s.status === 'Present').length || 0;
        const absent = students?.filter(s => s.status === 'Absent').length || 0;
        const late = students?.filter(s => s.status === 'Late').length || 0;
        const unmarked = students?.filter(s => s.status === 'Unmarked').length || 0;
        return { total, present, absent, late, unmarked };
    }

    const stats = getStats();

    const statCards = [
        { title: 'Total', value: stats.total, color: 'bg-muted' },
        { title: 'Present', value: stats.present, color: 'bg-green-100 dark:bg-green-900/50' },
        { title: 'Absent', value: stats.absent, color: 'bg-red-100 dark:bg-red-900/50' },
        { title: 'Late', value: stats.late, color: 'bg-yellow-100 dark:bg-yellow-900/50' },
        { title: 'Unmarked', value: stats.unmarked, color: 'bg-blue-100 dark:bg-blue-900/50' },
    ];
    
    const filteredStudents = students?.filter(s => filter === 'All' || s.status === filter) || [];

  return (
    <div className="space-y-6">
      <p className="text-muted-foreground">Mark and manage attendance records</p>
      
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {statCards.map(stat => (
            <Card key={stat.title} className={cn('p-4 text-center', stat.color)}>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm font-medium">{stat.title}</p>
            </Card>
        ))}
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4 justify-between mb-4">
            <div className="relative w-full md:w-1/3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search students..." className="pl-10" />
            </div>
            <div className="w-full md:w-auto">
              <Select onValueChange={setFilter} defaultValue="All">
                <SelectTrigger className="w-full md:w-[180px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Status</SelectItem>
                  <SelectItem value="Present">Present</SelectItem>
                  <SelectItem value="Absent">Absent</SelectItem>
                  <SelectItem value="Late">Late</SelectItem>
                  <SelectItem value="Unmarked">Unmarked</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ROLL NO</TableHead>
                  <TableHead>NAME</TableHead>
                  <TableHead>CLASS</TableHead>
                  <TableHead>STATUS</TableHead>
                  <TableHead className="text-right">ACTIONS</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && <TableRow><TableCell colSpan={5} className="text-center">Loading...</TableCell></TableRow>}
                {!isLoading && filteredStudents.length > 0 ? filteredStudents.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell>{student.rollNo}</TableCell>
                    <TableCell className="font-medium">{student.name}</TableCell>
                    <TableCell>{student.class}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          student.status === 'Present' ? 'default'
                          : student.status === 'Absent' ? 'destructive'
                          : student.status === 'Late' ? 'secondary'
                          : 'outline'
                        }
                        className={cn({
                            'bg-green-500/20 text-green-700 border-green-500/20 dark:bg-green-500/20 dark:text-green-300': student.status === 'Present',
                            'bg-red-500/20 text-red-700 border-red-500/20 dark:bg-red-500/20 dark:text-red-300': student.status === 'Absent',
                            'bg-yellow-500/20 text-yellow-700 border-yellow-500/20 dark:bg-yellow-500/20 dark:text-yellow-300': student.status === 'Late',
                        })}
                      >
                        {student.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                        <div className="inline-flex rounded-md border">
                            <Button variant="ghost" size="icon" className={cn('h-8 w-8 rounded-r-none', student.status === 'Present' && 'bg-green-500/20 hover:bg-green-500/30')} onClick={() => handleStatusChange(student.id, 'Present')}>
                                <Check className="h-4 w-4" />
                            </Button>
                             <Button variant="ghost" size="icon" className={cn('h-8 w-8 rounded-none border-x', student.status === 'Late' && 'bg-yellow-500/20 hover:bg-yellow-500/30')} onClick={() => handleStatusChange(student.id, 'Late')}>
                                <span className="font-bold">L</span>
                            </Button>
                            <Button variant="ghost" size="icon" className={cn('h-8 w-8 rounded-l-none', student.status === 'Absent' && 'bg-red-500/20 hover:bg-red-500/30')} onClick={() => handleStatusChange(student.id, 'Absent')}>
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                    </TableCell>
                  </TableRow>
                )) : (
                    <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground">
                            No students to mark.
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
