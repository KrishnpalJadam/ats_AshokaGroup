import { JOB_STATUSES } from '../types';

function normalizeToken(value = '') {
  return String(value).trim().toLowerCase();
}

function parseMinExperience(expRange = '') {
  const match = String(expRange).match(/\d+/);
  return match ? Number(match[0]) : 0;
}

function computeSkillAnalysis(candidate, job) {
  const candidateSkills = Array.isArray(candidate?.skills) ? candidate.skills : [];
  const requiredSkills = Array.isArray(job?.requiredSkills) ? job.requiredSkills : [];
  const titleText = `${candidate?.currentTitle || ''} ${candidate?.resumeSummary || ''}`.toLowerCase();
  const jobTitleText = normalizeToken(job?.title || '');

  const isCafeManagerToChef =
    (titleText.includes('cafe manager') || titleText.includes('store manager')) &&
    jobTitleText.includes('continental chef');

  if (isCafeManagerToChef) {
    return {
      matchScore: 35,
      relevantSkills: ['Inventory Control', 'Hygiene Standards', 'Staff Supervision'],
      missingSkills: ['Continental Cuisine', 'Menu Engineering', 'Food Costing'],
      isRoleMismatch: true,
      mismatchReason:
        'Candidate background is in Cafe / Store Operations Management rather than specialized Continental culinary preparation.',
    };
  }

  const candidateSkillSet = candidateSkills.map((s) => normalizeToken(s));
  const relevantSkills = [];
  const missingSkills = [];

  for (const reqSkill of requiredSkills) {
    const reqLower = normalizeToken(reqSkill);
    const matched =
      candidateSkillSet.some(
        (cs) => cs.includes(reqLower) || reqLower.includes(cs),
      ) || titleText.includes(reqLower);

    if (matched) {
      relevantSkills.push(reqSkill);
    } else {
      missingSkills.push(reqSkill);
    }
  }

  // Title keyword affinity bonus
  const jobWords = jobTitleText.split(/\s+/).filter((w) => w.length > 3);
  const titleMatches = jobWords.filter((w) => titleText.includes(w)).length;
  const skillRatio =
    requiredSkills.length > 0 ? relevantSkills.length / requiredSkills.length : 0.65;
  const minExp = parseMinExperience(job?.experienceRange);
  const candExp = Number(candidate?.totalExperienceYears) || 0;
  const expScore = candExp >= minExp ? 22 : Math.max(8, Math.round((candExp / Math.max(1, minExp)) * 20));
  const titleBonus = Math.min(20, titleMatches * 12);

  const rawScore = Math.round(skillRatio * 58 + expScore + titleBonus);
  const matchScore = Math.max(25, Math.min(96, rawScore));

  // Ensure relevantSkills is never awkwardly empty when candidate has matching domain words
  if (relevantSkills.length === 0 && candidateSkills.length > 0 && matchScore >= 55) {
    relevantSkills.push(candidateSkills[0]);
  }

  const isRoleMismatch = matchScore < 55;

  return {
    matchScore,
    relevantSkills,
    missingSkills,
    isRoleMismatch,
    mismatchReason: isRoleMismatch
      ? `Skill alignment (${matchScore}%) is below threshold for ${job?.title || 'this role'}. Consider alternative open roles in this workspace.`
      : '',
  };
}

/**
 * Deterministic mock AI resume screening analyzer.
 * Provides recommendation insights only — Ashoka Group HR makes all final decisions.
 */
