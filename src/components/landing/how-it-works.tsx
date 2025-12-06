export default function HowItWorks() {
  const steps = [
    {
      step: 1,
      title: "Create Organization",
      description: "Sign up and create your school or company profile in minutes.",
    },
    {
      step: 2,
      title: "Buy Plan & Assign Teachers",
      description: "Choose a plan that fits your needs and invite teachers to your organization.",
    },
    {
      step: 3,
      title: "Teachers Mark Attendance Daily",
      description: "Teachers can start marking attendance on their desktop or mobile devices with ease.",
    },
  ];

  return (
    <section id="how-it-works" className="w-full py-12 md:py-24 lg:py-32 bg-muted/40">
      <div className="container px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
          <h2 className="text-3xl font-headline font-bold tracking-tighter sm:text-5xl">
            Get Started in 3 Simple Steps
          </h2>
          <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
            Our intuitive process makes onboarding your organization quick and hassle-free.
          </p>
        </div>
        <div className="relative grid gap-10 lg:grid-cols-3">
          <div className="absolute top-1/2 left-0 hidden w-full -translate-y-1/2 lg:block">
            <svg viewBox="0 0 100 1" preserveAspectRatio="none" className="w-full h-2">
                <path d="M 0,0.5 L 100,0.5" stroke="hsl(var(--border))" strokeWidth="1" strokeDasharray="4 4"></path>
            </svg>
          </div>
          {steps.map((step) => (
            <div key={step.step} className="relative flex flex-col items-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground border-4 border-background z-10">
                <span className="text-2xl font-bold">{step.step}</span>
              </div>
              <h3 className="text-xl font-bold mb-2">{step.title}</h3>
              <p className="text-muted-foreground">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
