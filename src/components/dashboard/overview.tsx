'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Briefcase, TrendingUp, CalendarDays, UserCheck, UserX } from 'lucide-react';
import Link from 'next/link';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';

const quickActions = [
    { title: 'Mark Student Attendance', description: 'Record today\'s student attendance.', icon: Users, href: '/dashboard/mark-student' },
    { title: 'Mark Employee Attendance', description: 'Record today\'s employee attendance.', icon: Briefcase, href: '#' },
    { title: 'View Reports', description: 'Access attendance insights.', icon: TrendingUp, href: '/dashboard/reports' },
]

export default function Overview() {
    const firestore = useFirestore();
    const { user } = useUser();
    
    const studentsCollection = useMemoFirebase(() => {
        if (!user) return null;
        return collection(firestore, 'organizations', user.uid, 'students');
    }, [firestore, user]);
    const { data: students } = useCollection(studentsCollection);

    const employeesCollection = useMemoFirebase(() => {
        if (!user) return null;
        return collection(firestore, 'organizations', user.uid, 'employees');
    }, [firestore, user]);
    const { data: employees } = useCollection(employeesCollection);

    const stats = [
        { title: 'Total Students', value: students?.length || '0', icon: Users, change: '0 present today', changeColor: 'text-muted-foreground' },
        { title: 'Student Attendance', value: '0%', icon: TrendingUp, change: "Today's rate", changeColor: 'text-muted-foreground' },
        { title: 'Total Employees', value: employees?.length || '0', icon: Briefcase, change: '0 present today', changeColor: 'text-muted-foreground' },
        { title: 'Employee Attendance', value: '0%', icon: CalendarDays, change: "Today's rate", changeColor: 'text-muted-foreground' },
    ];
    
    const recentActivity: { name: string; action: string; time: string; icon: React.ElementType; color: string }[] = [
    ]

  return (
    <>
      <p className="text-muted-foreground text-sm mb-4">
        Saturday, December 6, 2025
      </p>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className={`text-xs ${stat.changeColor}`}>{stat.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 mt-8">
        <Card className="lg:col-span-2">
            <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-6">
                    {recentActivity.length > 0 ? recentActivity.map((activity, index) => {
                        const Icon = activity.icon;
                        return (
                             <div key={index} className="flex items-start gap-4">
                                <div className={`p-2 rounded-full bg-muted`}>
                                    <Icon className={`h-6 w-6 ${activity.color}`} />
                                </div>
                                <div className="flex-1">
                                    <p><span className="font-semibold">{activity.name}</span> {activity.action}</p>
                                    <p className="text-sm text-muted-foreground">{activity.time}</p>
                                </div>
                            </div>
                        )
                    }) : <p className="text-muted-foreground">No recent activity.</p>}
                </div>
            </CardContent>
        </Card>

        <div className="space-y-4 lg:col-span-1">
             {quickActions.map(action => {
                 const Icon = action.icon;
                 return (
                    <Link href={action.href} key={action.title}>
                        <Card className="hover:bg-muted/50 cursor-pointer">
                            <CardHeader className="flex flex-row items-center gap-4">
                                <div className="p-3 rounded-full bg-primary/10">
                                    <Icon className="h-6 w-6 text-primary" />
                                </div>
                                <div>
                                    <CardTitle className="text-lg">{action.title}</CardTitle>
                                    <p className="text-sm text-muted-foreground">{action.description}</p>
                                </div>
                            </CardHeader>
                        </Card>
                    </Link>
                 )
             })}
        </div>
      </div>
    </>
  );
}
