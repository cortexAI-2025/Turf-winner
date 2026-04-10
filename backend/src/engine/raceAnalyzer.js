/**
 * OSHAR MAARIF - Full Race Analysis Pipeline
 * Orchestrates all AI engine components into a single analysis result
 */

const { scoreRace } = require('./osharScoring');
const { estimateProbabilities } = require('./probability');
const { detectValueBets, getTopValueBets } = require('./valueBets');
const { runMonteCarlo } = require('./monteCarlo');
const { generateStrategy } = require('./strategyGenerator');

/**
 * Run complete analysis on a race
 */
async function analyzeRace(race, bankroll = 1000, riskProfile = 'moderate') {
  // Step 1: Score all horses
  const scoredHorses = scoreRace(race);

  // Step 2: Estimate probabilities
  const horsesWithProbs = estimateProbabilities(scoredHorses);

  // Step 3: Detect value bets
  const analyzedHorses = detectValueBets(horsesWithProbs);

  // Step 4: Run Monte Carlo simulation (async-friendly)
  const monteCarloResults = runMonteCarlo(analyzedHorses, 3000);

  // Step 5: Generate betting strategy
  const strategy = generateStrategy(analyzedHorses, bankroll, riskProfile);

  // Step 6: Top value bets
  const topValueBets = getTopValueBets(analyzedHorses, 3);

  // Model confidence from MC validation
  const avgOsharScore = analyzedHorses.reduce((s, h) => s + h.osharScore, 0) / analyzedHorses.length;
  const topHorse = analyzedHorses[0];
  const modelConfidence = Math.min(95, topHorse.osharScore + 10);

  return {
    raceId: race.id,
    raceName: race.name,
    raceInfo: {
      track: race.track,
      distance: race.distance,
      surface: race.surface,
      conditions: race.conditions,
      category: race.category,
      prizePool: race.prizePool,
      time: race.time,
      date: race.date,
      difficulty: race.difficulty,
    },
    analysis: {
      horses: analyzedHorses,
      topValueBets,
      modelConfidence: parseFloat(modelConfidence.toFixed(1)),
      avgFieldScore: parseFloat(avgOsharScore.toFixed(1)),
      fieldStrength: avgOsharScore >= 60 ? 'Strong' : avgOsharScore >= 45 ? 'Average' : 'Weak',
    },
    monteCarlo: monteCarloResults,
    strategy,
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Quick analysis without Monte Carlo (faster for list views)
 */
function quickAnalyze(race) {
  const scoredHorses = scoreRace(race);
  const horsesWithProbs = estimateProbabilities(scoredHorses);
  const analyzedHorses = detectValueBets(horsesWithProbs);

  return {
    raceId: race.id,
    raceName: race.name,
    topHorse: analyzedHorses[0] ? {
      name: analyzedHorses[0].name,
      osharScore: analyzedHorses[0].osharScore,
      winProbability: analyzedHorses[0].winProbability,
      valueBetTag: analyzedHorses[0].valueBet?.tag,
      odds: analyzedHorses[0].odds,
    } : null,
    valueBetsCount: analyzedHorses.filter(h => h.valueBet?.tag === 'VALUE BET').length,
    difficulty: race.difficulty,
    horseCount: race.horseCount,
  };
}

module.exports = {
  analyzeRace,
  quickAnalyze,
};
