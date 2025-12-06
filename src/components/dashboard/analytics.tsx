'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Button
} from '@/components/ui/button';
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
  ArrowDown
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


const stats = [
  {
    title: 'Average Attendance',
    value: '0%',
    change: '+0%',
    changeColor: 'text-muted-foreground',
    icon: TrendingUp,
  },
  {
    title: 'Total Present',
    value: '0',
    change: '+0',
    changeColor: 'text-muted-foreground',
    icon: Users,
  },
  {
    title: 'Attendance Streak',
    value: '0 days',
    change: '',
    changeColor: 'text-primary',
    icon: CalendarClock,
  },
  {
    title: 'Late Arrivals',
    value: '0',
    change: '-0',
    changeColor: 'text-muted-foreground',
    icon: Clock,
  },
];

const weeklyAttendanceData: any[] = [];

const statusDistributionData: any[] = [];

const monthlyAttendanceData: any[] = [];

const classPerformanceData: any[] = [];

export default function Analytics() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Analytics Dashboard</h1>
          <p className="text-muted-foreground">
            Visualize attendance trends and insights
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
            <Select defaultValue="students">
                <SelectTrigger className="w-full md:w-[180px]">
                    <SelectValue placeholder="Select group" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="students">Students</SelectItem>
                    <SelectItem value="employees">Employees</SelectItem>
                </SelectContent>
            </Select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => {
            const ChangeIcon = stat.change.startsWith('+') ? ArrowUp : stat.change.startsWith('-') ? ArrowDown : null;
            return (
              <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                  <stat.icon className="h-5 w-5 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className={`text-xs ${stat.changeColor} flex items-center gap-1`}>
                    {ChangeIcon && <ChangeIcon className="h-3 w-3"/>}
                    {stat.change}
                  </p>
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
                  <YAxis />
                  <Tooltip content={<ChartTooltipContent />} />
                  <Legend />
                  <Line type="monotone" dataKey="students" stroke="hsl(var(--primary))" name="Students" strokeWidth={2}/>
                  <Line type="monotone" dataKey="employees" stroke="hsl(var(--accent))" name="Employees" strokeWidth={2}/>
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
                        <Legend formatter={(value, entry) => <span className="text-muted-foreground">{value} {entry.payload.value}%</span>}/>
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
                  <CardTitle>Class/Department Performance</CardTitle>
              </CardHeader>
              <CardContent>
                  <ChartContainer config={{}} className="h-[300px] w-full">
                      <ResponsiveContainer>
                          <BarChart data={classPerformanceData} layout="vertical">
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis type="number" unit="%" />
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
