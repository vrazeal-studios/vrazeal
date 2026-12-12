'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Counter } from '@/components/motion/Counter';
import { MaskText } from '@/components/motion/MaskText';
import { Reveal, RevealGroup, RevealItem } from '@/components/motion/Reveal';
import { ProjectGallery } from '@/components/projects/ProjectGallery';
import { Button } from '@/components/ui/Button';
import { ClosingCta } from '@/components/ui/ClosingCta';
import { projects, type Project } from '@/lib/content';

/** "5,170" → { value: 5170, suffix: '' }, "60%" → { value: 60, suffix: '%' }. */
function parseStat(raw: string) {
  const match = raw.match(/^([^\d]*)([\d,.]+)(.*)$/);
  if (!match) return null;
  const value = Number(match[2].replace(/,/g, ''));
  if (Number.isNaN(value)) return null;
  return { prefix: match[1], value, suffix: match[3], grouped: match[2].includes(',') };
}

/** The full, in-depth case study for one project at /projects/[id]. */
export function ProjectDetailPage({ id }: { id: string }) {
  const index = projects.findIndex((p) => p.id === id);
  const project = projects[index];
  if (!project) return null;
  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : undefined;

  return (
    <>
      <CaseStudy project={project} index={index} />
      {next && <NextProject project={next} />}
      <ClosingCta
        title={[
          'Your product',
          <>
            could be <span className="accent-serif">next</span>
            <span className="text-accent">.</span>
          </>,
        ]}
      />
    </>
  );
}

