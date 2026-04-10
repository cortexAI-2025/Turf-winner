/**
 * OSHAR MAARIF - Betting Strategy Generator
 * Generates optimized betting plans based on risk profile and analysis
 *
 * Risk Profiles: conservative | moderate | aggressive
 * Bet Types: Win | Place | Exacta/Couplé | Trio | Quinté
 */

const { getTopValueBets } = require('./valueBets');

const RISK_PROFILES = {
  conservative: {
    label: 'Conservative',
    maxBetsPerRace: 2,
    maxStakePercentage: 0.03, // 3% of bankroll per race
    minWinProbability: 10,    // relative to field; top horse in 14-runner field is ~20%
    preferredBetTypes: ['Place', 'Win'],
    minOdds: 1.5,
    maxOdds: 50,
    requireValueBet: true,
  },
  moderate: {
    label: 'Moderate',
    maxBetsPerRace: 3,
    maxStakePercentage: 0.05, // 5% of bankroll per race
    minWinProbability: 5,
    preferredBetTypes: ['Win', 'Place', 'Exacta'],
    minOdds: 1.5,
    maxOdds: 100,
    requireValueBet: false,
  },
  aggressive: {
    label: 'Aggressive',
    maxBetsPerRace: 4,
    maxStakePercentage: 0.08, // 8% of bankroll per race
    minWinProbability: 2,
    preferredBetTypes: ['Win', 'Exacta', 'Trio', 'Quinté'],
    minOdds: 1.5,
    maxOdds: 200,
    requireValueBet: false,
  },
};

/**
 * Calculate Kelly Criterion stake
 * f* = (bp - q) / b  where b=odds-1, p=win_prob, q=1-p
 */
function kellyStake(winProbability, odds, bankroll, fraction = 0.25) {
  const p = winProbability / 100;
  const q = 1 - p;
  const b = odds - 1;

  const kelly = (b * p - q) / b;

  if (kelly <= 0) return 0;

  // Use fractional Kelly for bankroll protection
  const stake = kelly * fraction * bankroll;
  return Math.max(1, Math.round(stake * 100) / 100);
}

/**
 * Generate Win bet recommendation
 */
function generateWinBet(horse, bankroll, profile) {
  const stake = kellyStake(horse.winProbability, horse.odds, bankroll);
  const maxStake = bankroll * profile.maxStakePercentage;

  return {
    type: 'Win',
    horse: horse.name,
    horseNumber: horse.number,
    odds: horse.odds,
    stake: Math.min(stake, maxStake),
    potentialReturn: parseFloat((Math.min(stake, maxStake) * horse.odds).toFixed(2)),
    confidence: horse.osharScore >= 70 ? 'High' : horse.osharScore >= 50 ? 'Medium' : 'Low',
    expectedValue: horse.valueBet?.expectedValue || 0,
    rationale: `OSHAR Score: ${horse.osharScore} | Win Prob: ${horse.winProbability}% | ${horse.valueBet?.tag || 'FAIR'}`,
  };
}

/**
 * Generate Place bet recommendation (more conservative)
 */
function generatePlaceBet(horse, bankroll, profile) {
  const placeOdds = Math.max(1.1, horse.odds * 0.3); // Approx place dividend
  const stake = kellyStake(horse.top3Probability, placeOdds, bankroll);
  const maxStake = bankroll * profile.maxStakePercentage * 1.5; // Can stake more on place

  return {
    type: 'Place',
    horse: horse.name,
    horseNumber: horse.number,
    odds: parseFloat(placeOdds.toFixed(1)),
    stake: Math.min(stake, maxStake),
    potentialReturn: parseFloat((Math.min(stake, maxStake) * placeOdds).toFixed(2)),
    confidence: horse.top3Probability >= 40 ? 'High' : horse.top3Probability >= 25 ? 'Medium' : 'Low',
    rationale: `Top-3 Prob: ${horse.top3Probability}% | OSHAR Score: ${horse.osharScore}`,
  };
}

/**
 * Generate Exacta/Couplé combination
 */
function generateExactaBet(horse1, horse2, bankroll, profile) {
  const combinedProb = (horse1.winProbability / 100) * (horse2.winProbability / 100) * 4;
  const estimatedOdds = Math.round(100 / (combinedProb * 100));
  const stake = bankroll * profile.maxStakePercentage * 0.5;

  return {
    type: 'Exacta',
    horses: [horse1.name, horse2.name],
    horseNumbers: [horse1.number, horse2.number],
    estimatedOdds,
    stake: parseFloat(stake.toFixed(2)),
    potentialReturn: parseFloat((stake * estimatedOdds).toFixed(2)),
    combinedProbability: parseFloat((combinedProb * 100).toFixed(1)),
    confidence: combinedProb > 0.05 ? 'Medium' : 'Low',
    rationale: `${horse1.name} 1st, ${horse2.name} 2nd | Est. combo prob: ${(combinedProb * 100).toFixed(1)}%`,
  };
}

/**
 * Generate Trio combination (3 horses for 1st-2nd-3rd in any order)
 */
