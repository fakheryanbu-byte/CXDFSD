export type MadrasatiIcon =
  | ''
  | 'enrichment_bank'
  | 'self_development'
  | 'our_values'
  | 'reading_club';

export type EvidenceFitMode = 'contain' | 'cover';

export type EvidenceLayoutMode = 'auto' | 'portrait' | 'landscape';

export interface HijriDateParts {
  day: string;
  month: string;
  year: string;
}

export interface EvidencePhoto {
  id: string;
  dataUrl: string;
  width: number;
  height: number;
  isPortrait: boolean;
  fitMode: EvidenceFitMode;
  caption: string;
}

export interface PermanentData {
  semester: string;
  grade: string;
  teacherName: string;
  activityLeaderName: string;
  teacherSignature: string;
  leaderSignature: string;
  whatsappPhone: string;
}

export interface AutoDateData {
  startDay: string;
  startDate: HijriDateParts;
  endDay: string;
  endDate: HijriDateParts;
  teacherSignDate: string;
  leaderSignDate: string;
}

export interface VariableData {
  programName: string;
  domain: string;
  sessionsCount: string;
  startWeek: string;
  endWeek: string;
  studentsCount: string;
  disabilitiesStudentsCount: string;
  parentsCount: string;
  madrasatiIcon: MadrasatiIcon;
  partnershipsCount: string;
  partnershipsNames: string;
  notes: string;
  evidenceLayout: EvidenceLayoutMode;
  photos: (EvidencePhoto | null)[];
}

export interface ActivityCardState {
  permanent: PermanentData;
  dates: AutoDateData;
  variable: VariableData;
}

export const MADRASATI_OPTIONS: { value: Exclude<MadrasatiIcon, ''>; label: string }[] = [
  { value: 'enrichment_bank', label: 'بنك الإثراءات' },
  { value: 'self_development', label: 'التطوير الذاتي' },
  { value: 'our_values', label: 'قيمنا الغالية' },
  { value: 'reading_club', label: 'نادي القراءة' },
];

export const ACTIVITY_DOMAINS: string[] = [
  'المجال الثقافي',
  'المجال العلمي والتقني',
  'المجال الاجتماعي والتطوعي',
  'المجال الرياضي والصحي',
  'المجال الفني والمهني',
  'المجال الكشفي',
  'المواطنة والحياة',
  'المهارات الحياتية والقيادية',
];

export const ARABIC_WEEKDAYS: string[] = [
  'الأحد',
  'الاثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
];

export const SEMESTER_OPTIONS: string[] = ['الأول', 'الثاني'];
