import type { MetadataRoute } from 'next';
import { fecDataset, jurisdictionDataset } from '@/lib/fec-data';
import { FEC_VERIFIED_DATE } from '@/data/fec-rules';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://partyup.org';
  const lastModified = new Date(`${FEC_VERIFIED_DATE}T00:00:00Z`);

  const corePages: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${base}/start`, lastModified, changeFrequency: 'weekly', priority: 0.98 },
    { url: `${base}/ballot-access`, lastModified, changeFrequency: 'weekly', priority: 0.96 },
    { url: `${base}/registry`, lastModified, changeFrequency: 'daily', priority: 0.95 },
    { url: `${base}/compare`, lastModified, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/states`, lastModified, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${base}/tools/contribution-limits`, lastModified, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${base}/tools/form-1-prep`, lastModified, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${base}/tools/banking-resolution`, lastModified, changeFrequency: 'monthly', priority: 0.88 },
    { url: `${base}/tools/disclaimers`, lastModified, changeFrequency: 'monthly', priority: 0.88 },
    { url: `${base}/tools/launch-budget`, lastModified, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${base}/tools/petition-calculator`, lastModified, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${base}/tools/bylaws-builder`, lastModified, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${base}/workspace`, lastModified, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${base}/network`, lastModified, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/blueprint`, lastModified, changeFrequency: 'monthly', priority: 0.75 },
    { url: `${base}/sources`, lastModified, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/lead`, lastModified, changeFrequency: 'monthly', priority: 0.75 },
  ];

  const statePages: MetadataRoute.Sitemap = jurisdictionDataset.jurisdictions.map((j) => ({
    url: `${base}/states/${j.slug}`,
    lastModified,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const topOverall = fecDataset.committees.slice(0, 60).map((c) => c.committeeId);
  const topMinor = fecDataset.committees
    .filter((c) => c.bloc === 'named_minor_or_independent')
    .slice(0, 30)
    .map((c) => c.committeeId);
  const committeeIds = [...new Set([...topOverall, ...topMinor])];

  const committeePages: MetadataRoute.Sitemap = committeeIds.map((id) => ({
    url: `${base}/committee/${id}`,
    lastModified,
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  return [...corePages, ...statePages, ...committeePages];
}
