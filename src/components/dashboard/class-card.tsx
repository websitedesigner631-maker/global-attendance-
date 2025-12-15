'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, Users, ArrowRight, User, Book, Edit, Mail } from 'lucide-react';
import Link from 'next/link';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';
import type { WithIdAndPath } from '@/firebase/firestore/use-collection';

type Class = {
  id: string;
  name: string;
  teacherName: string;
  teacherEmail: string;
  subject: string;
  organizationId: string;
  password?: string;
};

type Student = {
  id: string;
  name: string;
  rollNo: string;
  class: string;
};

type ClassCardProps = {
    classData: WithIdAndPath<Class>;
    departmentId: string;
    yearId: string;
    onEdit: () => void;
};

export function ClassCard({ classData, departmentId, yearId, onEdit }: ClassCardProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();

  const studentsCollectionRef = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, 'organizations', user.uid, 'departments', departmentId, 'years', yearId, 'classes', classData.id, 'students');
  }, [firestore, user, departmentId, yearId, classData.id]);

  const { data: students } = useCollection<Student>(studentsCollectionRef);

  const handleDeleteClass = (classId: string) => {
    if (!user) return;
    const docRef = doc(firestore, 'organizations', user.uid, 'departments', departmentId, 'years', yearId, 'classes', classId);
    deleteDocumentNonBlocking(docRef);
    toast({
        title: 'Section Removed',
        description: 'The section has been successfully removed.',
        variant: 'destructive'
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{classData.name}</CardTitle>
        <CardDescription className="flex items-center text-sm pt-1">
          <User className="mr-2 h-4 w-4" />
          {classData.teacherName}
        </CardDescription>
        <CardDescription className="flex items-center text-sm pt-1">
          <Mail className="mr-2 h-4 w-4" />
          {classData.teacherEmail}
        </CardDescription>
        <CardDescription className="flex items-center text-sm pt-1">
          <Book className="mr-2 h-4 w-4" />
          {classData.subject}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-between">
        <div className='flex items-center text-muted-foreground text-sm'>
          <Users className="mr-2 h-4 w-4" />
          <span>{students ? students.length : '...'} Student{students && students.length !== 1 ? 's' : ''}</span>
        </div>
        <div>
          <Button variant="ghost" size="icon" onClick={onEdit}>
            <Edit className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDeleteClass(classData.id)}>
            <Trash2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" asChild>
            <Link href={`/dashboard/manage-departments/${departmentId}/${yearId}/${classData.id}/attendance`}>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
