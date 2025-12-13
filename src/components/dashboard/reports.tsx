'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Download,
  FileText,
  Filter,
  Calendar as CalendarIcon,
  BarChart3,
  Calendar,
  TrendingUp,
  GraduationCap,
  Scale,
  TrendingDown,
  ArrowLeft,
} from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { format } from 'date-fns';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const recentReports: {
    title: string;
    type: string;
    date: string;
    size: string;
}[] = [];

const quickAnalysisItems = [
  {
    icon: BarChart3,
    title: 'Daily Attendance',
    description: "Quick snapshot of today's attendance",
    href: "/dashboard/analytics",
  },
  {
    icon: Calendar,
    title: 'Weekly Summary',
    description: 'Comprehensive 7-day attendance overview',
    href: "/dashboard/analytics",
  },
  {
    icon: TrendingUp,
    title: 'Monthly Analysis',
    description: 'Detailed monthly attendance insights',
    href: "/dashboard/analytics",
  },
  {
    icon: GraduationCap,
    title: 'Student Performance',
    description: 'Individual student attendance tracking',
    href: "/dashboard/manage-students",
  },
  {
    icon: Scale,
    title: 'Class Comparison',
    description: 'Compare attendance across classes',
    href: "/dashboard/analytics",
  },
  {
    icon: TrendingDown,
    title: 'Trend Analysis',
    description: 'Long-term attendance patterns',
    href: "/dashboard/analytics",
  },
];

export default function Reports() {
  const router = useRouter();
  const [dateFrom, setDateFrom] = useState<Date | undefined>(
    new Date()
  );
  const [dateTo, setDateTo] = useState<Date | undefined>(new Date());

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-start gap-4">
        <div>
            <div className="mb-4">
                <Button variant="outline" onClick={() => router.back()}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back
                </Button>
            </div>
            <h1 className="text-2xl font-semibold">Reports</h1>
            <p className="text-muted-foreground">
            Generate detailed attendance and performance reports
            </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Generate Report</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label>
                <FileText className="inline-block mr-2 h-4 w-4 text-muted-foreground" />
                Report Type
              </Label>
              <Select defaultValue="attendance-summary">
                <SelectTrigger>
                  <SelectValue placeholder="Select a report type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="attendance-summary">
                    Attendance Summary
                  </SelectItem>
                  <SelectItem value="performance-analysis">
                    Performance Analysis
                  </SelectItem>
                  <SelectItem value="absence-report">Absence Report</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>
                <Filter className="inline-block mr-2 h-4 w-4 text-muted-foreground" />
                Class/Department
              </Label>
              <Select defaultValue="all-classes">
                <SelectTrigger>
                  <SelectValue placeholder="Select a class" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-classes">All Classes</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Date From</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={'outline'}
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !dateFrom && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateFrom ? format(dateFrom, 'dd-LL-y') : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <CalendarComponent
                    mode="single"
                    selected={dateFrom}
                    onSelect={setDateFrom}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label>Date To</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={'outline'}
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !dateTo && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateTo ? format(dateTo, 'dd-LL-y') : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <CalendarComponent
                    mode="single"
                    selected={dateTo}
                    onSelect={setDateTo}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <Button size="lg" className="mt-6 w-full md:w-auto">
            <Download className="mr-2 h-4 w-4" />
            Generate Report
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Reports</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {recentReports.length > 0 ? recentReports.map((report, index) => (
            <div
              key={index}
              className="flex items-center justify-between rounded-lg border p-4"
            >
              <div className="flex items-center gap-4">
                <FileText className="h-8 w-8 text-primary" />
                <div>
                  <p className="font-semibold">{report.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {report.type} &bull; {report.date} &bull; {report.size}
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="icon">
                <Download className="h-5 w-5" />
                <span className="sr-only">Download Report</span>
              </Button>
            </div>
          )) : <p className="text-muted-foreground">No recent reports.</p>}
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle>Quick Analysis</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickAnalysisItems.map((item, index) => {
                const Icon = item.icon;
                return (
                    <Link href={item.href} key={index}>
                        <Card className="p-4 flex items-start gap-4 hover:bg-muted/50 cursor-pointer h-full">
                            <div className="p-3 rounded-lg bg-primary/10">
                                <Icon className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <h3 className="font-semibold">{item.title}</h3>
                                <p className="text-sm text-muted-foreground">{item.description}</p>
                            </div>
                        </Card>
                    </Link>
                )
            })}
        </CardContent>
      </Card>
    </div>
  );
}
