/**
 * OSHAR MAARIF - BAMA TURF Logic Engine
 * Horse scoring system: OSHAR SCORE (0–100)
 *
 * Weights:
 *   - Recent performance   : 30%
 *   - Race condition fit   : 25%
 *   - Jockey/trainer perf  : 15%
 *   - Odds value potential : 30%
 */

const WEIGHTS = {
  recentPerformance: 0.30,
  raceConditionFit: 0.25,
  jockeyTrainer: 0.15,
  oddsValue: 0.30,
};

/**
 * Score recent form (last 5 races, most recent = highest weight)
 * Position 1 = 100, 2-3 = 75, 4-6 = 50, 7+ = 20
 */
function scoreRecentPerformance(recentForm) {
  if (!recentForm || recentForm.length === 0) return 40; // neutral default

  const positionScore = (pos) => {
    if (pos === 1) return 100;
    if (pos <= 3) return 75;
    if (pos <= 6) return 50;
    return 20;
  };

  // Decay weights: most recent race counts more
  const decayWeights = [0.35, 0.25, 0.20, 0.12, 0.08];
  let weightedScore = 0;
  let totalWeight = 0;

  recentForm.slice(0, 5).forEach((pos, i) => {
    const w = decayWeights[i] || 0.05;
    weightedScore += positionScore(pos) * w;
    totalWeight += w;
  });

  return totalWeight > 0 ? weightedScore / totalWeight : 40;
}

/**
 * Score how well horse fits current race conditions
 * Combines distance fit + surface fit + track condition adaptation
 */
function scoreRaceConditionFit(horse, race) {
  const distanceFit = horse.distanceFit || 60;
  const surfaceFit = horse.surfaceFit || 60;

  // Age-condition bonus: prime age horses (4-6) get slight boost
  const ageBonus = (horse.age >= 4 && horse.age <= 6) ? 5 : 0;

  // Track condition adaptation (simulate from horse stats)
  const conditionBonus = race.conditions === 'Firm' ? 3
    : race.conditions === 'Good' ? 5
    : race.conditions === 'Soft' ? -2
    : race.conditions === 'Heavy' ? -5
    : 0;

  const raw = (distanceFit * 0.5 + surfaceFit * 0.5) + ageBonus + conditionBonus;
  return Math.min(100, Math.max(0, raw));
}

/**
 * Score jockey + trainer combination
 */
function scoreJockeyTrainer(horse) {
  const jockeyScore = horse.jockey ? horse.jockey.winRate * 300 : 40; // scale ~0-100
  const trainerScore = horse.trainer ? horse.trainer.winRate * 300 : 40;

  // Form multiplier
  const formMultiplier = {
    excellent: 1.15,
    good: 1.0,
    average: 0.85,
    poor: 0.65,
  };

  const jForm = horse.jockey?.form || 'average';
  const jScore = Math.min(100, jockeyScore * (formMultiplier[jForm] || 1.0));

  const tReputation = {
    elite: 1.2,
    good: 1.0,
    average: 0.85,
    poor: 0.7,
  };
  const tRep = horse.trainer?.reputation || 'average';
  const tScore = Math.min(100, trainerScore * (tReputation[tRep] || 1.0));

  return (jScore * 0.55 + tScore * 0.45);
}

/**
 * Score odds value potential
 * Compares estimated fair value with current market odds
 * Higher score = better value relative to implied probability
 */
function scoreOddsValue(horse, allHorses) {
  const odds = horse.odds;
  if (!odds || odds <= 0) return 50;

  // Market implied probability
  const impliedProb = 1 / odds;

  // Estimate baseline performance score
  const perfScore = scoreRecentPerformance(horse.recentForm) / 100;

  // Fitness & form composite
  const fitness = (horse.fitnessScore || 50) / 100;
  const condFit = ((horse.distanceFit || 60) + (horse.surfaceFit || 60)) / 200;

  // Internal probability estimate (naive)
  const internalEstimate = (perfScore * 0.4 + fitness * 0.3 + condFit * 0.3);

  // Total internal estimates across field (for normalization)
  const fieldTotal = allHorses.reduce((sum, h) => {
    const p = (scoreRecentPerformance(h.recentForm) / 100) * 0.4
      + ((h.fitnessScore || 50) / 100) * 0.3
      + (((h.distanceFit || 60) + (h.surfaceFit || 60)) / 200) * 0.3;
    return sum + p;
  }, 0);

  const normalizedEstimate = fieldTotal > 0 ? internalEstimate / fieldTotal : impliedProb;

  // Value ratio: if our estimate > market, it's a value bet
  const valueRatio = normalizedEstimate / (impliedProb || 0.01);

  // Scale to 0-100: ratio=1 → 50, ratio=2 → ~85, ratio=0.5 → ~25
  const score = 50 + (valueRatio - 1) * 35;
  return Math.min(100, Math.max(0, score));
}

/**
 * Main OSHAR SCORE calculator
 * Returns full scoring breakdown + final score
 */
function calculateOsharScore(horse, race, allHorses) {
  const recentPerf = scoreRecentPerformance(horse.recentForm);
  const conditionFit = scoreRaceConditionFit(horse, race);
  const jockeyTrainer = scoreJockeyTrainer(horse);
  const oddsValue = scoreOddsValue(horse, allHorses);

  const finalScore = (
    recentPerf * WEIGHTS.recentPerformance
    + conditionFit * WEIGHTS.raceConditionFit
    + jockeyTrainer * WEIGHTS.jockeyTrainer
    + oddsValue * WEIGHTS.oddsValue
  );

  return {
    osharScore: parseFloat(finalScore.toFixed(1)),
    breakdown: {
      recentPerformance: parseFloat(recentPerf.toFixed(1)),
      raceConditionFit: parseFloat(conditionFit.toFixed(1)),
      jockeyTrainer: parseFloat(jockeyTrainer.toFixed(1)),
      oddsValue: parseFloat(oddsValue.toFixed(1)),
    },
    weights: WEIGHTS,
  };
}

/**
 * Score all horses in a race and return ranked list
 */
function scoreRace(race) {
  const horses = race.horses.filter(h => !h.scratched);

  const scoredHorses = horses.map(horse => {
    const scoring = calculateOsharScore(horse, race, horses);
    return {
      ...horse,
      ...scoring,
    };
  });

  // Rank by OSHAR SCORE descending
  scoredHorses.sort((a, b) => b.osharScore - a.osharScore);
  scoredHorses.forEach((h, i) => { h.rank = i + 1; });

  return scoredHorses;
}

module.exports = {
  calculateOsharScore,
  scoreRace,
  scoreRecentPerformance,
  scoreRaceConditionFit,
  scoreJockeyTrainer,
  scoreOddsValue,
  WEIGHTS,
};