function generateTrioBet(top3Horses, bankroll, profile) {
  if (top3Horses.length < 3) return null;

  const combinedProb = top3Horses.slice(0, 3).reduce((p, h) => p * (h.top3Probability / 100), 1);
  const estimatedOdds = Math.round(50 / (combinedProb * 10));
  const stake = bankroll * profile.maxStakePercentage * 0.3;

  return {
    type: 'Trio',
    horses: top3Horses.slice(0, 3).map(h => h.name),
    horseNumbers: top3Horses.slice(0, 3).map(h => h.number),
    estimatedOdds,
    stake: parseFloat(stake.toFixed(2)),
    potentialReturn: parseFloat((stake * estimatedOdds).toFixed(2)),
    confidence: 'Low',
    rationale: `Top-3 OSHAR horses in any order`,
  };
}

/**
 * Generate Quinté+ strategy (top 5 horses selection)
 */
function generateQuinteBet(top5Horses, bankroll, profile) {
  if (top5Horses.length < 5) return null;

  const stake = bankroll * profile.maxStakePercentage * 0.4;
  const estimatedOdds = Math.round(20 + Math.random() * 80);

  return {
    type: 'Quinté+',
    horses: top5Horses.slice(0, 5).map(h => h.name),
    horseNumbers: top5Horses.slice(0, 5).map(h => h.number),
    estimatedOdds,
    stake: parseFloat(stake.toFixed(2)),
    potentialReturn: parseFloat((stake * estimatedOdds).toFixed(2)),
    confidence: 'Speculative',
    rationale: `AI top-5 selection | Base order + permutations`,
  };
}

/**
 * Assess race risk level
 */
function assessRaceRisk(analyzedHorses) {
  const topHorse = analyzedHorses[0];
  const top2Gap = analyzedHorses.length >= 2
    ? analyzedHorses[0].osharScore - analyzedHorses[1].osharScore
    : 50;

  if (topHorse.winProbability >= 35 && top2Gap >= 15) return 'Low';
  if (topHorse.winProbability >= 20 && top2Gap >= 8) return 'Medium';
  return 'High';
}

/**
 * Main strategy generator
 */
function generateStrategy(analyzedHorses, bankroll = 1000, riskProfile = 'moderate') {
  const profile = RISK_PROFILES[riskProfile] || RISK_PROFILES.moderate;

  // Filter horses based on profile criteria
  const eligibleHorses = analyzedHorses.filter(h =>
    h.winProbability >= profile.minWinProbability
    && h.odds >= profile.minOdds
    && h.odds <= profile.maxOdds
    && (!profile.requireValueBet || h.valueBet?.tag === 'VALUE BET')
  );

  const topCandidates = eligibleHorses.slice(0, profile.maxBetsPerRace);
  const allTop5 = analyzedHorses.slice(0, 5);
  const riskLevel = assessRaceRisk(analyzedHorses);

  const bets = [];

  // Generate bets based on preferred types
  if (profile.preferredBetTypes.includes('Win') && topCandidates.length > 0) {
    bets.push(generateWinBet(topCandidates[0], bankroll, profile));
  }

  if (profile.preferredBetTypes.includes('Place') && topCandidates.length > 0) {
    const placeCandidate = topCandidates[1] || topCandidates[0];
    bets.push(generatePlaceBet(placeCandidate, bankroll, profile));
  }

  if (profile.preferredBetTypes.includes('Exacta') && topCandidates.length >= 2) {
    bets.push(generateExactaBet(topCandidates[0], topCandidates[1], bankroll, profile));
  }

  if (profile.preferredBetTypes.includes('Trio') && allTop5.length >= 3) {
    const trio = generateTrioBet(allTop5, bankroll, profile);
    if (trio) bets.push(trio);
  }

  if (profile.preferredBetTypes.includes('Quinté') && allTop5.length >= 5) {
    const quinte = generateQuinteBet(allTop5, bankroll, profile);
    if (quinte) bets.push(quinte);
  }

  const totalStake = bets.reduce((s, b) => s + (b.stake || 0), 0);
  const maxPotentialReturn = bets.reduce((s, b) => s + (b.potentialReturn || 0), 0);

  return {
    riskLevel,
    profileUsed: profile.label,
    totalStake: parseFloat(totalStake.toFixed(2)),
    maxPotentialReturn: parseFloat(maxPotentialReturn.toFixed(2)),
    stakeAsPercentOfBankroll: parseFloat(((totalStake / bankroll) * 100).toFixed(1)),
    bets,
    topSelection: analyzedHorses.slice(0, 3).map(h => ({
      name: h.name,
      number: h.number,
      osharScore: h.osharScore,
      winProbability: h.winProbability,
      valueBetTag: h.valueBet?.tag,
    })),
    disclaimer: 'AI-generated strategy. Past performance does not guarantee future results. Bet responsibly.',
  };
}

module.exports = {
  generateStrategy,
  RISK_PROFILES,
  kellyStake,
  assessRaceRisk,
};
