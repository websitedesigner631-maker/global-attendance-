'use client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  PlusCircle,
  Clock,
  BookOpen,
  Users,
  Building,
  Edit,
  Trash2,
} from 'lucide-react';

const scheduleData = [
  {
    time: '08:00 - 08:45',
    class: '10-A',
    subject: 'Mathematics',
    teacher: 'Dr. Anderson',
    room: 'Room 101',
  },
  {
    time: '08:45 - 09:30',
    class: '10-A',
    subject: 'English',
    teacher: 'Prof. Taylor',
    room: 'Room 102',
  },
  {
    time: '09:30 - 10:15',
    class: '10-A',
    subject: 'Physics',
    teacher: 'Mr. White',
    room: 'Room 103',
  },
  {
    time: '10:30 - 11:15',
    class: '10-A',
    subject: 'Chemistry',
    teacher: 'Ms. Moore',
    room: 'Room 104',
  },
  {
    time: '11:15 - 12:00',
    class: '10-A',
    subject: 'History',
    teacher: 'Dr. Harris',
    room: 'Room 105',
  },
];

const days = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export default function Schedule() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold">Schedule & Classes</h1>
          <p className="text-muted-foreground">
            Manage class schedules and timetables
          </p>
        </div>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Class
        </Button>
      </div>

      <div className="flex gap-2">
        {days.map((day, index) => (
          <Button key={day} variant={index === 0 ? 'default' : 'outline'}>
            {day}
          </Button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Classes Today
              </p>
              <p className="text-2xl font-bold">5</p>
            </div>
            <BookOpen className="h-8 w-8 text-muted-foreground" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Teachers
              </p>
              <p className="text-2xl font-bold">5</p>
            </div>
            <Users className="h-8 w-8 text-muted-foreground" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                First Class
              </p>
              <p className="text-2xl font-bold">08:00</p>
            </div>
            <Clock className="h-8 w-8 text-muted-foreground" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>TIME</TableHead>
              <TableHead>CLASS</TableHead>
              <TableHead>SUBJECT</TableHead>
              <TableHead>TEACHER</TableHead>
              <TableHead>ROOM</TableHead>
              <TableHead className="text-right">ACTIONS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {scheduleData.map((item, index) => (
              <TableRow key={index}>
                <TableCell className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  {item.time}
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{item.class}</Badge>
                </TableCell>
                <TableCell className="font-medium">{item.subject}</TableCell>
                <TableCell>{item.teacher}</TableCell>
                <TableCell>{item.room}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
