import { ActivityCardState, PermanentData, VariableData } from '../types/activity';
import { createAutoDates } from './hijriDate';

const PERMANENT_KEY = 'moe_activity_card_permanent_v1';
const DRAFT_KEY = 'moe_activity_card_draft_v1';

export const EMPTY_PERMANENT_DATA: PermanentData = {
  semester: 'الأول',
  grade: '',
  teacherName: '',
  activityLeaderName: '',
  teacherSignature: '',
  leaderSignature: '',
  whatsappPhone: '',
};

export function createEmptyVariableData(): VariableData {
  return {
    programName: '',
    domain: '',
    sessionsCount: '',
    startWeek: '',
    endWeek: '',
    studentsCount: '',
    disabilitiesStudentsCount: '',
    parentsCount: '',
    madrasatiIcon: '',
    partnershipsCount: '',
    partnershipsNames: '',
    notes: '',
    evidenceLayout: 'auto',
    photos: [null, null, null, null],
  };
}

export function loadPermanentData(): PermanentData {
  try {
    const raw = localStorage.getItem(PERMANENT_KEY);
    if (!raw) return { ...EMPTY_PERMANENT_DATA };
    const parsed = JSON.parse(raw) as Partial<PermanentData>;
    const normalizedSemester =
      parsed.semester === 'الثاني' ? 'الثاني' : 'الأول';
    return {
      ...EMPTY_PERMANENT_DATA,
      ...parsed,
      semester: normalizedSemester,
    };
  } catch {
    return { ...EMPTY_PERMANENT_DATA };
  }
}

export function savePermanentData(data: PermanentData): boolean {
  try {
    localStorage.setItem(PERMANENT_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function hasSavedPermanentData(): boolean {
  try {
    const raw = localStorage.getItem(PERMANENT_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as Partial<PermanentData>;
    return Boolean(
      parsed.teacherName?.trim() ||
        parsed.activityLeaderName?.trim() ||
        parsed.grade?.trim()
    );
  } catch {
    return false;
  }
}

export function loadInitialCardState(): ActivityCardState {
  const permanent = loadPermanentData();
  const autoDates = createAutoDates();
  const emptyVariable = createEmptyVariableData();

  try {
    const rawDraft = localStorage.getItem(DRAFT_KEY);
    if (!rawDraft) {
      return { permanent, dates: autoDates, variable: emptyVariable };
    }
    const parsed = JSON.parse(rawDraft) as Partial<{
      variable: Partial<VariableData>;
      dates: Partial<ActivityCardState['dates']>;
    }>;

    const mergedPhotos = Array.isArray(parsed.variable?.photos)
      ? [0, 1, 2, 3].map((i) => parsed.variable?.photos?.[i] ?? null)
      : [null, null, null, null];

    return {
      permanent,
      dates: {
        ...autoDates,
        ...(parsed.dates ?? {}),
        startDate: { ...autoDates.startDate, ...(parsed.dates?.startDate ?? {}) },
        endDate: { ...autoDates.endDate, ...(parsed.dates?.endDate ?? {}) },
      },
      variable: {
        ...emptyVariable,
        ...(parsed.variable ?? {}),
        photos: mergedPhotos,
      },
    };
  } catch {
    return { permanent, dates: autoDates, variable: emptyVariable };
  }
}

export function saveDraftState(state: ActivityCardState): void {
  try {
    const payload = {
      dates: state.dates,
      variable: state.variable,
    };
    localStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
  } catch {
    // If large photos exceed localStorage quota, save text fields without photos
    try {
      const payloadWithoutPhotos = {
        dates: state.dates,
        variable: {
          ...state.variable,
          photos: [null, null, null, null],
        },
      };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(payloadWithoutPhotos));
    } catch {
      // Ignore storage failures silently
    }
  }
}

export function clearDraftState(): void {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Ignore storage errors
  }
}
