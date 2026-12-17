/**
 * Modular Rule-Based Skill Matching Engine (v1)
 * Transparent weighted calculation:
 * - Skill compatibility: 35%
 * - Location compatibility: 25%
 * - Availability: 20%
 * - Experience: 10%
 * - Rating: 10%
 *
 * Designed modularly so an ML/vector model can be plugged in later via the same interface.
 */

const WEIGHTS = {
  skills: 0.35,
  location: 0.25,
  availability: 0.2,
  experience: 0.1,
  rating: 0.1,
};

const EXPERIENCE_RANK = {
  Any: 0,
  Beginner: 1,
  Intermediate: 2,
  Expert: 3,
};

const normalizeText = (val = '') => String(val).trim().toLowerCase();

const tokenizeSkill = (skill = '') =>
  normalizeText(skill)
    .replace(/[^a-z0-9+#.\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

const skillsAreCompatible = (requiredSkill, workerSkill) => {
  const reqNorm = normalizeText(requiredSkill);
  const wrkNorm = normalizeText(workerSkill);
  if (!reqNorm || !wrkNorm) return false;
  if (reqNorm === wrkNorm) return true;
  if (wrkNorm.includes(reqNorm) || reqNorm.includes(wrkNorm)) return true;

  const reqTokens = tokenizeSkill(reqNorm);
  const wrkTokens = tokenizeSkill(wrkNorm);
  if (!reqTokens.length || !wrkTokens.length) return false;
  const overlap = reqTokens.filter((t) => wrkTokens.includes(t));
  return overlap.length / Math.max(reqTokens.length, wrkTokens.length) >= 0.5;
};

const computeSkillScore = (requiredSkills = [], workerSkills = []) => {
  if (!requiredSkills.length) {
    return { score: 80, matchingSkills: [], missingSkills: [], note: 'No specific skills restricted' };
  }
  if (!workerSkills.length) {
    return {
      score: 0,
      matchingSkills: [],
      missingSkills: [...requiredSkills],
      note: 'Worker has not listed skills yet',
    };
  }

  const matchingSkills = [];
  const missingSkills = [];

  for (const req of requiredSkills) {
    const matched = workerSkills.some((ws) => skillsAreCompatible(req, ws));
    if (matched) {
      matchingSkills.push(req);
    } else {
      missingSkills.push(req);
    }
  }

  const ratio = matchingSkills.length / requiredSkills.length;
  const score = Math.round(ratio * 100);
  const note =
    matchingSkills.length === requiredSkills.length
      ? `Matches all ${requiredSkills.length} required skill(s)`
      : matchingSkills.length > 0
      ? `Matches ${matchingSkills.length} of ${requiredSkills.length} required skill(s)`
      : 'No direct overlap with required skills';

  return { score, matchingSkills, missingSkills, note };
};

const computeLocationScore = (taskLocation = '', workMode = 'On-site', workerLocation = '', preferredLocation = '', workerModes = []) => {
  if (workMode === 'Remote') {
    const supportsRemote = !workerModes.length || workerModes.includes('Remote');
    return {
      score: supportsRemote ? 100 : 75,
      note: supportsRemote ? 'Remote task compatible with remote availability' : 'Remote task (worker prefers on-site)',
    };
  }

  const taskCity = normalizeText(taskLocation).split(',')[0].trim();
  const candidates = [workerLocation, preferredLocation]
    .map((loc) => normalizeText(loc).split(',')[0].trim())
    .filter(Boolean);

  if (!taskCity || !candidates.length) {
    return { score: 45, note: 'Location details partially available' };
  }

  const exactMatch = candidates.some((c) => c === taskCity);
  if (exactMatch) {
    return { score: 100, note: `Located in ${taskLocation}` };
  }

  const partialMatch = candidates.some((c) => c.includes(taskCity) || taskCity.includes(c));
  if (partialMatch) {
    return { score: 80, note: `Nearby / regional match for ${taskLocation}` };
  }

  if (workMode === 'Hybrid') {
    return { score: 65, note: `Hybrid task; worker is in ${preferredLocation || workerLocation}` };
  }

  return {
    score: 25,
    note: `Worker based in ${preferredLocation || workerLocation} (task is in ${taskLocation})`,
  };
};

const computeAvailabilityScore = (taskPreferred = 'Flexible', workerAvailability = 'Flexible') => {
  if (workerAvailability === 'Unavailable') {
    return { score: 10, note: 'Currently marked unavailable' };
  }
  if (workerAvailability === 'Flexible' || workerAvailability === 'Full-time') {
    return { score: 100, note: `${workerAvailability} availability fits task schedule` };
  }
  if (normalizeText(taskPreferred) === normalizeText(workerAvailability)) {
    return { score: 100, note: `Matches ${workerAvailability} schedule` };
  }
  if (workerAvailability === 'Part-time' || workerAvailability === 'Weekends' || workerAvailability === 'Evenings') {
    return { score: 75, note: `Available ${workerAvailability}` };
  }
  return { score: 60, note: `Availability: ${workerAvailability}` };
};

const computeExperienceScore = (requiredExperience = 'Any', workerLevel = 'Beginner', experienceYears = 0) => {
  const reqRank = EXPERIENCE_RANK[requiredExperience] ?? 0;
  const wrkRank = EXPERIENCE_RANK[workerLevel] ?? 1;

  if (reqRank === 0) {
    const bonus = Math.min(100, 75 + experienceYears * 5);
    return { score: Math.round(bonus), note: `${workerLevel} (${experienceYears} yrs experience)` };
  }

  if (wrkRank >= reqRank) {
    return { score: 100, note: `Meets ${requiredExperience} requirement (${workerLevel}, ${experienceYears} yrs)` };
  }

  if (reqRank - wrkRank === 1) {
    return { score: 65, note: `${workerLevel} level (task prefers ${requiredExperience})` };
  }

  return { score: 35, note: `${workerLevel} level (task requests ${requiredExperience})` };
};

const computeRatingScore = (averageRating = 0, reviewCount = 0) => {
  if (!reviewCount || averageRating <= 0) {
    // Neutral baseline so new workers are not unfairly penalized to 0
    return { score: 60, note: 'New provider (no reviews yet)' };
  }
  const score = Math.round((Math.min(5, Math.max(0, averageRating)) / 5) * 100);
  return {
    score,
    note: `${averageRating.toFixed(1)}★ from ${reviewCount} review${reviewCount === 1 ? '' : 's'}`,
  };
};

const getMatchTier = (overallScore) => {
  if (overallScore >= 80) return 'strong';
  if (overallScore >= 60) return 'moderate';
  return 'low';
};

const calculateTaskWorkerMatch = (task, workerUser, skillProfile) => {
  const workerSkills = skillProfile?.skills || [];
  const workerLocation = workerUser?.location || '';
  const preferredLocation = skillProfile?.preferredLocation || workerLocation;
  const workerModes = skillProfile?.workModes || [];
  const workerAvailability = skillProfile?.availability || 'Flexible';
  const workerLevel = skillProfile?.experienceLevel || 'Beginner';
  const experienceYears = skillProfile?.experienceYears || 0;
  const averageRating = workerUser?.averageRating || 0;
  const reviewCount = workerUser?.reviewCount || 0;

  const skillRes = computeSkillScore(task?.requiredSkills || [], workerSkills);
  const locationRes = computeLocationScore(
    task?.location,
    task?.workMode,
    workerLocation,
    preferredLocation,
    workerModes
  );
  const availabilityRes = computeAvailabilityScore(task?.preferredAvailability, workerAvailability);
  const experienceRes = computeExperienceScore(task?.requiredExperience, workerLevel, experienceYears);
  const ratingRes = computeRatingScore(averageRating, reviewCount);

  const weightedTotal =
    skillRes.score * WEIGHTS.skills +
    locationRes.score * WEIGHTS.location +
    availabilityRes.score * WEIGHTS.availability +
    experienceRes.score * WEIGHTS.experience +
    ratingRes.score * WEIGHTS.rating;

  const overallScore = Math.round(weightedTotal);
  const tier = getMatchTier(overallScore);

  const reasons = [
    skillRes.note,
    locationRes.note,
    availabilityRes.note,
    experienceRes.note,
    ratingRes.note,
  ];

  return {
    method: 'rule-based-weighted-v1',
    overallScore,
    tier,
    matchingSkills: skillRes.matchingSkills,
    missingSkills: skillRes.missingSkills,
    reasons,
    factors: {
      skills: {
        label: 'Skill Compatibility',
        weightPercent: 35,
        score: skillRes.score,
        weightedPoints: Number((skillRes.score * WEIGHTS.skills).toFixed(1)),
        note: skillRes.note,
      },
      location: {
        label: 'Location Compatibility',
        weightPercent: 25,
        score: locationRes.score,
        weightedPoints: Number((locationRes.score * WEIGHTS.location).toFixed(1)),
        note: locationRes.note,
      },
      availability: {
        label: 'Availability',
        weightPercent: 20,
        score: availabilityRes.score,
        weightedPoints: Number((availabilityRes.score * WEIGHTS.availability).toFixed(1)),
        note: availabilityRes.note,
      },
      experience: {
        label: 'Experience',
        weightPercent: 10,
        score: experienceRes.score,
        weightedPoints: Number((experienceRes.score * WEIGHTS.experience).toFixed(1)),
        note: experienceRes.note,
      },
      rating: {
        label: 'Rating',
        weightPercent: 10,
        score: ratingRes.score,
        weightedPoints: Number((ratingRes.score * WEIGHTS.rating).toFixed(1)),
        note: ratingRes.note,
      },
    },
  };
};

module.exports = {
  WEIGHTS,
  calculateTaskWorkerMatch,
};
