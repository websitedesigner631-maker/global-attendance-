"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, Line, LineChart, Pie, PieChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";

const dailyAttendanceData = [
  { date: "Mon", present: 95 },
  { date: "Tue", present: 98 },
  { date: "Wed", present: 92 },
  { date: "Thu", present: 97 },
  { date: "Fri", present: 90 },
];

const presenceData = [
  { status: "Present", count: 480, fill: "hsl(var(--primary))" },
  { status: "Absent", count: 20, fill: "hsl(var(--muted))" },
];

const classPerformanceData = [
  { class: "Grade 10A", attendance: 95 },
  { class: "Grade 10B", attendance: 92 },
  { class: "Grade 11A", attendance: 98 },
  { class: "Grade 11B", attendance: 88 },
  { class: "Grade 12A", attendance: 96 },
];

export default function AnalyticsPreview() {
  return (
    <section id="dashboard" className="w-full py-12 md:py-24 lg:py-32 bg-muted/40">
      <div className="container grid items-center gap-6 px-4 md:px-6 lg:grid-cols-1 lg:gap-10">
        <div className="space-y-4 text-center">
          <h2 className="text-3xl font-headline font-bold tracking-tighter sm:text-5xl">
            Track Attendance Trends with Beautiful Dashboards
          </h2>
          <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl/relaxed">
            Gain valuable insights into your attendance data with our intuitive and powerful analytics tools.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Daily Attendance</CardTitle>
              <CardDescription>Last 5 school days</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={{}} className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dailyAttendanceData} margin={{ top: 5, right: 20, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={[80, 100]} unit="%" />
                    <Tooltip content={<ChartTooltipContent />} />
                    <Line type="monotone" dataKey="present" stroke="hsl(var(--primary))" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Presence Overview</CardTitle>
              <CardDescription>Overall student presence</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={{}} className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip content={<ChartTooltipContent nameKey="status" />} />
                    <Pie data={presenceData} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={80} />
                  </PieChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Class Performance</CardTitle>
              <CardDescription>Attendance by class</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={{}} className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={classPerformanceData} margin={{ top: 5, right: 20, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="class" tick={false} />
                    <YAxis domain={[80, 100]} unit="%" />
                    <Tooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="attendance" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
