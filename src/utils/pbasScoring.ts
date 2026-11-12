import {
  CategoryICourse,
  CategoryIExamDuties,
  CategoryIIActivity,
  CategoryIIIActivity,
  PBASScoreBreakdown
} from '../types/academic';

export interface PBASScoringRules {
  categoryI: {
    maxPointsPerCourseClassPercentage: number;
    minClassPercentageForFullCredit: number;
    innovativeMethodPoints: number;
    courseImprovementPoints: number;
    examDutiesInvigilationPoints: number;
    valuationDutiesPoints: number;
    examinerPaperSettingPoints: number;
  };
  categoryII: {
    maxCappedScore: number;
    extensionActivityPoints: number;
    coCurricularPoints: number;
    fieldBasedPoints: number;
    systemAdminPoints: number;
    institutionalPoints: number;
    committeePoints: number;
    professionalMembershipPoints: number;
    trainingFdpPoints: number;
    otherDevelopmentPoints: number;
  };
  categoryIII: {
    journalPaperUgcCareFirstAuthor: number;
    journalPaperCoAuthor: number;
    conferencePaper: number;
    bookInternational: number;
    bookNational: number;
    bookChapter: number;
    researchProjectMajor: number;
    researchProjectMinor: number;
    consultancyProject: number;
    phdGuidanceAwarded: number;
    phdGuidanceSubmitted: number;
    pgGuidance: number;
    fdpConducted: number;
    invitedLecture: number;
    conferencePresentation: number;
  };
}

export const DEFAULT_PBAS_SCORING_RULES: PBASScoringRules = {
  categoryI: {
    maxPointsPerCourseClassPercentage: 50,
    minClassPercentageForFullCredit: 80,
    innovativeMethodPoints: 10,
    courseImprovementPoints: 5,
    examDutiesInvigilationPoints: 10,
    valuationDutiesPoints: 10,
    examinerPaperSettingPoints: 10
  },
  categoryII: {
    maxCappedScore: 50,
    extensionActivityPoints: 15,
    coCurricularPoints: 15,
    fieldBasedPoints: 10,
    systemAdminPoints: 15,
    institutionalPoints: 15,
    committeePoints: 10,
    professionalMembershipPoints: 5,
    trainingFdpPoints: 15,
    otherDevelopmentPoints: 10
  },
  categoryIII: {
    journalPaperUgcCareFirstAuthor: 25,
    journalPaperCoAuthor: 15,
    conferencePaper: 10,
    bookInternational: 30,
    bookNational: 20,
    bookChapter: 10,
    researchProjectMajor: 20,
    researchProjectMinor: 10,
    consultancyProject: 10,
    phdGuidanceAwarded: 15,
    phdGuidanceSubmitted: 10,
    pgGuidance: 5,
    fdpConducted: 10,
    invitedLecture: 10,
    conferencePresentation: 5
  }
};

export function calculateCategoryICourseScore(
  course: Partial<CategoryICourse>,
  rules = DEFAULT_PBAS_SCORING_RULES.categoryI
): number {
  let score = 0;
  const scheduled = Number(course.totalClassesScheduled) || 0;
  const conducted = Number(course.totalClassesConducted) || 0;
  let pct = 0;

  if (scheduled > 0) {
    pct = Math.min(100, Math.round((conducted / scheduled) * 100));
  } else if (conducted > 0) {
    pct = 100;
  }

  if (pct >= rules.minClassPercentageForFullCredit) {
    score += rules.maxPointsPerCourseClassPercentage;
  } else if (pct >= 50) {
    score += Math.round((pct / 100) * rules.maxPointsPerCourseClassPercentage);
  }

  if (course.innovativeTeachingMethods && course.innovativeTeachingMethods.trim().length > 5) {
    score += rules.innovativeMethodPoints;
  }
  if (course.courseImprovementActivities && course.courseImprovementActivities.trim().length > 5) {
    score += rules.courseImprovementPoints;
  }

  return score;
}

export function calculateCategoryIExamDutiesScore(
  duties?: Partial<CategoryIExamDuties>,
  rules = DEFAULT_PBAS_SCORING_RULES.categoryI
): number {
  if (!duties) return 0;
  let score = 0;
  if (duties.examinationDuties && duties.examinationDuties.trim().length > 3) {
    score += rules.examDutiesInvigilationPoints;
  }
  if (duties.valuationDuties && duties.valuationDuties.trim().length > 3) {
    score += rules.valuationDutiesPoints;
  }
  if (
    (duties.internalExaminerDuties && duties.internalExaminerDuties.trim().length > 3) ||
    (duties.externalExaminerDuties && duties.externalExaminerDuties.trim().length > 3) ||
    (duties.paperSettingDuties && duties.paperSettingDuties.trim().length > 3)
  ) {
    score += rules.examinerPaperSettingPoints;
  }
  return score;
}

