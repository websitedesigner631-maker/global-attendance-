'use client';
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Search, Filter, Check, X, Plus, FileText, BarChart3, Download, Edit, Trash2, Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCollection, useFirestore, useUser, useMemoFirebase, useDoc } from '@/firebase';
import { collection, doc, getDocs, writeBatch } from 'firebase/firestore';
import { addDocumentNonBlocking, setDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { identifyAttendanceIssues, AttendanceIssueIdentifierOutput } from '@/ai/flows/attendance-issue-identifier';
import { generateAttendanceSummary, GenerateAttendanceSummaryOutput } from '@/ai/flows/generate-attendance-summary';
import Link from 'next/link';


type Status = 'Present' | 'Absent' | 'Late' | 'Unmarked';
type Student = { id: string; rollNo: string; name: string; class: string; };
type StudentAttendance = Student & { status: Status };

const studentSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  rollNo: z.string().min(1, 'Roll number is required'),
});

export default function MarkStudentAttendance({ departmentId, yearId, classId, className }: { departmentId: string; yearId: string; classId: string; className: string; }) {
    const { toast } = useToast();
    const firestore = useFirestore();
    const { user } = useUser();
    const [filter, setFilter] = useState('All');
    const [date, setDate] = useState<Date | undefined>(new Date());
    const [isAddStudentDialogOpen, setIsAddStudentDialogOpen] = useState(false);
    const [isEditStudentDialogOpen, setIsEditStudentDialogOpen] = useState(false);
    const [isDeleteStudentDialogOpen, setIsDeleteStudentDialogOpen] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState<StudentAttendance | null>(null);
    const [isSummaryDialogOpen, setIsSummaryDialogOpen] = useState(false);
    const [isIssuesDialogOpen, setIsIssuesDialogOpen] = useState(false);
    const [summary, setSummary] = useState<GenerateAttendanceSummaryOutput | null>(null);
    const [issues, setIssues] = useState<AttendanceIssueIdentifierOutput | null>(null);
    const [isAiLoading, setIsAiLoading] = useState(false);
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);
    const [tempDate, setTempDate] = useState<Date | undefined>(new Date());

    const [attendanceData, setAttendanceData] = useState<StudentAttendance[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const studentsCollectionRef = useMemoFirebase(() => {
        if (!user) return null;
        return collection(firestore, 'organizations', user.uid, 'departments', departmentId, 'years', yearId, 'classes', classId, 'students');
    }, [firestore, user, departmentId, yearId, classId]);

    const dateString = date ? format(date, 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd');
    const attendanceForDateRef = useMemoFirebase(() => {
        if (!user) return null;
        return doc(firestore, 'organizations', user.uid, 'studentAttendance', dateString);
    }, [firestore, user, dateString]);

    useEffect(() => {
        const fetchAttendance = async () => {
            if (!studentsCollectionRef || !dateString) return;
            setIsLoading(true);

            try {
                // 1. Get all students for the class
                const studentsSnapshot = await getDocs(studentsCollectionRef);
                const allStudents = studentsSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Student));

                // 2. Get attendance for the selected date
                const attendanceDocRef = doc(firestore, 'organizations', user!.uid, 'studentAttendance', `${classId}_${dateString}`);
                const attendanceSnapshot = await getDocs(collection(attendanceDocRef, 'records'));

                const attendanceMap = new Map<string, Status>();
                attendanceSnapshot.forEach(doc => {
                    attendanceMap.set(doc.id, doc.data().status);
                });

                // 3. Combine student list with attendance status
                const combinedData = allStudents.map(student => ({
                    ...student,
                    status: attendanceMap.get(student.id) || 'Unmarked'
                }));
                
                setAttendanceData(combinedData);
            } catch (error) {
                console.error("Error fetching attendance: ", error);
                toast({ variant: "destructive", title: "Error fetching data" });
            } finally {
                setIsLoading(false);
            }
        };

        fetchAttendance();
    }, [studentsCollectionRef, dateString, firestore, user, classId, toast]);

    const form = useForm<z.infer<typeof studentSchema>>({
      resolver: zodResolver(studentSchema),
      defaultValues: {
        name: '',
        rollNo: '',
      },
    });

    const handleStatusChange = async (studentId: string, newStatus: Status) => {
        if (!user || !dateString) return;
        
        try {
            const attendanceDocRef = doc(firestore, 'organizations', user.uid, 'studentAttendance', `${classId}_${dateString}`, 'records', studentId);
            await setDocumentNonBlocking(attendanceDocRef, { status: newStatus }, { merge: true });

            setAttendanceData(prev => prev.map(s => s.id === studentId ? { ...s, status: newStatus } : s));

        } catch (error) {
            console.error("Error updating status: ", error);
            toast({ variant: 'destructive', title: 'Could not update status' });
        }
    }

    const onAddStudentSubmit = (values: z.infer<typeof studentSchema>) => {
      if (!studentsCollectionRef) return;
      
      addDocumentNonBlocking(studentsCollectionRef, {
        ...values,
        class: className
      }).then(newDocRef => {
          if (newDocRef) {
            const newStudent = { id: newDocRef.id, ...values, class: className, status: 'Unmarked' as Status };
            setAttendanceData(prev => [...prev, newStudent]);
          }
      });
      
      toast({
        title: 'Student Added',
        description: `${values.name} has been added to the attendance sheet.`,
      });
      
      form.reset();
      setIsAddStudentDialogOpen(false);
    };

    const handleEditStudentClick = (student: StudentAttendance) => {
        setSelectedStudent(student);
        form.reset({
            name: student.name,
            rollNo: student.rollNo,
        });
        setIsEditStudentDialogOpen(true);
    };

    const onEditStudentSubmit = (values: z.infer<typeof studentSchema>) => {
        if (!user || !selectedStudent) return;
        const docRef = doc(firestore, 'organizations', user.uid, 'departments', departmentId, 'years', yearId, 'classes', classId, 'students', selectedStudent.id);
        setDocumentNonBlocking(docRef, values, { merge: true });
        setAttendanceData(prev => prev.map(s => s.id === selectedStudent.id ? { ...s, ...values } : s));
        toast({
            title: 'Student Updated',
            description: `${values.name}'s information has been updated.`,
        });
        setIsEditStudentDialogOpen(false);
        setSelectedStudent(null);
    };

    const handleDeleteStudentClick = (student: StudentAttendance) => {
        setSelectedStudent(student);
        setIsDeleteStudentDialogOpen(true);
    };

    const handleDeleteStudentConfirm = () => {
        if (!user || !selectedStudent) return;
        const docRef = doc(firestore, 'organizations', user.uid, 'departments', departmentId, 'years', yearId, 'classes', classId, 'students', selectedStudent.id);
        deleteDocumentNonBlocking(docRef);
        setAttendanceData(prev => prev.filter(s => s.id !== selectedStudent.id));
        toast({
            title: 'Student Deleted',
            description: `${selectedStudent.name} has been removed.`,
            variant: 'destructive',
        });
        setIsDeleteStudentDialogOpen(false);
        setSelectedStudent(null);
    };

    const handleGenerateSummary = async () => {
        if (!attendanceData || attendanceData.length === 0) {
            toast({ variant: 'destructive', title: 'No data to summarize' });
            return;
        }
        setIsAiLoading(true);
        setIsSummaryDialogOpen(true);
        try {
            const summaryResult = await generateAttendanceSummary({
                attendanceData: JSON.stringify(attendanceData),
                className: className,
                teacherName: 'The Teacher'
            });
            setSummary(summaryResult);
        } catch (e) {
            toast({ variant: 'destructive', title: 'Error generating summary' });
            setIsSummaryDialogOpen(false);
        } finally {
            setIsAiLoading(false);
        }
    }
    
    const handleIdentifyIssues = async () => {
        if (!attendanceData || attendanceData.length === 0) {
            toast({ variant: 'destructive', title: 'No data for analysis' });
            return;
        }
        setIsAiLoading(true);
        setIsIssuesDialogOpen(true);
        try {
            const issuesResult = await identifyAttendanceIssues({ attendanceData: JSON.stringify(attendanceData) });
            setIssues(issuesResult);
        } catch (e) {
            toast({ variant: 'destructive', title: 'Error identifying issues' });
            setIsIssuesDialogOpen(false);
        } finally {
            setIsAiLoading(false);
        }
    }
    
    const handleSetDate = () => {
        setDate(tempDate);
        setIsCalendarOpen(false);
    }

    const getStats = () => {
        const total = attendanceData?.length || 0;
        const present = attendanceData?.filter(s => s.status === 'Present').length || 0;
        const absent = attendanceData?.filter(s => s.status === 'Absent').length || 0;
        const late = attendanceData?.filter(s => s.status === 'Late').length || 0;
        const unmarked = attendanceData?.filter(s => s.status === 'Unmarked').length || 0;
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
    
    const filteredStudents = attendanceData?.filter(s => filter === 'All' || s.status === filter) || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <p className="text-muted-foreground">Mark and manage attendance records for {decodeURIComponent(className)}</p>
        </div>
        <div className="flex items-center gap-2">
            <Button variant="outline" asChild>
                <Link href="/dashboard/analytics">
                    <BarChart3 className="mr-2 h-4 w-4" /> Analytics
                </Link>
            </Button>
            <Button variant="outline" asChild>
                <Link href="/dashboard/reports">
                    <FileText className="mr-2 h-4 w-4" /> Reports
                </Link>
            </Button>
            <Button variant="outline" asChild>
                <Link href="/dashboard/export">
                    <Download className="mr-2 h-4 w-4" /> Export Data
                </Link>
            </Button>
            <Button variant="outline" onClick={handleGenerateSummary}><FileText className="mr-2 h-4 w-4" /> Gen. Summary</Button>
            <Button onClick={() => setIsAddStudentDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Student
            </Button>
        </div>
      </div>
      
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
            <div className="flex items-center gap-2">
                <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                    <PopoverTrigger asChild>
                    <Button
                        variant={'outline'}
                        className={cn(
                        'w-full md:w-[240px] justify-start text-left font-normal',
                        !date && 'text-muted-foreground'
                        )}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {date ? format(date, 'PPP') : <span>Pick a date</span>}
                    </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                        mode="single"
                        selected={tempDate}
                        onSelect={setTempDate}
                        initialFocus
                    />
                    <div className="p-2 border-t flex justify-end">
                        <Button onClick={handleSetDate} size="sm">Set</Button>
                    </div>
                    </PopoverContent>
                </Popover>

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
                    <TableCell className="text-right space-x-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEditStudentClick(student)}>
                            <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => handleDeleteStudentClick(student)}>
                            <Trash2 className="h-4 w-4" />
                        </Button>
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
                        <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                            No students to mark. Click "Add Student" to begin.
                        </TableCell>
                    </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      
      {/* Add Student Dialog */}
      <Dialog open={isAddStudentDialogOpen} onOpenChange={setIsAddStudentDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onAddStudentSubmit)}>
              <DialogHeader>
                <DialogTitle>Add New Student</DialogTitle>
                <DialogClose asChild>
                  <button className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
                    <X className="h-4 w-4" />
                    <span className="sr-only">Close</span>
                  </button>
                </DialogClose>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="e.g. John Doe" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="rollNo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Roll Number</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="e.g. 101" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline" onClick={() => form.reset()}>
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit">Add Student</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Edit Student Dialog */}
      <Dialog open={isEditStudentDialogOpen} onOpenChange={setIsEditStudentDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onEditStudentSubmit)}>
              <DialogHeader>
                <DialogTitle>Edit Student</DialogTitle>
                <DialogDescription>Update the details for {selectedStudent?.name}.</DialogDescription>
                <DialogClose asChild>
                  <button className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
                    <X className="h-4 w-4" />
                    <span className="sr-only">Close</span>
                  </button>
                </DialogClose>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="rollNo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Roll Number</FormLabel>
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
                <Button type="submit">Save Changes</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete Student Dialog */}
      <Dialog open={isDeleteStudentDialogOpen} onOpenChange={setIsDeleteStudentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Are you sure?</DialogTitle>
            <DialogDescription>
              This will permanently delete the student <strong>{selectedStudent?.name}</strong> and all their associated data. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button variant="destructive" onClick={handleDeleteStudentConfirm}>
              Delete Student
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>


      {/* Summary Dialog */}
        <Dialog open={isSummaryDialogOpen} onOpenChange={setIsSummaryDialogOpen}>
            <DialogContent className="sm:max-w-md">
            <DialogHeader>
                <DialogTitle>Attendance Summary</DialogTitle>
                 <DialogDescription>
                    AI-generated summary for {className}.
                </DialogDescription>
            </DialogHeader>
            <div className="py-4">
                {isAiLoading && <p>Generating summary...</p>}
                {summary && <p className="text-sm text-muted-foreground">{summary.summary}</p>}
            </div>
            <DialogFooter>
                <Button variant="outline" onClick={() => setIsSummaryDialogOpen(false)}>Close</Button>
            </DialogFooter>
            </DialogContent>
        </Dialog>

        {/* Issues Dialog */}
        <Dialog open={isIssuesDialogOpen} onOpenChange={setIsIssuesDialogOpen}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Attendance Issues Identified</DialogTitle>
                     <DialogDescription>
                        The following potential issues were found by the AI analysis.
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4 max-h-[60vh] overflow-y-auto">
                    {isAiLoading && <p>Identifying issues...</p>}
                    {issues && issues.studentsWithIssues.length > 0 ? (
                        <div className="space-y-4">
                            {issues.studentsWithIssues.map(issue => {
                                const student = attendanceData?.find(s => s.id === issue.studentId);
                                return (
                                    <Card key={issue.studentId}>
                                        <CardHeader>
                                            <CardTitle className="text-base">{student?.name || issue.studentId}</CardTitle>
                                            <CardDescription>{issue.issue}</CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <p className="text-sm text-muted-foreground">{issue.details}</p>
                                        </CardContent>
                                    </Card>
                                )
                            })}
                        </div>
                    ) : (
                        !isAiLoading && <p>No significant issues found.</p>
                    )}
                </div>
                 <DialogFooter>
                    <Button variant="outline" onClick={() => setIsIssuesDialogOpen(false)}>Close</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    </div>
  );
}
