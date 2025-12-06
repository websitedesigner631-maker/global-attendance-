import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  BarChart3,
  ClipboardCheck,
  Download,
  Users,
  Smartphone,
  Building,
} from 'lucide-react';

const features = [
  {
    icon: <ClipboardCheck className="h-8 w-8 text-primary" />,
    title: 'Digital & Manual Attendance',
    description: 'Flexibly mark attendance digitally or input records manually as needed.',
  },
  {
    icon: <BarChart3 className="h-8 w-8 text-primary" />,
    title: 'Advanced Graph Analytics',
    description: 'Visualize attendance data with insightful charts and graphs.',
  },
  {
    icon: <Download className="h-8 w-8 text-primary" />,
    title: 'Flexible Data Exports',
    description: 'Export attendance for 1, 2, 3, or all days in various formats.',
  },
  {
    icon: <Users className="h-8 w-8 text-primary" />,
    title: 'Role-Based Access',
    description: 'Assign Admin and Teacher roles for secure and streamlined workflows.',
  },
  {
    icon: <Smartphone className="h-8 w-8 text-primary" />,
    title: 'Fully Mobile Friendly',
    description: 'Access and manage attendance on any device, anywhere, anytime.',
  },
  {
    icon: <Building className="h-8 w-8 text-primary" />,
    title: 'Organization-Level Management',
    description: 'Manage plans, teachers, and reporting for your entire organization.',
  },
];

export default function Features() {
  return (
    <section id="features" className="w-full py-12 md:py-24 lg:py-32">
      <div className="container px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
          <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">Key Features</div>
          <h2 className="text-3xl font-headline font-bold tracking-tighter sm:text-5xl">
            Everything You Need to Succeed
          </h2>
          <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
            Our platform is packed with powerful features to make attendance management a breeze for educators and administrators.
          </p>
        </div>
        <div className="mx-auto grid items-start gap-8 sm:max-w-4xl sm:grid-cols-2 md:gap-12 lg:max-w-5xl lg:grid-cols-3">
          {features.map((feature, index) => (
            <Card key={index} className="transform transition-transform duration-300 hover:scale-105 hover:shadow-xl">
              <CardHeader className="flex flex-col items-center text-center gap-4">
                {feature.icon}
                <div className="space-y-1">
                  <CardTitle>{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