export function calculateCategoryIIActivityScore(
  activity: Partial<CategoryIIActivity>,
  rules = DEFAULT_PBAS_SCORING_RULES.categoryII
): number {
  switch (activity.activityType) {
    case 'EXTENSION':
      return rules.extensionActivityPoints;
    case 'CO_CURRICULAR':
      return rules.coCurricularPoints;
    case 'FIELD_BASED':
      return rules.fieldBasedPoints;
    case 'SYSTEM_ADMIN':
      return rules.systemAdminPoints;
    case 'INSTITUTIONAL':
      return rules.institutionalPoints;
    case 'COMMITTEE':
      return rules.committeePoints;
    case 'PROFESSIONAL_MEMBERSHIP':
      return rules.professionalMembershipPoints;
    case 'TRAINING_FDP':
      return rules.trainingFdpPoints;
    case 'OTHER_DEVELOPMENT':
      return rules.otherDevelopmentPoints;
    default:
      return 10;
  }
}

export function calculateCategoryIIIActivityScore(
  activity: Partial<CategoryIIIActivity>,
  rules = DEFAULT_PBAS_SCORING_RULES.categoryIII
): number {
  switch (activity.activityType) {
    case 'JOURNAL_PAPER': {
      const isCoAuthor =
        activity.authorshipOrRole?.toLowerCase().includes('co-author') ||
        activity.authorshipOrRole?.toLowerCase().includes('second') ||
        activity.authorshipOrRole?.toLowerCase().includes('joint');
      return isCoAuthor ? rules.journalPaperCoAuthor : rules.journalPaperUgcCareFirstAuthor;
    }
    case 'CONFERENCE_PAPER':
      return rules.conferencePaper;
    case 'BOOK': {
      const isIntl = activity.details?.toLowerCase().includes('international') || activity.indexing?.toLowerCase().includes('international');
      return isIntl ? rules.bookInternational : rules.bookNational;
    }
    case 'BOOK_CHAPTER':
      return rules.bookChapter;
    case 'RESEARCH_PROJECT': {
      const isMinor = activity.impactFactorOrFunding?.toLowerCase().includes('minor') || (activity.details && activity.details.toLowerCase().includes('minor'));
      return isMinor ? rules.researchProjectMinor : rules.researchProjectMajor;
    }
    case 'CONSULTANCY':
      return rules.consultancyProject;
    case 'RESEARCH_GUIDANCE': {
      const lower = (activity.details || '') + ' ' + (activity.title || '');
      if (lower.toLowerCase().includes('awarded')) return rules.phdGuidanceAwarded;
      if (lower.toLowerCase().includes('submitted') || lower.toLowerCase().includes('phd')) return rules.phdGuidanceSubmitted;
      return rules.pgGuidance;
    }
    case 'TRAINING_FDP_CONDUCTED':
      return rules.fdpConducted;
    case 'INVITED_LECTURE':
      return rules.invitedLecture;
    case 'CONFERENCE_PRESENTATION':
      return rules.conferencePresentation;
    default:
      return 10;
  }
}

export function calculateFullPBASScore(
  categoryICourses: CategoryICourse[],
  categoryIExamDuties: CategoryIExamDuties,
  categoryIIActivities: CategoryIIActivity[],
  categoryIIIActivities: CategoryIIIActivity[],
  rules = DEFAULT_PBAS_SCORING_RULES
): {
  categoryIScore: number;
  categoryIIScore: number;
  categoryIIIScore: number;
  totalApiScore: number;
  scoreBreakdown: PBASScoreBreakdown;
} {
  // Category I
  let coursesScore = 0;
  (categoryICourses || []).forEach(c => {
    coursesScore += calculateCategoryICourseScore(c, rules.categoryI);
  });
  const examDutiesScore = calculateCategoryIExamDutiesScore(categoryIExamDuties, rules.categoryI);
  const categoryIScore = coursesScore + examDutiesScore;

  // Category II
  let rawCatIIScore = 0;
  (categoryIIActivities || []).forEach(a => {
    rawCatIIScore += calculateCategoryIIActivityScore(a, rules.categoryII);
  });
  const cappedCatIIScore = Math.min(rules.categoryII.maxCappedScore, rawCatIIScore);

  // Category III
  let categoryIIIScore = 0;
  (categoryIIIActivities || []).forEach(a => {
    categoryIIIScore += calculateCategoryIIIActivityScore(a, rules.categoryIII);
  });

  const totalApiScore = categoryIScore + cappedCatIIScore + categoryIIIScore;

  const scoreBreakdown: PBASScoreBreakdown = {
    categoryI: {
      coursesScore,
      examDutiesScore,
      total: categoryIScore
    },
    categoryII: {
      total: rawCatIIScore,
      cappedTotal: cappedCatIIScore
    },
    categoryIII: {
      total: categoryIIIScore
    },
    grandTotal: totalApiScore
  };

  return {
    categoryIScore,
    categoryIIScore: cappedCatIIScore,
    categoryIIIScore,
    totalApiScore,
    scoreBreakdown
  };
}
