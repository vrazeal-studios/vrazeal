import Image from 'next/image';
import Link from 'next/link';
import { Capabilities } from '@/components/home/Capabilities';
import { DisciplineMarquee } from '@/components/home/DisciplineMarquee';
import { FaqSection } from '@/components/home/FaqSection';
import { WorkOrbit } from '@/components/home/WorkOrbit';
import { HomeHero } from '@/components/home/HomeHero';
import { Manifesto } from '@/components/home/Manifesto';
import { ProcessSteps } from '@/components/home/ProcessSteps';
import { TechStack } from '@/components/home/TechStack';
import { ValuePillars } from '@/components/services/ValuePillars';
import { ClosingCta } from '@/components/ui/ClosingCta';
import { ScrollProgress } from '@/components/ui/ScrollProgress';
import { faqs, projects } from '@/lib/content';

/** Lets the practical questions surface directly in search results. */
const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.q,
    acceptedAnswer: { '@type': 'Answer', text: faq.a },
  })),
};

export default function HomePage() {
  const featured = projects.find((project) => project.id === 'flymeds');
  const prescription = featured?.screens?.find((screen) => screen.label === 'Prescriptions');
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <ScrollProgress />
      <HomeHero />
      {featured && prescription && (
        <section id="featured-work" aria-labelledby="featured-title" className="shell scroll-mt-20 py-section">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="eyebrow">{featured.client} · Online pharmacy</p>
              <h2 id="featured-title" className="mt-5 font-display text-h2 font-medium">From prescription to checkout.</h2>
              <p className="mt-5 max-w-[42ch] text-lead text-smoke">{featured.title}</p>
              <Link href={`/projects/${featured.id}`} className="mt-6 inline-flex min-h-[44px] items-center gap-2 text-accent-bright underline underline-offset-4">
                Explore the FlyMeds build <span aria-hidden>→</span>
              </Link>
            </div>
            <div className="relative aspect-video overflow-hidden rounded-2xl border border-hair">
              <Image src={prescription.src} alt={prescription.alt} fill sizes="(min-width: 1024px) 46vw, 92vw" className="object-cover object-top" />
            </div>
          </div>
        </section>
      )}
      <DisciplineMarquee />
      <Manifesto />
      <Capabilities />
      <WorkOrbit />
      <ValuePillars index="04" />
      <ProcessSteps />
      <TechStack />
      <FaqSection />
      <ClosingCta />
    </>
  );
}
