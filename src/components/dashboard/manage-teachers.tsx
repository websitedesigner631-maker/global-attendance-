'use client';
import { useState } from 'react';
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
import { Search, Plus, Edit, Trash2, Users, UserCheck, Shield, Sigma, Key, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const initialTeachersData = [
  {
    name: 'Dr. Robert Anderson',
    email: 'r.anderson@school.com',
    phone: '555-0101',
    subjects: ['Mathematics', 'Statistics'],
    classes: ['10-A', '10-B', '11-A'],
    role: 'Admin',
    status: 'Active',
  },
  {
    name: 'Prof. Linda Taylor',
    email: 'l.taylor@school.com',
    phone: '555-0103',
    subjects: ['English Literature'],
    classes: ['10-A', '10-C'],
    role: 'Teacher',
    status: 'Active',
  },
  {
    name: 'Mr. James White',
    email: 'j.white@school.com',
    phone: '555-0105',
    subjects: ['Physics', 'Chemistry'],
    classes: ['11-B'],
    role: 'Teacher',
    status: 'Active',
  },
  {
    name: 'Raghab Barik',
    email: 'rraghababrik@gmail.com',
    phone: '07205376243',
    subjects: ['math'],
    classes: ['10-A'],
    role: 'Admin',
    status: 'Active',
  },
];

type Teacher = typeof initialTeachersData[0];

const stats = [
    { title: 'Total Teachers', value: '4', icon: Users },
    { title: 'Active', value: '4', icon: UserCheck },
    { title: 'Admins', value: '2', icon: Shield },
    { title: 'Filtered Results', value: '4', icon: Sigma },
]

export default function ManageTeachers() {
  const [teachersData, setTeachersData] = useState(initialTeachersData);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);

  const handleEditClick = (teacher: Teacher) => {
    setSelectedTeacher(teacher);
    setIsEditDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold">Manage Teachers</h1>
          <p className="text-muted-foreground">
            Manage teacher accounts and permissions (4/5 accounts)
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
                            <Button variant="ghost" size="icon" onClick={() => handleEditClick(teacher)}>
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

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[625px]">
          <DialogHeader>
            <DialogTitle>Edit Teacher</DialogTitle>
            <DialogClose asChild>
                <button className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
                    <X className="h-4 w-4" />
                    <span className="sr-only">Close</span>
                </button>
            </DialogClose>
          </DialogHeader>
          {selectedTeacher && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="full-name">Full Name *</Label>
                  <Input id="full-name" defaultValue={selectedTeacher.name} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input id="email" type="email" defaultValue={selectedTeacher.email} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" defaultValue={selectedTeacher.phone} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role">Role *</Label>
                  <Select defaultValue={selectedTeacher.role}>
                    <SelectTrigger id="role">
                      <SelectValue placeholder="Select a role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Teacher">Teacher</SelectItem>
                      <SelectItem value="Admin">Admin</SelectItem>
                      <SelectItem value="Viewer">Viewer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="subjects">Subjects (comma-separated)</Label>
                <Input id="subjects" defaultValue={selectedTeacher.subjects.join(', ')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="classes">Classes (comma-separated)</Label>
                <Input id="classes" defaultValue={selectedTeacher.classes.join(', ')} />
              </div>
            </div>
          )}
          <DialogFooter>
            <DialogClose asChild>
                <Button type="button" variant="outline">
                    Cancel
                </Button>
            </DialogClose>
            <Button type="submit">Update Teacher</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
