import type { Metadata } from 'next';
import { Directory } from '@/components/atlas/Directory';
import { SITE } from '@/lib/site';
export const metadata: Metadata = {
  title: 'Research',
  description: `Research reports, experiments and recordings from ${SITE.lab}.`,
};
export default function ResearchIndexPage() {
  return <Directory />;
}
