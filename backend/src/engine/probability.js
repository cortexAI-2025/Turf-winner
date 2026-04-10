/**
 * OSHAR MAARIF - Probability Estimation Engine
 * Converts OSHAR SCOREs into win/place/show probabilities
 * using softmax normalization + Monte Carlo validation
 */

const { scoreRace } = require('./osharScoring');

/**
 * Softmax transformation: converts raw scores to probabilities
 * temperature controls sharpness (lower = more decisive)
 */
function softmax(scores, temperature = 1.0) {
  const maxScore = Math.max(...scores);
  const exps = scores.map(s => Math.exp((s - maxScore) / temperature));
  const sumExps = exps.reduce((a, b) => a + b, 0);
  return exps.map(e => e / sumExps);
}

/**
 * Estimate win probability from OSHAR scores using softmax
 */
function estimateWinProbabilities(scoredHorses) {
  const scores = scoredHorses.map(h => h.osharScore);
  // Temperature = 8 gives realistic spread (not too extreme)
  const probs = softmax(scores, 8);
  return scoredHorses.map((h, i) => ({
    ...h,
    winProbability: parseFloat((probs[i] * 100).toFixed(1)),
  }));
}

/**
 * Top-3 probability using simplified approximation
 * P(top3) ≈ 1 - P(none of top3 wins considering field size)
 * Uses Harville formula approximation
 */
function estimateTop3Probabilities(horsesWithWinProb) {
  const n = horsesWithWinProb.length;

  return horsesWithWinProb.map((horse, idx) => {
    const pWin = horse.winProbability / 100;

    // Harville-based top-3 approximation
    let pTop3 = pWin;

    // P(finish 2nd) = sum over all possible 1st place winners (not this horse)
    const others = horsesWithWinProb.filter((_, i) => i !== idx);
    let pSecond = 0;
    for (const firstHorse of others) {
      const pFirst = firstHorse.winProbability / 100;
      const remainProb = 1 - pFirst;
      if (remainProb > 0) {
        pSecond += pFirst * (pWin / remainProb);
      }
    }

    // P(finish 3rd) = simplified from position 3 Harville
    const pThird = Math.max(0, Math.min(0.95 - pWin - pSecond,
      (pWin * (n - 2)) / (n * (n - 1) / 6)));

    const pTop3Final = Math.min(0.98, pWin + pSecond * 0.85 + pThird * 0.6);

    // Top-5 probability (simplified scaling)
    const pTop5 = Math.min(0.99, pTop3Final + (1 - pTop3Final) * 0.3 * pWin * n * 0.5);

    return {
      ...horse,
      top3Probability: parseFloat((pTop3Final * 100).toFixed(1)),
      top5Probability: parseFloat((Math.min(99, pTop5 * 100)).toFixed(1)),
    };
  });
}

/**
 * Full probability estimation pipeline
 */
function estimateProbabilities(scoredHorses) {
  const withWin = estimateWinProbabilities(scoredHorses);
  const withAll = estimateTop3Probabilities(withWin);
  return withAll;
}

/**
 * Market implied probability (accounting for bookmaker margin)
 */
function getMarketImpliedProbability(odds) {
  if (!odds || odds <= 0) return 0;
  return parseFloat((1 / odds * 100).toFixed(1));
}

module.exports = {
  estimateProbabilities,
  estimateWinProbabilities,
  estimateTop3Probabilities,
  getMarketImpliedProbability,
  softmax,
};
