'use client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Building, School, Briefcase, University, Library, X } from 'lucide-react';

const systems = [
  {
    name: 'School',
    description: 'K-12 schools and educational institutions.',
    icon: School,
  },
  {
    name: 'College',
    description: 'Higher education, universities, and colleges.',
    icon: University,
  },
  {
    name: 'Institute',
    description: 'Training centers and specialized institutes.',
    icon: Library,
  },
  {
    name: 'Organization',
    description: 'For businesses and other organizations.',
    icon: Building,
  },
  {
    name: 'Office',
    description: 'Corporate offices and workplaces.',
    icon: Briefcase,
  },
];

type SelectSystemDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSystemSelect: (systemName: string) => void;
};

export function SelectSystemDialog({ isOpen, onOpenChange, onSystemSelect }: SelectSystemDialogProps) {

  const handleSelect = (systemName: string) => {
    onSystemSelect(systemName);
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>Select Your Organization Type</DialogTitle>
          <DialogDescription>
            Choose the type that best describes your organization. This helps us tailor the experience.
          </DialogDescription>
           <button onClick={() => onOpenChange(false)} className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </button>
        </DialogHeader>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 py-4">
          {systems.map((system) => (
            <Card key={system.name} className="flex flex-col cursor-pointer hover:border-primary" onClick={() => handleSelect(system.name)}>
              <CardHeader>
                <div className="flex items-center gap-4 mb-2">
                  <system.icon className="h-8 w-8 text-primary" />
                  <CardTitle className="text-xl">{system.name}</CardTitle>
                </div>
                <DialogDescription>{system.description}</DialogDescription>
              </CardHeader>
              <CardContent className="flex-1" />
              <div className="p-4 pt-0">
                <Button className="w-full" variant="outline">
                  Select <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
