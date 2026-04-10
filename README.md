# OSHAR MAARIF 🏇

**AI-Powered Horse Racing Decision System — ZEturf Focus**

> ⚠️ **LEGAL DISCLAIMER**: This application provides probabilistic analysis and does not guarantee winnings. Gambling involves risk. Play responsibly. **18+ only.**

---

## Overview

OSHAR MAARIF is a mobile decision-support application built for ZEturf race meetings. It uses the **BAMA TURF Logic Engine** — a proprietary AI scoring system — to analyze horses, detect value bets, and generate optimized betting strategies.

This is **NOT** a tipster app. It is a **decision engine** based on probability and data.

---

## Architecture

```
oshar-maarif/
├── backend/          # Node.js + Express REST API
│   └── src/
│       ├── engine/   # AI scoring + strategy engine
│       │   ├── osharScoring.js      # OSHAR SCORE calculator
│       │   ├── probability.js       # Softmax win/place probabilities
│       │   ├── valueBets.js         # Value bet detection (EV)
│       │   ├── monteCarlo.js        # Monte Carlo race simulation
│       │   ├── strategyGenerator.js # Kelly Criterion strategy
│       │   └── raceAnalyzer.js      # Full analysis pipeline
│       ├── data/
│       │   └── mockData.js          # Simulated ZEturf race data
│       └── routes/
│           ├── races.js             # Meeting + race endpoints
│           └── users.js             # Bankroll + bet history
└── mobile/           # React Native + Expo mobile app
    └── src/
        ├── screens/
        │   ├── RaceMeetingsScreen.js     # Screen 1: Race meetings list
        │   ├── RaceAnalysisScreen.js     # Screen 2: Full race analysis
        │   ├── BettingStrategyScreen.js  # Screen 3: Strategy + bets
        │   └── DashboardScreen.js        # Screen 4: Performance dashboard
        ├── components/
        │   ├── HorseCard.js              # Horse analysis card
        │   ├── OsharScoreBar.js          # Score visualization
        │   ├── ValueBadge.js             # VALUE BET / FAIR / OVERVALUED
        │   └── BettingPlan.js            # Betting strategy display
        ├── services/api.js               # Backend API calls
        ├── context/AppContext.js         # Global state + bankroll
        └── theme/colors.js              # Dark mode design system
```

---

## AI Engine — BAMA TURF Logic

### OSHAR SCORE (0–100)

| Component | Weight | Logic |
|-----------|--------|-------|
| Recent Performance | 30% | Decay-weighted last 5 races |
| Race Condition Fit | 25% | Distance + surface + track conditions |
| Jockey / Trainer | 15% | Win rate × form multiplier |
| Odds Value Potential | 30% | AI estimate vs market probability |

### Probability Model
- **Softmax** normalization of OSHAR scores → win probability
- **Harville formula** approximation → top-3 / top-5 probability
- **Monte Carlo** simulation (5,000 runs) → confidence validation

### Value Bet Detection
| Tag | Condition |
|-----|-----------|
| VALUE BET | AI prob ≥ 120% of market implied prob |
| FAIR | AI prob ≥ 85% of market |
| OVERVALUED | Below 85% threshold |

### Strategy Generator
- **Kelly Criterion** (fractional) for stake sizing
- Risk profiles: Conservative (3% bankroll) / Moderate (5%) / Aggressive (8%)
- Bet types: Win · Place · Exacta/Couplé · Trio · Quinté+

---

## Setup

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev
# API: http://localhost:3001
```

### Mobile

```bash
cd mobile
npm install
npx expo start
```

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/meetings` | List all daily ZEturf meetings |
| GET | `/api/meetings/:id` | Meeting details + race list |
| GET | `/api/meetings/:mid/races/:rid` | Full race AI analysis |
| GET | `/api/users/:id` | User profile + stats |
| GET | `/api/users/:id/bets` | Bet history |
| POST | `/api/users/:id/bets` | Place a bet |
| PUT | `/api/users/:id/bets/:bid` | Settle a bet |

Query params for race analysis: `?bankroll=1000&riskProfile=moderate`

---

## Monetization

| Feature | Free | Premium |
|---------|------|---------|
| Race meetings list | ✅ | ✅ |
| OSHAR Score | ✅ | ✅ |
| Win probability | ✅ | ✅ |
| Full score breakdown | ❌ | ✅ |
| Monte Carlo results | ❌ | ✅ |
| Exacta / Trio / Quinté strategy | ❌ | ✅ |
| One-tap bet placement | ❌ | ✅ |
| Bankroll tracking | Basic | Full |

---

## Design System

- **Dark mode** premium palette (`#0A0E1A` background)
- **Green** `#10B981` — VALUE BET, wins, positive ROI
- **Red** `#EF4444` — OVERVALUED, risk, losses  
- **Blue** `#3B82F6` — FAIR, neutral, navigation
- **Gold** `#F59E0B` — Top picks, odds, premium

---

*OSHAR MAARIF is a probabilistic analysis tool. It does not constitute financial or betting advice. Always gamble responsibly within your means.*
