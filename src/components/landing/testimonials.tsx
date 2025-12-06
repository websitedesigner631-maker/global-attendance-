import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import placeholderData from '@/lib/placeholder-images.json';

const testimonials = [
  {
    name: "Sarah Johnson",
    title: "Principal, Northwood High",
    feedback: "AttendEase has revolutionized how we handle attendance. It's intuitive for our teachers and gives us the data we need instantly. A real time-saver!",
    imageId: "testimonial-1",
  },
  {
    name: "Dr. Michael Chen",
    title: "Dean, Oakwood College",
    feedback: "The analytics are a game-changer. We can now spot attendance trends early and provide support to students who need it most. Highly recommended.",
    imageId: "testimonial-2",
  },
  {
    name: "David Lee",
    title: "HR Manager, TechCorp",
    feedback: "We use AttendEase for tracking our intern program attendance. It's simple, effective, and the export options make reporting a breeze.",
    imageId: "testimonial-3",
  },
];

const getImage = (id: string) => placeholderData.placeholderImages.find(p => p.id === id);

export default function Testimonials() {
  return (
    <section id="testimonials" className="w-full py-12 md:py-24 lg:py-32">
      <div className="container px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
          <h2 className="text-3xl font-headline font-bold tracking-tighter sm:text-5xl">
            Loved by Educators and Admins
          </h2>
          <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
            Hear what our users are saying about AttendEase.
          </p>
        </div>
        <div className="mx-auto grid items-start gap-8 sm:max-w-4xl sm:grid-cols-1 md:gap-12 lg:max-w-5xl lg:grid-cols-3">
          {testimonials.map((testimonial) => {
            const image = getImage(testimonial.imageId);
            return (
              <Card key={testimonial.name} className="p-6 shadow-lg">
                <CardContent className="p-0 flex flex-col items-center text-center gap-4">
                  {image && (
                    <Avatar className="h-20 w-20">
                      <AvatarImage 
                        src={image.imageUrl} 
                        alt={testimonial.name}
                        data-ai-hint={image.imageHint}
                      />
                      <AvatarFallback>{testimonial.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                  )}
                  <blockquote className="text-lg font-semibold leading-snug">
                    “{testimonial.feedback}”
                  </blockquote>
                  <div className="mt-2">
                    <p className="font-bold">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.title}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
