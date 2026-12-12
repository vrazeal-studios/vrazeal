import { ProjectCover } from '@/components/projects/ProjectCover';
import Link from 'next/link';
import { projects } from '@/lib/content';

export function ProjectsPage() {
  return (
    <div className="shell pb-14 pt-[calc(var(--nav-h)+2.75rem)] sm:pb-20 sm:pt-[calc(var(--nav-h)+4rem)]">
      <header className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b border-paper/20 pb-6 sm:mb-9 sm:pb-8">
        <h1 className="font-display text-[clamp(3.6rem,8.8vw,9rem)] font-medium leading-[0.92] tracking-[-0.07em]">
          Selected <span className="accent-serif">work.</span>
        </h1>
        <p className="pb-1 font-mono text-xs uppercase tracking-[0.12em] text-smoke">
          {projects.length} case {projects.length === 1 ? 'study' : 'studies'}
        </p>
      </header>

      <ul className="grid gap-x-7 gap-y-9 md:grid-cols-2 xl:gap-x-10">
        {projects.map((project, index) => (
          <li key={project.id} className="min-w-0">
            <ProjectCover
              id={project.id}
              name={project.client}
              category={project.industry ?? project.sector}
              year={project.year}
              screens={project.screens?.slice(0, 2) ?? []}
              priority={index === 0}
            />
          </li>
        ))}
      </ul>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-paper/20 pt-5 sm:mt-20">
        <p className="text-base text-smoke">Have a project in mind?</p>
        <Link href="/contact" className="inline-flex min-h-[44px] items-center gap-2 font-medium underline decoration-paper/30 underline-offset-4 hover:decoration-current">
          Start a conversation <span aria-hidden>→</span>
        </Link>
      </div>
    </div>
  );
}
