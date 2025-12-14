'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import {
  Calendar,
  Filter,
  FileText,
  Download,
  ArrowLeft,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore } from '@/firebase';
import { collectionGroup, getDocs, query, where, doc, getDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { format, subDays, startOfDay, parse } from 'date-fns';

type DateRange = 'Last 1 Day' | 'Last 2 Days' | 'Last 3 Days' | 'Last 7 Days' | 'All History';
type DataType = 'Students Only';
type ExportFormat = 'CSV' | 'Excel' | 'PDF';

const dateRangeOptions: DateRange[] = [
  'Last 1 Day',
  'Last 2 Days',
  'Last 3 Days',
  'Last 7 Days',
  'All History',
];
const dataTypeOptions: DataType[] = ['Students Only'];
const formatOptions: { name: ExportFormat; description: string }[] = [
  { name: 'CSV', description: 'Comma-separated values' },
  { name: 'Excel', description: 'Microsoft Excel file' },
  { name: 'PDF', description: 'Portable document' },
];

const recentExports: {
    filename: string;
    date: string;
    records: number;
    size: string;
}[] = [];

type AttendanceRecord = {
  status: string;
  organizationId: string;
  studentName?: string;
  studentRollNo?: string;
  className?: string;
  date?: string;
  path?: string; // For debugging/extraction
};

export default function ExportData() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [dateRange, setDateRange] = useState<DateRange>('Last 1 Day');
  const [dataType, setDataType] = useState<DataType>('Students Only');
  const [exportFormat, setExportFormat] = useState<ExportFormat>('CSV');
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    if (!user || !firestore || isUserLoading) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'User not logged in or could not connect to the database. Please try again.',
      });
      return;
    }
    if (exportFormat !== 'CSV') {
        toast({
            variant: 'destructive',
            title: 'Not Implemented',
            description: 'Only CSV export is currently supported.',
        });
        return;
    }

    setIsExporting(true);

    try {
      const days = {
        'Last 1 Day': 1,
        'Last 2 Days': 2,
        'Last 3 Days': 3,
        'Last 7 Days': 7,
      }[dateRange] || 0;

      const endDate = new Date();
      const startDate = dateRange === 'All History' ? new Date(0) : startOfDay(subDays(endDate, days - 1));
      
      const recordsCollectionGroup = collectionGroup(firestore, 'records');
      const q = query(recordsCollectionGroup, where('organizationId', '==', user.uid));

      const querySnapshot = await getDocs(q);

      const dataToExport: any[] = [];
      const studentCache = new Map<string, any>();
      const classCache = new Map<string, any>();

      for (const recordDoc of querySnapshot.docs) {
          const pathSegments = recordDoc.ref.path.split('/');
          if (pathSegments.length < 6) continue;

          const attendanceDocId = pathSegments[3];
          const dateStr = attendanceDocId.substring(attendanceDocId.lastIndexOf('_') + 1);
          
          if (dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
              const recordDate = parse(dateStr, 'yyyy-MM-dd', new Date());

              if (recordDate >= startDate && recordDate <= endDate) {
                const studentId = pathSegments[5];
                const orgId = pathSegments[1];
                const deptId = pathSegments[3];
                const yearId = pathSegments[5];
                const classId = attendanceDocId.substring(0, attendanceDocId.lastIndexOf('_'));
                
                let studentData = studentCache.get(studentId);
                if (!studentData) {
                    const studentRef = doc(firestore, 'organizations', orgId, 'departments', deptId, 'years', yearId, 'classes', classId, 'students', studentId);
                    const studentSnap = await getDoc(studentRef);
                    if(studentSnap.exists()){
                        studentData = studentSnap.data();
                        studentCache.set(studentId, studentData);
                    }
                }

                let classData = classCache.get(classId);
                 if (!classData) {
                    const classRef = doc(firestore, 'organizations', orgId, 'departments', deptId, 'years', yearId, 'classes', classId);
                    const classSnap = await getDoc(classRef);
                    if(classSnap.exists()){
                        classData = classSnap.data();
                        classCache.set(classId, classData);
                    }
                }

                dataToExport.push({
                    date: dateStr,
                    className: classData?.name || 'N/A',
                    studentRollNo: studentData?.rollNo || 'N/A',
                    studentName: studentData?.name || 'N/A',
                    status: recordDoc.data().status,
                });
              }
          }
      };
      
      if (dataToExport.length === 0) {
        toast({ title: 'No Data', description: 'No attendance records found for the selected range.' });
        setIsExporting(false);
        return;
      }
      
      // Basic CSV generation
      const headers = ['Date', 'Class Name', 'Roll No', 'Student Name', 'Status'];
      const csvContent = [
        headers.join(','),
        ...dataToExport.map(item => 
            [item.date, item.className, item.studentRollNo, item.studentName, item.status].join(',')
        )
      ].join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', 'attendance.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast({
        title: 'Export Successful',
        description: `${dataToExport.length} records exported to attendance.csv`,
      });

    } catch (error) {
        console.error("Export error:", error);
        toast({
            variant: 'destructive',
            title: 'Export Failed',
            description: 'An error occurred while exporting data. Check permissions.',
        });
    } finally {
        setIsExporting(false);
    }
  };
  
  const getDays = () => {
      switch(dateRange) {
          case 'Last 1 Day': return '1 day(s)';
          case 'Last 2 Days': return '2 day(s)';
          case 'Last 3 Days': return '3 day(s)';
          case 'Last 7 Days': return '7 day(s)';
          case 'All History': return 'All History';
      }
  }
   const getDataType = () => {
      switch(dataType) {
          case 'Students Only': return 'Students';
      }
  }


  return (
    <div className="space-y-6 max-w-4xl mx-auto">
       <div className="flex flex-col md:flex-row justify-between md:items-start gap-4">
        <div>
            <div className="mb-4">
                <Button variant="outline" onClick={() => router.back()}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back
                </Button>
            </div>
            <h1 className="text-2xl font-semibold">Export Data</h1>
            <p className="text-muted-foreground">
            Download attendance records for analysis
            </p>
        </div>
      </div>
      
      <Card>
        <CardContent className="p-6">
          <h2 className="text-lg font-semibold mb-6">Export Settings</h2>
          <div className="space-y-8">
            {/* Date Range Selection */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                Select Date Range
              </div>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {dateRangeOptions.map((option) => (
                  <Button
                    key={option}
                    variant={dateRange === option ? 'default' : 'outline'}
                    onClick={() => setDateRange(option)}
                    className="w-full"
                    disabled={isExporting}
                  >
                    {option}
                  </Button>
                ))}
              </div>
            </div>

            {/* Export Format Selection */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium">
                <FileText className="h-4 w-4 text-muted-foreground" />
                Export Format
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {formatOptions.map((option) => (
                  <Card
                    key={option.name}
                    className={cn(
                      'p-4 cursor-pointer hover:border-primary',
                      exportFormat === option.name && 'border-primary bg-primary/5',
                      isExporting && 'cursor-not-allowed opacity-50'
                    )}
                    onClick={() => !isExporting && setExportFormat(option.name)}
                  >
                    <h3 className="font-semibold">{option.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {option.description}
                    </p>
                  </Card>
                ))}
              </div>
            </div>
          </div>
          
          {/* Export Summary */}
          <div className="mt-8 p-4 bg-primary/5 rounded-lg border border-primary/20">
              <h3 className="font-semibold text-lg mb-2">Export Summary</h3>
              <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside">
                  <li>Date Range: {getDays()}</li>
                  <li>Data Type: {getDataType()}</li>
                  <li>Format: {exportFormat}</li>
              </ul>
          </div>

          {/* Export Button */}
          <Button size="lg" className="w-full mt-6" onClick={handleExport} disabled={isExporting || isUserLoading}>
            <Download className="mr-2 h-4 w-4" />
            {isExporting ? 'Exporting...' : 'Export Data'}
          </Button>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Recent Exports</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {recentExports.length > 0 ? recentExports.map((item, index) => (
            <div
              key={index}
              className="flex items-center justify-between rounded-lg border p-4"
            >
              <div className="flex items-center gap-4">
                <FileText className="h-8 w-8 text-primary" />
                <div>
                  <p className="font-semibold">{item.filename}</p>
                  <p className="text-sm text-muted-foreground">
                    {item.date} • {item.records} records • {item.size}
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="icon">
                <Download className="h-5 w-5" />
                <span className="sr-only">Download Export</span>
              </Button>
            </div>
          )) : <p className="text-muted-foreground">No recent exports.</p>}
        </CardContent>
      </Card>
    </div>
  );
}
