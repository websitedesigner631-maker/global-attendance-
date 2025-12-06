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
import { Badge } from '@/components/ui/badge';
import { Search, Plus, Edit, Trash2, Users, UserCheck, Shield, Sigma, Key } from 'lucide-react';

const teachersData = [
  {
    name: 'Dr. Robert Anderson',
    email: 'r.anderson@school.com',
    subjects: ['Mathematics', 'Statistics'],
    classes: ['10-A', '10-B', '11-A'],
    role: 'Admin',
    status: 'Active',
  },
  {
    name: 'Prof. Linda Taylor',
    email: 'l.taylor@school.com',
    subjects: ['English Literature'],
    classes: ['10-A', '10-C'],
    role: 'Teacher',
    status: 'Active',
  },
  {
    name: 'Mr. James White',
    email: 'j.white@school.com',
    subjects: ['Physics', 'Chemistry'],
    classes: ['11-B'],
    role: 'Teacher',
    status: 'Active',
  },
];

const stats = [
    { title: 'Total Teachers', value: '3', icon: Users },
    { title: 'Active', value: '3', icon: UserCheck },
    { title: 'Admins', value: '1', icon: Shield },
    { title: 'Filtered Results', value: '3', icon: Sigma },
]

export default function ManageTeachers() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold">Manage Teachers</h1>
          <p className="text-muted-foreground">
            Manage teacher accounts and permissions (3/5 accounts)
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" /> Add Teacher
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
                    {teachersData.map((teacher) => (
                    <TableRow key={teacher.email}>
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
                            <Badge variant={teacher.status === 'Active' ? 'default' : 'destructive'} className="bg-green-500/20 text-green-700 border-green-500/20 dark:bg-green-500/20 dark:text-green-300">
                                {teacher.status}
                            </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                            <Button variant="ghost" size="icon">
                                <Edit className="h-4 w-4" />
                            </Button>
                             <Button variant="ghost" size="icon">
                                <Key className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </TableCell>
                    </TableRow>
                    ))}
                </TableBody>
                </Table>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
