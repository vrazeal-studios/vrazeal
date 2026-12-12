import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProjectDetailPage } from '@/components/pages/ProjectDetailPage';
import { projects } from '@/lib/content';
import { site } from '@/lib/site';

type Props = { params: { id: string } };

export function generateStaticParams() {
  return projects.map((project) => ({ id: project.id }));
}

export function generateMetadata({ params }: Props): Metadata {
  const project = projects.find((p) => p.id === params.id);
  if (!project) return {};
  const lead = project.screens?.[0]?.src;
  return {
    title: `${project.client} — Case study`,
    description: project.title,
    alternates: { canonical: `/projects/${project.id}` },
    openGraph: {
      title: `${project.client} — ${site.name}`,
      description: project.title,
      url: `${site.url}/projects/${project.id}`,
      ...(lead ? { images: [lead] } : {}),
    },
  };
}

export default function Page({ params }: Props) {
  if (!projects.some((p) => p.id === params.id)) notFound();
  return <ProjectDetailPage id={params.id} />;
}
