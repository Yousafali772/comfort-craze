import Link from 'next/link';

export interface InfoSection {
  heading: string;
  body: string[];
}

export default function InfoPage({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: string;
  sections: InfoSection[];
}) {
  return (
    <div className="min-h-screen bg-background">
      <section className="py-20 bg-primary text-white">
        <div className="container-luxury text-center">
          <h1 className="heading-xl">{title}</h1>
          <p className="text-white/70 mt-4 max-w-2xl mx-auto">{intro}</p>
        </div>
      </section>
      <section className="section-padding">
        <div className="container-luxury max-w-3xl">
          {sections.map((section) => (
            <div key={section.heading} className="mb-10">
              <h2 className="heading-md mb-3">{section.heading}</h2>
              {section.body.map((paragraph, i) => (
                <p key={i} className="text-body mb-3">
                  {paragraph}
                </p>
              ))}
            </div>
          ))}
          <p className="text-body mt-12">
            Questions? Call us on{' '}
            <a href="tel:+923369011164" className="text-accent font-medium">
              +92 336 901 1164
            </a>{' '}
            or use the{' '}
            <Link href="/contact" className="text-accent font-medium">
              contact page
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
