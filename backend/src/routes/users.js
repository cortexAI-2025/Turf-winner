/**
 * OSHAR MAARIF - User & Bankroll Management Routes
 * Manages user profiles, bankroll, bet history, and performance metrics
 */

const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');

// In-memory user store (replace with DB in production)
const users = new Map();

// Default user for demo
const DEFAULT_USER = {
  id: 'demo-user',
  name: 'Demo User',
  email: 'demo@oshar-maarif.ai',
  subscription: 'free',
  riskProfile: 'moderate',
  bankroll: 1000,
  initialBankroll: 1000,
  bets: [],
  createdAt: new Date().toISOString(),
};
users.set('demo-user', { ...DEFAULT_USER });

function calculateStats(user) {
  const bets = user.bets || [];
  const settledBets = bets.filter(b => b.status !== 'pending');

  if (settledBets.length === 0) {
    return {
      totalBets: 0,
      settledBets: 0,
      wins: 0,
      winRate: 0,
      totalStaked: 0,
      totalReturns: 0,
      profit: 0,
      roi: 0,
      bankroll: user.bankroll,
      initialBankroll: user.initialBankroll,
      bankrollChange: 0,
    };
  }

  const wins = settledBets.filter(b => b.status === 'won');
  const totalStaked = settledBets.reduce((s, b) => s + (b.stake || 0), 0);
  const totalReturns = wins.reduce((s, b) => s + (b.returns || 0), 0);
  const profit = totalReturns - totalStaked;
  const roi = totalStaked > 0 ? (profit / totalStaked) * 100 : 0;

  return {
    totalBets: bets.length,
    settledBets: settledBets.length,
    wins: wins.length,
    winRate: parseFloat(((wins.length / settledBets.length) * 100).toFixed(1)),
    totalStaked: parseFloat(totalStaked.toFixed(2)),
    totalReturns: parseFloat(totalReturns.toFixed(2)),
    profit: parseFloat(profit.toFixed(2)),
    roi: parseFloat(roi.toFixed(1)),
    bankroll: user.bankroll,
    initialBankroll: user.initialBankroll,
    bankrollChange: parseFloat((user.bankroll - user.initialBankroll).toFixed(2)),
    bankrollChangePct: parseFloat((((user.bankroll - user.initialBankroll) / user.initialBankroll) * 100).toFixed(1)),
  };
}

// GET /api/users/:id - Get user profile and stats
router.get('/:id', (req, res) => {
  const user = users.get(req.params.id) || users.get('demo-user');
  const stats = calculateStats(user);

  res.json({
    success: true,
    data: {
      id: user.id,
      name: user.name,
      subscription: user.subscription,
      riskProfile: user.riskProfile,
      stats,
      recentBets: (user.bets || []).slice(-10).reverse(),
    },
  });
});

// PUT /api/users/:id - Update user preferences
router.put('/:id', (req, res) => {
  const user = users.get(req.params.id) || users.get('demo-user');
  const { riskProfile, subscription, bankroll, name } = req.body;

  if (riskProfile) user.riskProfile = riskProfile;
  if (subscription) user.subscription = subscription;
  if (bankroll !== undefined) user.bankroll = parseFloat(bankroll);
  if (name) user.name = name;

  users.set(user.id, user);

  res.json({ success: true, data: user });
});

// POST /api/users/:id/bets - Record a bet
router.post('/:id/bets', (req, res) => {
  const user = users.get(req.params.id) || users.get('demo-user');
  const { raceId, raceName, betType, horses, odds, stake } = req.body;

  if (!stake || stake <= 0) {
    return res.status(400).json({ success: false, error: 'Invalid stake' });
  }

  if (stake > user.bankroll) {
    return res.status(400).json({ success: false, error: 'Insufficient bankroll' });
  }

  const bet = {
    id: uuidv4(),
    raceId,
    raceName,
    betType,
    horses,
    odds,
    stake: parseFloat(stake),
    status: 'pending',
    placedAt: new Date().toISOString(),
    returns: 0,
  };

  user.bankroll -= stake;
  user.bets.push(bet);
  users.set(user.id, user);

  res.json({ success: true, data: bet });
});

// PUT /api/users/:id/bets/:betId - Settle a bet
router.put('/:id/bets/:betId', (req, res) => {
  const user = users.get(req.params.id) || users.get('demo-user');
  const { status, returns } = req.body;

  const bet = user.bets.find(b => b.id === req.params.betId);
  if (!bet) {
    return res.status(404).json({ success: false, error: 'Bet not found' });
  }

  bet.status = status;
  bet.returns = parseFloat(returns || 0);
  bet.settledAt = new Date().toISOString();

  if (status === 'won') {
    user.bankroll += bet.returns;
  }

  users.set(user.id, user);

  res.json({
    success: true,
    data: bet,
    newBankroll: user.bankroll,
    stats: calculateStats(user),
  });
});

// GET /api/users/:id/bets - Get bet history
router.get('/:id/bets', (req, res) => {
  const user = users.get(req.params.id) || users.get('demo-user');
  const { page = 1, limit = 20, status } = req.query;

  let bets = user.bets || [];
  if (status) bets = bets.filter(b => b.status === status);

  const start = (page - 1) * limit;
  const paginated = bets.slice(start, start + parseInt(limit)).reverse();

  res.json({
    success: true,
    data: paginated,
    total: bets.length,
    page: parseInt(page),
    stats: calculateStats(user),
  });
});

// POST /api/users - Create new user
router.post('/', (req, res) => {
  const { name, email, bankroll = 1000, riskProfile = 'moderate' } = req.body;

  const user = {
    id: uuidv4(),
    name: name || 'New User',
    email,
    subscription: 'free',
    riskProfile,
    bankroll: parseFloat(bankroll),
    initialBankroll: parseFloat(bankroll),
    bets: [],
    createdAt: new Date().toISOString(),
  };

  users.set(user.id, user);

  res.status(201).json({ success: true, data: user });
});

module.exports = router;
