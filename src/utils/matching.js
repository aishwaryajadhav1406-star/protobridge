// Simple rule-based Smart Matching engine for ProtoBridge.
// Scores how well a student team + available lab equipment fit an industry challenge.

function normalizeText(value) {
  return String(value || '').trim().toLowerCase();
}

function skillsOverlap(requiredSkill, teamSkill) {
  const req = normalizeText(requiredSkill);
  const owned = normalizeText(teamSkill);
  if (!req || !owned) return false;
  return owned === req || owned.includes(req) || req.includes(owned);
}

function resourceMatchesRequirement(equipmentKeyword, resource) {
  const keyword = normalizeText(equipmentKeyword);
  if (!keyword) return false;
  const haystack = normalizeText(
    `${resource.name} ${resource.category} ${resource.specifications}`
  );
  return haystack.includes(keyword);
}

export function calculateMatchScore(challenge, team, resources) {
  const requiredSkills = challenge.requiredSkills || [];
  const teamSkills = team.skills || [];
  const requiredEquipment = challenge.requiredEquipment || [];
  const availableResources = (resources || []).filter(
    (item) => item.availability === 'Available'
  );

  const matchedSkills = [];
  const missingSkills = [];

  requiredSkills.forEach((reqSkill) => {
    const hasMatch = teamSkills.some((teamSkill) =>
      skillsOverlap(reqSkill, teamSkill)
    );
    if (hasMatch) {
      matchedSkills.push(reqSkill);
    } else {
      missingSkills.push(reqSkill);
    }
  });

  const matchedEquipment = [];
  const missingEquipment = [];
  const matchedResourceItems = [];

  requiredEquipment.forEach((eqKeyword) => {
    const matchingItems = availableResources.filter((res) =>
      resourceMatchesRequirement(eqKeyword, res)
    );
    if (matchingItems.length > 0) {
      matchedEquipment.push(eqKeyword);
      matchingItems.forEach((item) => {
        if (!matchedResourceItems.some((existing) => existing.id === item.id)) {
          matchedResourceItems.push(item);
        }
      });
    } else {
      missingEquipment.push(eqKeyword);
    }
  });

  // 70% weight for team skill alignment, 30% weight for available equipment readiness
  const skillRatio =
    requiredSkills.length > 0
      ? matchedSkills.length / requiredSkills.length
      : 1;
  const equipmentRatio =
    requiredEquipment.length > 0
      ? matchedEquipment.length / requiredEquipment.length
      : 1;

  const skillScore = Math.round(skillRatio * 70);
  const equipmentScore = Math.round(equipmentRatio * 30);
  const totalScore = Math.min(100, skillScore + equipmentScore);

  return {
    totalScore,
    skillScore,
    equipmentScore,
    matchedSkills,
    missingSkills,
    matchedEquipment,
    missingEquipment,
    matchedResourceItems,
  };
}