function CaseStudy({ project, index }: { project: Project; index: number }) {
  const host = project.url?.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

  return (
    <article className="relative bg-void">
      {/* Title block */}
      <header className="shell pt-[clamp(7.5rem,14vw,10rem)]">
        <Link
          href="/projects"
          className="group inline-flex min-h-[44px] items-center gap-2 font-mono text-label uppercase text-ash transition-colors hover:text-paper"
        >
          <span aria-hidden className="transition-transform duration-300 group-hover:-translate-x-1">←</span>
          All projects
        </Link>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <p className="eyebrow flex items-center gap-3">
            <span className="text-paper">Case {String(index + 1).padStart(2, '0')}</span>
            <span className="h-px w-8 bg-paper/25" />
            {project.sector}
          </p>
          <p className="eyebrow">{project.year}</p>
        </div>
        <div className="mt-10 grid grid-cols-12 items-end gap-y-8">
          <MaskText
            as="h1"
            lines={[project.client]}
            className="col-span-12 font-display text-mega font-medium lg:col-span-8"
          />
          <Reveal className="col-span-12 lg:col-span-4 lg:pb-6" delay={0.2}>
            <p className="font-display text-[clamp(1.25rem,1.8vw,1.625rem)] font-medium leading-[1.25] tracking-[-0.025em]">
              {project.title}
            </p>
            {project.url && (
              <div className="mt-6">
                <Button as="a" href={project.url} target="_blank" rel="noopener noreferrer" size="md" icon={<span aria-hidden>↗</span>}>
                  Visit {host}
                </Button>
              </div>
            )}
          </Reveal>
        </div>
      </header>

      {/* The full walkthrough, straight after the title. */}
      <ProjectGallery project={project} />

      {/* Overview */}
      <section className="shell py-section">
        <RevealGroup className="grid grid-cols-2 gap-y-8 border-y border-hair py-10 md:grid-cols-4" stagger={0.06}>
          {[
            { label: 'Client', value: project.clientName ?? project.client },
            { label: 'Services', value: (project.services ?? []).join(', ') },
            { label: 'Year', value: project.year },
            { label: 'Status', value: project.status ?? 'Delivered' },
          ].map((item) => (
            <RevealItem key={item.label} y={14} className="pr-6">
              <p className="eyebrow">{item.label}</p>
              <p className="mt-3 text-[1rem] leading-snug text-paper">{item.value}</p>
            </RevealItem>
          ))}
        </RevealGroup>

        <div className="mt-24 grid grid-cols-12 gap-y-16 lg:gap-x-12">
          {(
            [
              ['01', 'The problem', project.problem],
              ['02', 'What we built', project.solution],
            ] as const
          ).map(([number, label, body]) => (
            <div key={label} className="col-span-12 lg:col-span-6">
              <div className="flex items-center gap-4">
                <span className="font-display text-[3.5rem] font-medium leading-none tracking-[-0.06em] text-outline">
                  {number}
                </span>
                <span className="font-mono text-label uppercase text-accent-bright">{label}</span>
              </div>
              <Reveal delay={0.1}>
                <p className="mt-8 text-[clamp(1.125rem,1.5vw,1.375rem)] leading-[1.6] tracking-[-0.012em] text-paper/85">
                  {body}
                </p>
              </Reveal>
            </div>
          ))}
        </div>
      </section>

      {/* Outcomes */}
      <section className="relative overflow-hidden border-y border-hair bg-carbon py-section">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(50% 80% at 50% 120%, rgba(10,132,255,0.22), transparent 70%)' }}
        />
        <div className="shell relative grid grid-cols-12 gap-y-14">
          <div className="col-span-12 lg:col-span-4">
            <p className="eyebrow flex items-center gap-3">
              <span className="text-paper">03</span>
              <span className="h-px w-8 bg-paper/25" />
              Project facts
            </p>
            <MaskText
              className="mt-8 text-h2 font-medium"
              lines={[
                'The project',
                <>
                  <span className="accent-serif">in numbers</span>
                  <span className="text-accent">.</span>
                </>,
              ]}
            />
          </div>
          <div className="col-span-12 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
            {project.outcome.map((item) => {
              const stat = parseStat(item.value);
              return (
                <Reveal key={item.label} className="border-t border-paper/15 pt-6">
                  <p className="font-display text-[clamp(4rem,9vw,8rem)] font-medium leading-[0.85] tracking-[-0.06em]">
                    {stat ? (
                      <Counter value={stat.value} prefix={stat.prefix} suffix={stat.suffix} grouped={stat.grouped} />
                    ) : (
                      item.value
                    )}
                  </p>
                  <p className="mt-5 text-[1rem] text-smoke">{item.label}</p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Highlights */}
      {project.highlights && (
        <section className="shell py-section">
          <div className="grid grid-cols-12 gap-y-12">
            <div className="col-span-12 lg:col-span-4">
              <p className="eyebrow flex items-center gap-3">
                <span className="text-paper">04</span>
                <span className="h-px w-8 bg-paper/25" />
                Highlights
              </p>
              <MaskText
                className="mt-8 text-h2 font-medium"
                lines={[
                  'Inside the',
                  <>
                    <span className="accent-serif">product</span>
                    <span className="text-accent">.</span>
                  </>,
                ]}
              />
            </div>
            <RevealGroup className="col-span-12 grid grid-cols-1 border-t border-hair sm:grid-cols-2 lg:col-span-8" stagger={0.06}>
              {project.highlights.map((item, i) => (
                <RevealItem key={item} y={14}>
                  <div className="group flex items-start gap-5 border-b border-hair py-6 pr-6">
                    <span className="mt-0.5 font-mono text-label text-ash transition-colors group-hover:text-accent-bright">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[1.0625rem] leading-snug tracking-[-0.012em] text-paper">{item}</span>
                  </div>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </section>
      )}

      {/* Stack */}
      <section className="shell pb-section">
        <div className="grid grid-cols-12 items-end gap-y-8 border-t border-hair pt-10">
          <div className="col-span-12 lg:col-span-3">
            <p className="eyebrow">Built with</p>
          </div>
          <RevealGroup className="col-span-12 flex flex-wrap gap-2 lg:col-span-9" stagger={0.04}>
            {project.stack.map((tech) => (
              <RevealItem key={tech} y={10}>
                <span className="inline-block rounded-pill border border-paper/10 bg-paper/[0.03] px-5 py-2.5 font-display text-[1.0625rem] tracking-[-0.015em] transition-colors duration-500 hover:border-accent/50 hover:text-accent-bright">
                  {tech}
                </span>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>
    </article>
  );
}

/** A large link to the following case study, so readers don't dead-end. */
function NextProject({ project }: { project: Project }) {
  const lead = project.screens?.[0];

  return (
    <section className="border-t border-hair bg-void">
      <Link href={`/projects/${project.id}`} className="group shell grid grid-cols-12 items-center gap-y-8 py-section lg:gap-x-12">
        <div className="col-span-12 lg:col-span-5">
          <p className="eyebrow">Next project</p>
          <p className="mt-6 font-display text-[clamp(2.75rem,7vw,6rem)] font-medium leading-[0.95] tracking-[-0.05em] transition-colors group-hover:text-accent-bright">
            {project.client}
            <span aria-hidden className="ml-3 inline-block text-[0.6em] transition-transform duration-500 group-hover:translate-x-2">→</span>
          </p>
          <p className="mt-5 max-w-[44ch] text-[1rem] leading-[1.55] text-smoke">{project.title}</p>
        </div>
        {lead && (
          <div className="col-span-12 lg:col-span-7">
            <div className="relative aspect-[16/9] overflow-hidden rounded-[18px] border border-paper/10 bg-white">
              <Image
                src={lead.src}
                alt={lead.alt}
                fill
                sizes="(min-width: 1024px) 55vw, 92vw"
                className="object-cover object-top transition-transform duration-[1.2s] ease-expo group-hover:scale-[1.04]"
              />
            </div>
          </div>
        )}
      </Link>
    </section>
  );
}
