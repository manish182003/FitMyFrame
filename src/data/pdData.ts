/**
 * Sourced pupillary distance data. Every number here is quoted from the cited source.
 */
export const PD_SOURCES = {
  ansur: {
    title:
      'Pupillary distance – IPD values from the 2012 Anthropometric Survey of US Army Personnel (Gordon et al. 2014, NATICK/TR-15/007)',
    url: 'https://en.wikipedia.org/wiki/Pupillary_distance',
    publisher: 'Wikipedia (citing the ANSUR II survey report)',
  },
  cleveland: {
    title: 'Pupillary Distance (PD): What It Is & How To Measure',
    url: 'https://my.clevelandclinic.org/health/articles/pupillary-distance',
    publisher: 'Cleveland Clinic',
  },
  bhalla: {
    title:
      'Bhalla AK, Kaur H, Kaur R. Detection of ocular hypertelorism among Indian children. Indian J Med Res. 2022;155(3-4):364–372. doi:10.4103/ijmr.IJMR_758_20',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9707680/',
    publisher: 'Indian Journal of Medical Research (via PubMed Central)',
  },
  dodgson: {
    title:
      'Dodgson NA. Variation and extrema of human interpupillary distance. Proc SPIE 5291, Stereoscopic Displays and Virtual Reality Systems XI (2004):36–46. doi:10.1117/12.529999',
    url: 'https://doi.org/10.1117/12.529999',
    publisher: 'SPIE',
  },
  rufer: {
    title:
      'Rüfer F, Schröder A, Erb C. White-to-white corneal diameter: normal values in healthy humans obtained with the Orbscan II topography system. Cornea. 2005;24(3):259–261',
    url: 'https://pubmed.ncbi.nlm.nih.gov/15778595/',
    publisher: 'Cornea (via PubMed)',
  },
  iso7810: {
    title: 'ISO/IEC 7810:2019 Identification cards – Physical characteristics (ID-1 format 85.60 × 53.98 mm)',
    url: 'https://www.iso.org/standard/70483.html',
    publisher: 'ISO',
  },
  iso8624: {
    title: 'ISO 8624:2020 Ophthalmic optics – Spectacle frames – Measuring system and vocabulary',
    url: 'https://www.iso.org/standard/75385.html',
    publisher: 'ISO',
  },
} as const;

/** ANSUR II (2012) adult IPD, mm. */
export const ADULT_PD = [
  { group: 'Women', n: 1986, mean: 61.7, sd: 3.6, p5: 55.5, p50: 62.0, p95: 67.5, min: 51.0, max: 74.5 },
  { group: 'Men', n: 4082, mean: 64.0, sd: 3.4, p5: 58.5, p50: 64.0, p95: 70.0, min: 53.0, max: 77.0 },
] as const;

/**
 * Children's IPD (Bhalla et al. 2022, Table I) converted from cm to mm. Indian children;
 * IPD derived from canthal distances (Feingold & Bossert formula), so treat as indicative.
 * `age` in years (months converted).
 */
export const CHILD_PD = [
  { label: '1 month', age: 1 / 12, boys: 46.8, girls: 45.9 },
  { label: '6 months', age: 0.5, boys: 51.3, girls: 49.5 },
  { label: '12 months', age: 1, boys: 52.8, girls: 52.6 },
  { label: '2 years', age: 2, boys: 54.0, girls: 53.1 },
  { label: '3 years', age: 3, boys: 54.5, girls: 53.7 },
  { label: '4 years', age: 4, boys: 55.6, girls: 54.4 },
  { label: '5 years', age: 5, boys: 56.2, girls: 55.3 },
  { label: '6 years', age: 6, boys: 57.3, girls: 56.0 },
  { label: '7 years', age: 7, boys: 57.9, girls: 56.9 },
  { label: '8 years', age: 8, boys: 58.4, girls: 57.4 },
  { label: '9 years', age: 9, boys: 58.9, girls: 58.4 },
  { label: '10 years', age: 10, boys: 60.0, girls: 59.0 },
  { label: '11 years', age: 11, boys: 60.2, girls: 59.3 },
  { label: '12 years', age: 12, boys: 60.8, girls: 59.9 },
  { label: '13 years', age: 13, boys: 61.2, girls: 60.2 },
  { label: '14 years', age: 14, boys: 61.9, girls: 60.8 },
] as const;
