/**
 * OSHAR MAARIF - Race Routes
 * GET /api/meetings        - List all daily meetings
 * GET /api/meetings/:id    - Get single meeting with races
 * GET /api/races/:id       - Get race analysis
 */

const express = require('express');
const router = express.Router();
const { generateDailyMeetings, generateMeeting } = require('../data/mockData');
const { analyzeRace, quickAnalyze } = require('../engine/raceAnalyzer');

// In-memory cache for the session (regenerate on restart)
let cachedMeetings = null;
let cacheTimestamp = null;
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

function getMeetings() {
  const now = Date.now();
  if (!cachedMeetings || !cacheTimestamp || (now - cacheTimestamp) > CACHE_TTL) {
    cachedMeetings = generateDailyMeetings(6);
    cacheTimestamp = now;
  }
  return cachedMeetings;
}

// GET /api/meetings - List all daily meetings with quick summary
router.get('/', (req, res) => {
  try {
    const meetings = getMeetings();

    const summary = meetings.map(m => ({
      id: m.id,
      track: m.track,
      date: m.date,
      label: m.label,
      raceCount: m.raceCount,
      country: m.country,
      source: m.source,
      races: m.races.map(r => quickAnalyze(r)),
    }));

    res.json({ success: true, data: summary, count: summary.length });
  } catch (err) {
    console.error('Error fetching meetings:', err);
    res.status(500).json({ success: false, error: 'Failed to load meetings' });
  }
});

// GET /api/meetings/:id - Full meeting details
router.get('/:id', (req, res) => {
  try {
    const meetings = getMeetings();
    const meeting = meetings.find(m => m.id === req.params.id);

    if (!meeting) {
      return res.status(404).json({ success: false, error: 'Meeting not found' });
    }

    const raceSummaries = meeting.races.map(r => quickAnalyze(r));

    res.json({
      success: true,
      data: {
        ...meeting,
        races: meeting.races.map(r => ({
          id: r.id,
          raceNumber: r.raceNumber,
          name: r.name,
          time: r.time,
          distance: r.distance,
          surface: r.surface,
          category: r.category,
          horseCount: r.horseCount,
          difficulty: r.difficulty,
          prizePool: r.prizePool,
          summary: quickAnalyze(r),
        })),
      },
    });
  } catch (err) {
    console.error('Error fetching meeting:', err);
    res.status(500).json({ success: false, error: 'Failed to load meeting' });
  }
});

// GET /api/meetings/:meetingId/races/:raceId - Full race analysis
router.get('/:meetingId/races/:raceId', async (req, res) => {
  try {
    const { bankroll = 1000, riskProfile = 'moderate' } = req.query;
    const meetings = getMeetings();
    const meeting = meetings.find(m => m.id === req.params.meetingId);

    if (!meeting) {
      return res.status(404).json({ success: false, error: 'Meeting not found' });
    }

    const race = meeting.races.find(r => r.id === req.params.raceId);

    if (!race) {
      return res.status(404).json({ success: false, error: 'Race not found' });
    }

    const analysis = await analyzeRace(race, parseFloat(bankroll), riskProfile);

    res.json({ success: true, data: analysis });
  } catch (err) {
    console.error('Error analyzing race:', err);
    res.status(500).json({ success: false, error: 'Analysis failed' });
  }
});

// POST /api/meetings/refresh - Force refresh meeting data
router.post('/refresh', (req, res) => {
  cachedMeetings = null;
  cacheTimestamp = null;
  const meetings = getMeetings();
  res.json({ success: true, message: 'Meetings refreshed', count: meetings.length });
});

module.exports = router;
