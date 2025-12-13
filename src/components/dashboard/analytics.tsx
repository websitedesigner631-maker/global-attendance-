'use client';

import { useMemo, useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  TrendingUp,
  Users,
  CalendarClock,
  Clock,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  FileText
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, getDocs, Timestamp, collectionGroup, startAt, endAt, orderBy } from 'firebase/firestore';
import { subDays, format, eachDayOfInterval, startOfDay } from 'date-fns';
import { Button } from '../ui/button';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

type Student = {
    id: string;
    name: string;
    rollNo: string;
    class: string;
    status: 'Present' | 'Absent' | 'Late' | 'Unmarked';
    date?: Timestamp; // Assuming a date field exists for historical data
};


export default function Analytics() {
    const router = useRouter();
    const { user } = useUser();
    const firestore = useFirestore();
    const [selectedClass, setSelectedClass] = useState('all-classes');
    const [classList, setClassList] = useState<{id: string, name: string}[]>([]);

    const allStudentsQuery = useMemoFirebase(() => {
        if (!user) return null;
        
        const studentsCollectionGroup = collectionGroup(firestore, 'students');
        const organizationPath = `organizations/${user.uid}`;
        
        let q = query(
            studentsCollectionGroup,
            orderBy('__name__'),
            startAt(organizationPath),
            endAt(organizationPath + '\uf8ff')
        );

        if (selectedClass !== 'all-classes') {
            q = query(q, where('class', '==', selectedClass));
        }

        return q;
    }, [firestore, user, selectedClass]);

    const { data: students, isLoading } = useCollection<Student>(allStudentsQuery);
    
     useEffect(() => {
        if (!user || !firestore) return;
        
        const fetchClasses = async () => {
            const deptsSnapshot = await getDocs(collection(firestore, 'organizations', user.uid, 'departments'));
            let allDeptsClasses: {id: string, name: string}[] = [];

            for (const deptDoc of deptsSnapshot.docs) {
                const yearsSnapshot = await getDocs(collection(deptDoc.ref, 'years'));
                for (const yearDoc of yearsSnapshot.docs) {
                    const classesSnapshot = await getDocs(collection(yearDoc.ref, 'classes'));
                    const classes = classesSnapshot.docs.map(doc => ({ id: doc.id, name: doc.data().name }));
                    allDeptsClasses = [...allDeptsClasses, ...classes];
                }
            }
            const uniqueClasses = Array.from(new Map(allDeptsClasses.map(item => [item.name, item])).values());
            setClassList(uniqueClasses);
        };
        
        fetchClasses();

    }, [user, firestore]);
    
    const stats = useMemo(() => {
        if (!students || students.length === 0) {
            return [
              { title: 'Average Attendance', value: '0%', change: '', icon: TrendingUp },
              { title: 'Total Present', value: '0', change: '', icon: Users },
              { title: 'Total Absent', value: '0', change: '', icon: CalendarClock },
              { title: 'Late Arrivals', value: '0', change: '', icon: Clock },
            ];
        }

        const total = students.length;
        const present = students.filter(s => s.status === 'Present').length;
        const absent = students.filter(s => s.status === 'Absent').length;
        const late = students.filter(s => s.status === 'Late').length;
        const avgAttendance = total > 0 ? ((present + late) / total) * 100 : 0;

        return [
            { title: 'Average Attendance', value: `${avgAttendance.toFixed(0)}%`, change: '', icon: TrendingUp },
            { title: 'Total Present', value: present.toString(), change: '', icon: Users },
            { title: 'Total Absent', value: absent.toString(), change: '', icon: CalendarClock },
            { title: 'Late Arrivals', value: late.toString(), change: '', icon: Clock },
        ];
    }, [students]);

    const statusDistributionData = useMemo(() => {
        if (!students) return [];
        const present = students.filter(s => s.status === 'Present').length;
        const absent = students.filter(s => s.status === 'Absent').length;
        const late = students.filter(s => s.status === 'Late').length;
        const unmarked = students.filter(s => s.status === 'Unmarked').length;
        const total = students.length;

        if (total === 0) return [];
        
        return [
            { name: 'Present', value: Math.round((present / total) * 100), color: 'hsl(var(--chart-2))' },
            { name: 'Absent', value: Math.round((absent / total) * 100), color: 'hsl(var(--destructive))' },
            { name: 'Late', value: Math.round((late / total) * 100), color: 'hsl(var(--chart-4))' },
            { name: 'Unmarked', value: Math.round((unmarked / total) * 100), color: 'hsl(var(--muted))' },
        ].filter(item => item.value > 0);
    }, [students]);
    
    // Dummy data for other charts as we don't have historical data structure
    const weeklyAttendanceData = useMemo(() => {
        const today = new Date();
        const past7Days = eachDayOfInterval({ start: subDays(today, 6), end: today });
        if(!students) return [];
        if (students.length === 0) return past7Days.map(day => ({day: format(day, 'EEE'), students: 0, employees: 0}));

        return past7Days.map(day => {
            // This is a simulation. In a real app, you'd filter `students` by `s.date`
            const present = Math.floor(Math.random() * (students.length));
             return {
                day: format(day, 'EEE'),
                students: Math.round((present / students.length) * 100),
                employees: 0, // Placeholder
            }
        });
    }, [students]);

    const monthlyAttendanceData: any[] = [
        { month: 'Jan', rate: 88 }, { month: 'Feb', rate: 92 }, { month: 'Mar', rate: 95 },
        { month: 'Apr', rate: 91 }, { month: 'May', rate: 89 }, { month: 'Jun', rate: 93 },
    ];

    const classPerformanceData = useMemo(() => {
        if (!students) return [];

        const allClassNames = [...new Set(students.map(s => s.class))];

        return allClassNames.map(className => {
            const classStudents = students.filter(s => s.class === className);
            const presentOrLate = classStudents.filter(s => s.status === 'Present' || s.status === 'Late').length;
            const total = classStudents.length;
            return {
                name: className,
                attendance: total > 0 ? Math.round((presentOrLate / total) * 100) : 0,
            }
        });
    }, [students]);


  return (
    <div className="space-y-6">
       <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <div className="flex gap-2 mb-4">
            <Button variant="outline" onClick={() => router.back()}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
            <Button variant="outline" asChild>
                <Link href="/dashboard/reports">
                    <FileText className="mr-2 h-4 w-4" />
                    Reports
                </Link>
            </Button>
          </div>
          <h1 className="text-2xl font-semibold">Analytics Dashboard</h1>
          <p className="text-muted-foreground">
            Visualize attendance trends and insights for {selectedClass === 'all-classes' ? 'all students' : `${selectedClass}`}.
          </p>
        </div>
        <div className="flex items-center gap-2">
            <Select defaultValue="last-7-days">
                <SelectTrigger className="w-full md:w-[180px]">
                    <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="last-7-days">Last 7 Days</SelectItem>
                    <SelectItem value="last-30-days">Last 30 Days</SelectItem>
                    <SelectItem value="last-90-days">Last 90 Days</SelectItem>
                </SelectContent>
            </Select>
             <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger className="w-full md:w-[180px]">
                    <SelectValue placeholder="Select Class" />
                </SelectTrigger>
                <SelectContent>
                   <SelectItem value="all-classes">All Classes</SelectItem>
                   {classList.map(c => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}
                </SelectContent>
            </Select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
            const ChangeIcon = stat.change.startsWith('+') ? ArrowUp : stat.change.startsWith('-') ? ArrowDown : null;
            return (
              <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                  <stat.icon className="h-5 w-5 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{isLoading ? '...' : stat.value}</div>
                   {stat.change && <p className={`text-xs text-muted-foreground flex items-center gap-1`}>
                        {ChangeIcon && <ChangeIcon className="h-3 w-3"/>}
                        {stat.change}
                    </p>}
                </CardContent>
              </Card>
            )
        })}
      </div>

      <div className="grid gap-6 md:grid-cols-5">
        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle>Weekly Attendance Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}} className="h-[300px] w-full">
              <ResponsiveContainer>
                <LineChart data={weeklyAttendanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis unit="%" domain={[0, 100]} />
                  <Tooltip content={<ChartTooltipContent />} />
                  <Legend />
                  <Line type="monotone" dataKey="students" stroke="hsl(var(--primary))" name="Students" strokeWidth={2}/>
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Today's Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
             <ChartContainer config={{}} className="h-[300px] w-full">
                <ResponsiveContainer>
                    <PieChart>
                        <Tooltip content={<ChartTooltipContent nameKey="name" />} />
                        <Pie data={statusDistributionData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                            {statusDistributionData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Legend formatter={(value, entry) => <span className="text-muted-foreground">{value} ({entry.payload.value}%)</span>}/>
                    </PieChart>
                </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
          <Card>
              <CardHeader>
                  <CardTitle>Monthly Attendance Rate</CardTitle>
              </CardHeader>
              <CardContent>
                  <ChartContainer config={{}} className="h-[300px] w-full">
                      <ResponsiveContainer>
                          <BarChart data={monthlyAttendanceData}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="month" />
                              <YAxis unit="%" />
                              <Tooltip content={<ChartTooltipContent />} />
                              <Bar dataKey="rate" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                          </BarChart>
                      </ResponsiveContainer>
                  </ChartContainer>
              </CardContent>
          </Card>
           <Card>
              <CardHeader>
                  <CardTitle>Class Performance</CardTitle>
              </CardHeader>
              <CardContent>
                  <ChartContainer config={{}} className="h-[300px] w-full">
                      <ResponsiveContainer>
                          <BarChart data={classPerformanceData} layout="vertical">
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis type="number" unit="%" domain={[0, 100]}/>
                              <YAxis type="category" dataKey="name" width={80} />
                              <Tooltip content={<ChartTooltipContent />} />
                              <Bar dataKey="attendance" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                          </BarChart>
                      </ResponsiveContainer>
                  </ChartContainer>
              </CardContent>
          </Card>
      </div>
    </div>
  );
}

    