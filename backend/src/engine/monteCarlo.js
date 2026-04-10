/**
 * OSHAR MAARIF - Monte Carlo Race Simulation Engine
 * Simulates thousands of race outcomes to estimate probabilities
 * and validate the OSHAR scoring model
 */

const SIMULATION_COUNT = 5000;

/**
 * Single race simulation using weighted random selection
 * Returns finishing positions for all horses
 */
function simulateRace(horsesWithProbs) {
  const n = horsesWithProbs.length;
  const positions = new Array(n).fill(0);
  const winProbs = horsesWithProbs.map(h => h.winProbability / 100);

  // Normalize probabilities
  const total = winProbs.reduce((a, b) => a + b, 0);
  const normalizedProbs = winProbs.map(p => p / total);

  // Simulate finishing order using sequential weighted sampling (no replacement)
  const remaining = [...normalizedProbs.map((p, i) => ({ idx: i, prob: p }))];
  const finishOrder = [];

  while (remaining.length > 0) {
    const totalRemaining = remaining.reduce((s, h) => s + h.prob, 0);
    const rand = Math.random() * totalRemaining;
    let cumulative = 0;
    let selectedIdx = 0;

    for (let i = 0; i < remaining.length; i++) {
      cumulative += remaining[i].prob;
      if (rand <= cumulative) {
        selectedIdx = i;
        break;
      }
    }

    finishOrder.push(remaining[selectedIdx].idx);
    remaining.splice(selectedIdx, 1);
  }

  return finishOrder;
}

/**
 * Run full Monte Carlo simulation for a race
 */
function runMonteCarlo(horsesWithProbs, simCount = SIMULATION_COUNT) {
  const n = horsesWithProbs.length;
  const winCounts = new Array(n).fill(0);
  const top3Counts = new Array(n).fill(0);
  const top5Counts = new Array(n).fill(0);

  // Exacta frequency map: horse[i] wins, horse[j] second
  const exactaMap = {};

  for (let sim = 0; sim < simCount; sim++) {
    const order = simulateRace(horsesWithProbs);

    order.forEach((horseIdx, position) => {
      if (position === 0) winCounts[horseIdx]++;
      if (position <= 2) top3Counts[horseIdx]++;
      if (position <= 4) top5Counts[horseIdx]++;
    });

    // Track exacta (1st + 2nd)
    if (order.length >= 2) {
      const key = `${order[0]}-${order[1]}`;
      exactaMap[key] = (exactaMap[key] || 0) + 1;
    }
  }

  // Build results
  const results = horsesWithProbs.map((horse, i) => ({
    horseId: horse.id,
    horseName: horse.name,
    horseNumber: horse.number,
    simulatedWinPct: parseFloat(((winCounts[i] / simCount) * 100).toFixed(1)),
    simulatedTop3Pct: parseFloat(((top3Counts[i] / simCount) * 100).toFixed(1)),
    simulatedTop5Pct: parseFloat(((top5Counts[i] / simCount) * 100).toFixed(1)),
  }));

  // Top exacta combinations
  const topExactas = Object.entries(exactaMap)
    .map(([key, count]) => {
      const [i, j] = key.split('-').map(Number);
      return {
        horse1: horsesWithProbs[i]?.name,
        horse2: horsesWithProbs[j]?.name,
        horse1Number: horsesWithProbs[i]?.number,
        horse2Number: horsesWithProbs[j]?.number,
        probability: parseFloat(((count / simCount) * 100).toFixed(1)),
      };
    })
    .sort((a, b) => b.probability - a.probability)
    .slice(0, 5);

  return {
    simulationCount: simCount,
    results,
    topExactas,
    mostLikelyWinner: results.sort((a, b) => b.simulatedWinPct - a.simulatedWinPct)[0],
  };
}

/**
 * Validate OSHAR scores against Monte Carlo results
 * Returns confidence metrics
 */
function validateScores(osharResults, monteCarloResults) {
  const mcMap = {};
  monteCarloResults.results.forEach(r => { mcMap[r.horseId] = r; });

  let totalError = 0;
  let count = 0;

  osharResults.forEach(horse => {
    const mc = mcMap[horse.id];
    if (mc) {
      const error = Math.abs(horse.winProbability - mc.simulatedWinPct);
      totalError += error;
      count++;
    }
  });

  const avgError = count > 0 ? totalError / count : 0;
  const confidence = Math.max(0, 100 - avgError * 3);

  return {
    averagePredictionError: parseFloat(avgError.toFixed(2)),
    modelConfidence: parseFloat(confidence.toFixed(1)),
    status: confidence > 75 ? 'HIGH' : confidence > 55 ? 'MEDIUM' : 'LOW',
  };
}

module.exports = {
  runMonteCarlo,
  simulateRace,
  validateScores,
  SIMULATION_COUNT,
};
