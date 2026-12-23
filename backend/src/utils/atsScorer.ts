export interface AtsResult {
  score: number;
  recommendation: 'Strong Match' | 'Good Match' | 'Low Match';
  matchedSkills: string[];
  missingSkills: string[];
  experienceMatch: boolean;
  locationMatch: boolean;
}

const COMMON_KEYWORDS = [
  'delivery',
  'two-wheeler',
  'driving',
  'dl',
  'license',
  'route',
  'customer',
  'sales',
  'communication',
  'negotiation',
  'excel',
  'tally',
  'computer',
  'smartphone',
  'hindi',
  'english',
  'inventory',
  'warehouse',
  'billing',
  'crm',
  'javascript',
  'flutter',
  'html',
  'mysql',
  'react',
  'node',
];

function extractKeywords(text: string): string[] {
  const lower = text.toLowerCase();
  return COMMON_KEYWORDS.filter((kw) => lower.includes(kw));
}

export function computeAtsScore(params: {
  candidateSkills: string[];
  candidateExperience?: string | null;
  candidateLocation?: string | null;
  candidateSummary?: string | null;
  candidateEducation?: string | null;
  jobTitle: string;
  jobCity: string;
  jobExperience: string;
  jobDescription: string[];
  jobRequirements: string[];
}): AtsResult {
  const jobText = [
    params.jobTitle,
    ...params.jobDescription,
    ...params.jobRequirements,
  ].join(' ');
  const candText = [
    ...params.candidateSkills,
    params.candidateExperience || '',
    params.candidateSummary || '',
    params.candidateEducation || '',
  ]
    .join(' ')
    .toLowerCase();

  const requiredKeywords = extractKeywords(jobText);
  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const kw of requiredKeywords) {
    if (candText.includes(kw)) matchedSkills.push(kw);
    else missingSkills.push(kw);
  }

  // Skills weight: 55%
  const skillScore =
    requiredKeywords.length === 0
      ? 45
      : Math.round((matchedSkills.length / requiredKeywords.length) * 55);

  // Experience weight: 20%
  const jobExp = params.jobExperience.toLowerCase();
  const candExp = (params.candidateExperience || 'fresher').toLowerCase();
  const experienceMatch =
    jobExp.includes('fresher') ||
    candExp.includes('year') ||
    candExp.includes('yr') ||
    candExp.includes('month');
  const expScore = experienceMatch ? 20 : 8;

  // Location weight: 15%
  const locationMatch = (params.candidateLocation || '')
    .toLowerCase()
    .includes(params.jobCity.toLowerCase());
  const locScore = locationMatch ? 15 : 5;

  // Education & completeness weight: 10%
  const eduScore = params.candidateEducation && params.candidateEducation.trim().length > 2 ? 10 : 5;

  const score = Math.min(100, Math.max(15, skillScore + expScore + locScore + eduScore));
  const recommendation: AtsResult['recommendation'] =
    score >= 75 ? 'Strong Match' : score >= 50 ? 'Good Match' : 'Low Match';

  return {
    score,
    recommendation,
    matchedSkills,
    missingSkills,
    experienceMatch,
    locationMatch,
  };
}
