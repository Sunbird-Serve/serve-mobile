/**
 * DEVELOPMENT FIXTURES. These are not real opportunities.
 *
 * They exist only so the guest screens can be reviewed visually before live opportunity discovery is
 * integrated (GitHub issue #13). Titles and layout follow the approved prototype v0.2. Organisation
 * names are generic on purpose. Every screen that shows them must show `SampleDataNotice`.
 * They are not an API contract and must not be reused for real data.
 */
export interface SampleOpportunity {
  id: string;
  title: string;
  agency: string;
  cause: string;
  mode: string;
  commitment: string;
  schedule: string;
  location: string;
  venue: string;
}

export const sampleOpportunities: readonly SampleOpportunity[] = [
  {
    id: 'sample-1',
    title: 'Teach English — Grade 6',
    agency: 'Example Agency',
    cause: 'Education',
    mode: 'Online · 2 hours/week',
    commitment: '24 sessions · 12 weeks',
    schedule: 'Mon, Tue · 9:00–10:00 AM',
    location: 'Lucknow',
    venue: 'Example School C',
  },
  {
    id: 'sample-2',
    title: 'Digital Skills Training',
    agency: 'Example Agency',
    cause: 'Education',
    mode: 'Online · 2 hours/week',
    commitment: '24 sessions · 3 months',
    schedule: 'Wed, Thu · 11:00 AM–12:00 PM',
    location: 'Hyderabad',
    venue: 'Example College',
  },
  {
    id: 'sample-3',
    title: 'Community Health Awareness',
    agency: 'Example Foundation',
    cause: 'Health',
    mode: 'On-site · Bengaluru',
    commitment: 'One-day activity',
    schedule: 'Sat · 2:00–4:00 PM',
    location: 'Bengaluru',
    venue: 'Example Community Centre',
  },
  {
    id: 'sample-4',
    title: 'Tree Plantation Drive',
    agency: 'Example Agency',
    cause: 'Environment',
    mode: 'On-site · Weekend',
    commitment: '4 hours',
    schedule: 'Sun · 8:00 AM–12:00 PM',
    location: 'Bengaluru',
    venue: 'Example Park',
  },
];

export function findSampleOpportunity(id: string | undefined): SampleOpportunity | undefined {
  return sampleOpportunities.find((opportunity) => opportunity.id === id);
}

export function searchSampleOpportunities(query: string): readonly SampleOpportunity[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return sampleOpportunities;
  return sampleOpportunities.filter((opportunity) =>
    [
      opportunity.title,
      opportunity.agency,
      opportunity.cause,
      opportunity.mode,
      opportunity.location,
      opportunity.venue,
    ]
      .join(' ')
      .toLowerCase()
      .includes(needle),
  );
}
