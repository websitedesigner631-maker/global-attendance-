'use client';
import { useState } from 'react';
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
  Clock,
  BookOpen,
  Users,
  Edit,
  Trash2,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, doc } from 'firebase/firestore';

type ScheduleItem = {
  id: string;
  time: string;
  class: string;
  subject: string;
  teacher: string;
  room: string;
};

const days = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export default function Schedule() {
  const { toast } = useToast();
  const [selectedDay, setSelectedDay] = useState('Monday');
  const firestore = useFirestore();
  const { user } = useUser();

  const scheduleCollectionRef = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, 'organizations', user.uid, 'schedules', selectedDay, 'items');
  }, [firestore, user, selectedDay]);

  const { data: scheduleData, isLoading } = useCollection<ScheduleItem>(scheduleCollectionRef);
  
  const handleDelete = (itemId: string) => {
    if (!user) return;
    const docRef = doc(firestore, 'organizations', user.uid, 'schedules', selectedDay, 'items', itemId);
    deleteDocumentNonBlocking(docRef);
    toast({
      title: 'Class Removed',
      variant: 'destructive',
    })
  }

  const firstClassTime = scheduleData && scheduleData.length > 0
    ? [...scheduleData].sort((a, b) => a.time.localeCompare(b.time))[0].time
    : '--:--';

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Schedule & Classes</h1>
          <p className="text-muted-foreground">
            Manage class schedules and timetables
          </p>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        {days.map((day) => (
          <Button
            key={day}
            variant={selectedDay === day ? 'default' : 'outline'}
            onClick={() => setSelectedDay(day)}
          >
            {day}
          </Button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Classes on {selectedDay}
              </p>
              <p className="text-2xl font-bold">{scheduleData?.length || 0}</p>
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
              <p className="text-2xl font-bold">{scheduleData ? new Set(scheduleData.map(s => s.teacher)).size : 0}</p>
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
              <p className="text-2xl font-bold">{firstClassTime}</p>
            </div>
            <Clock className="h-8 w-8 text-muted-foreground" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <div className="overflow-x-auto">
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
              {isLoading && <TableRow><TableCell colSpan={6} className="text-center">Loading schedule...</TableCell></TableRow>}
              {!isLoading && scheduleData && scheduleData.length > 0 ? scheduleData.map((item) => (
                <TableRow key={item.id}>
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
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(item.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              )) : (
                  <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                          No classes scheduled for {selectedDay}.
                      </TableCell>
                  </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
