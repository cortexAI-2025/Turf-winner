/**
 * OSHAR MAARIF - Value Bet Detection Engine
 *
 * Compares AI probability vs market implied probability
 * Tags: VALUE BET | FAIR | OVERVALUED
 */

const { getMarketImpliedProbability } = require('./probability');

// Thresholds for value classification
const VALUE_THRESHOLD = 1.20;    // AI prob ≥ 120% of market → VALUE BET
const FAIR_THRESHOLD = 0.85;     // AI prob ≥ 85% of market  → FAIR
// Below FAIR_THRESHOLD → OVERVALUED

/**
 * Classify a horse as VALUE BET / FAIR / OVERVALUED
 */
function classifyValueBet(horse) {
  const marketImplied = getMarketImpliedProbability(horse.odds);
  const aiProb = horse.winProbability;

  if (!marketImplied || marketImplied === 0) {
    return { tag: 'FAIR', valueRatio: 1.0, marketImplied, aiProbability: aiProb };
  }

  const valueRatio = aiProb / marketImplied;

  let tag;
  let color;
  if (valueRatio >= VALUE_THRESHOLD) {
    tag = 'VALUE BET';
    color = 'green';
  } else if (valueRatio >= FAIR_THRESHOLD) {
    tag = 'FAIR';
    color = 'blue';
  } else {
    tag = 'OVERVALUED';
    color = 'red';
  }

  // Edge = expected value calculation
  // EV = (probability of win × profit) - (probability of loss × stake)
  const winProb = aiProb / 100;
  const ev = (winProb * (horse.odds - 1)) - (1 - winProb);

  return {
    tag,
    color,
    valueRatio: parseFloat(valueRatio.toFixed(2)),
    marketImplied: parseFloat(marketImplied.toFixed(1)),
    aiProbability: aiProb,
    expectedValue: parseFloat(ev.toFixed(3)),
    isPositiveEV: ev > 0,
  };
}

/**
 * Apply value bet classification to all horses in a race
 */
function detectValueBets(horsesWithProbabilities) {
  return horsesWithProbabilities.map(horse => ({
    ...horse,
    valueBet: classifyValueBet(horse),
  }));
}

/**
 * Get top value bets from a race (sorted by EV)
 */
function getTopValueBets(analyzedHorses, maxCount = 3) {
  return analyzedHorses
    .filter(h => h.valueBet?.isPositiveEV)
    .sort((a, b) => (b.valueBet?.expectedValue || 0) - (a.valueBet?.expectedValue || 0))
    .slice(0, maxCount);
}

module.exports = {
  classifyValueBet,
  detectValueBets,
  getTopValueBets,
  VALUE_THRESHOLD,
  FAIR_THRESHOLD,
};