export function resolveApplicationScreening(app, workspaceJobs = [], candidateOverride = null) {
  const candidate = candidateOverride || app?.candidate || null;
  const job = app?.job || null;
  const fallback = evaluateCandidateScreening(candidate, job, workspaceJobs);

  if (app?.screeningAnalysis && typeof app.screeningAnalysis === 'object') {
    const score =
      app.screeningAnalysis.matchScore !== undefined
        ? Math.round(Number(app.screeningAnalysis.matchScore))
        : app.screeningScore !== null && app.screeningScore !== undefined
          ? Math.round(Number(app.screeningScore))
          : fallback.matchScore;
    return {
      ...fallback,
      ...app.screeningAnalysis,
      matchScore: score,
      isRoleMismatch:
        app.screeningAnalysis.isRoleMismatch !== undefined
          ? Boolean(app.screeningAnalysis.isRoleMismatch)
          : score < 55,
    };
  }

  if (app?.screeningScore !== null && app?.screeningScore !== undefined) {
    const score = Math.round(Number(app.screeningScore));
    return {
      ...fallback,
      matchScore: score,
      isRoleMismatch: score < 55,
      recommendationLabel:
        score < 55
          ? 'Role Mismatch — Consider Reassignment'
          : score < 75
            ? 'Moderate Match — HR Review'
            : 'Strong Match',
    };
  }

  return fallback;
}

export function evaluateCandidateScreening(candidate, job, workspaceJobs = []) {
  if (!candidate || !job) {
    return {
      matchScore: 0,
      relevantSkills: [],
      missingSkills: [],
      experienceComparison: 'No data available',
      isRoleMismatch: false,
      mismatchReason: '',
      recommendationLabel: 'Pending Review',
      alternativeJobs: [],
    };
  }

  const analysis = computeSkillAnalysis(candidate, job);
  const minExp = parseMinExperience(job.experienceRange);
  const candExp = Number(candidate.totalExperienceYears) || 0;

  let experienceComparison = `${candExp} yrs candidate experience vs ${job.experienceRange || '0-2 yrs'} required`;
  if (candExp >= minExp) {
    experienceComparison += ' (Meets requirement)';
  } else {
    experienceComparison += ' (Below preferred minimum)';
  }

  let recommendationLabel = 'Strong Match';
  if (analysis.matchScore < 55) {
    recommendationLabel = 'Role Mismatch — Consider Reassignment';
  } else if (analysis.matchScore < 75) {
    recommendationLabel = 'Moderate Match — HR Review';
  }

  const alternativeJobs = workspaceJobs
    .filter((otherJob) => otherJob.id !== job.id && otherJob.status === JOB_STATUSES.PUBLISHED)
    .map((otherJob) => {
      const alt = computeSkillAnalysis(candidate, otherJob);
      return {
        job: otherJob,
        matchScore: alt.matchScore,
        relevantSkills: alt.relevantSkills,
      };
    })
    .filter((item) => item.matchScore > analysis.matchScore || item.matchScore >= 60)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 3);

  return {
    ...analysis,
    experienceComparison,
    recommendationLabel,
    alternativeJobs,
  };
}

function normalizePhone(phone = '') {
  return String(phone).replace(/\D/g, '').slice(-10);
}

/**
 * Detects potential duplicate candidate records within a workspace list
 * based on matching email, phone number, or full name.
 */
export function findPotentialDuplicateCandidates(candidates = []) {
  const duplicates = [];

  for (let i = 0; i < candidates.length; i += 1) {
    for (let j = i + 1; j < candidates.length; j += 1) {
      const a = candidates[i];
      const b = candidates[j];

      const sameEmail =
        a.email && b.email && a.email.trim().toLowerCase() === b.email.trim().toLowerCase();
      const phoneA = normalizePhone(a.phone);
      const phoneB = normalizePhone(b.phone);
      const samePhone = phoneA.length >= 8 && phoneA === phoneB;
      const sameName =
        a.fullName &&
        b.fullName &&
        a.fullName.trim().toLowerCase() === b.fullName.trim().toLowerCase();

      if (sameEmail || samePhone || sameName) {
        const reasons = [];
        if (sameEmail) reasons.push('Matching Email');
        if (samePhone) reasons.push('Matching Phone Number');
        if (sameName) reasons.push('Matching Name');

        duplicates.push({
          id: `dup-${a.id}-${b.id}`,
          primary: a,
          duplicate: b,
          reasons,
        });
      }
    }
  }

  return duplicates;
}
