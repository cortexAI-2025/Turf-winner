/**
 * OSHAR MAARIF - Mock ZEturf Race Data
 * Simulates realistic ZEturf race meeting data for development/demo
 */

const { v4: uuidv4 } = require('uuid');

const TRACKS = [
  { id: 'PAR', name: 'ParisLongchamp', country: 'FR', surfaces: ['Turf', 'All-Weather'] },
  { id: 'VIN', name: 'Vincennes', country: 'FR', surfaces: ['Harness'] },
  { id: 'CHT', name: 'Chantilly', country: 'FR', surfaces: ['Turf'] },
  { id: 'DEA', name: 'Deauville', country: 'FR', surfaces: ['Turf', 'All-Weather'] },
  { id: 'LYN', name: 'Lyon-Parilly', country: 'FR', surfaces: ['Turf'] },
  { id: 'MAR', name: 'Marseille-Borely', country: 'FR', surfaces: ['Turf', 'All-Weather'] },
  { id: 'COL', name: 'Cologne', country: 'DE', surfaces: ['Turf'] },
  { id: 'ASD', name: 'Ascot', country: 'GB', surfaces: ['Turf'] },
];

const JOCKEYS = [
  { id: 'j1', name: 'C. Soumillon', winRate: 0.22, form: 'excellent', nationality: 'BE' },
  { id: 'j2', name: 'O. Peslier', winRate: 0.18, form: 'good', nationality: 'FR' },
  { id: 'j3', name: 'T. Piccone', winRate: 0.15, form: 'good', nationality: 'IT' },
  { id: 'j4', name: 'M. Guyon', winRate: 0.20, form: 'excellent', nationality: 'FR' },
  { id: 'j5', name: 'A. Lemaitre', winRate: 0.17, form: 'average', nationality: 'FR' },
  { id: 'j6', name: 'S. Pasquier', winRate: 0.16, form: 'good', nationality: 'FR' },
  { id: 'j7', name: 'P. Boudot', winRate: 0.21, form: 'excellent', nationality: 'FR' },
  { id: 'j8', name: 'I. Mendizabal', winRate: 0.14, form: 'average', nationality: 'ES' },
  { id: 'j9', name: 'F. Blondel', winRate: 0.12, form: 'poor', nationality: 'FR' },
  { id: 'j10', name: 'D. Boeuf', winRate: 0.13, form: 'average', nationality: 'FR' },
  { id: 'j11', name: 'C. Demuro', winRate: 0.19, form: 'good', nationality: 'IT' },
  { id: 'j12', name: 'M. Barande-Barbe', winRate: 0.11, form: 'poor', nationality: 'FR' },
];

const TRAINERS = [
  { id: 't1', name: 'A. Fabre', winRate: 0.25, speciality: 'flat', reputation: 'elite' },
  { id: 't2', name: 'H-A. Pantall', winRate: 0.18, speciality: 'flat', reputation: 'good' },
  { id: 't3', name: 'C. Head', winRate: 0.22, speciality: 'flat', reputation: 'elite' },
  { id: 't4', name: 'E. Lellouche', winRate: 0.20, speciality: 'flat', reputation: 'elite' },
  { id: 't5', name: 'J-C. Rouget', winRate: 0.24, speciality: 'flat', reputation: 'elite' },
  { id: 't6', name: 'M. Delzangles', winRate: 0.16, speciality: 'flat', reputation: 'good' },
  { id: 't7', name: 'P. Bary', winRate: 0.19, speciality: 'flat', reputation: 'good' },
  { id: 't8', name: 'Y. Barberot', winRate: 0.12, speciality: 'flat', reputation: 'average' },
  { id: 't9', name: 'N. Clement', winRate: 0.17, speciality: 'flat', reputation: 'good' },
  { id: 't10', name: 'G. Bietolini', winRate: 0.14, speciality: 'flat', reputation: 'average' },
];

const HORSE_NAMES = [
  'Zarkava', 'Enable', 'Frankel', 'Sea The Stars', 'Treve', 'Goldikova',
  'Rail Link', 'Hurricane Run', 'Dalakhani', 'Montjeu', 'Sinndar', 'Orfevre',
  'Suave Richard', 'Deep Impact', 'Arc Winner', 'Mystic Light', 'Gold Rush',
  'Midnight Storm', 'Silver Arrow', 'Desert Prince', 'Ocean Wave', 'Mountain King',
  'Star Blazer', 'Wind Dancer', 'Thunder Road', 'Crystal Clear', 'Iron Fist',
  'Velvet Dream', 'Lucky Strike', 'Phoenix Rising', 'Dark Horizon', 'Swift Justice',
  'Noble Quest', 'Crimson Tide', 'Blue Lagoon', 'Golden Gate', 'Wild Spirit',
  'Solar Wind', 'Lunar Eclipse', 'Fire Storm', 'Ice Breaker', 'Storm Chaser',
  'Night Rider', 'Dawn Patrol', 'Sunset Glory', 'Morning Star', 'Evening Shade',
  'Royal Flush', 'Diamond Edge', 'Emerald Isle', 'Sapphire Sky', 'Ruby Red',
];

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min, max, decimals = 2) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateRecentForm(count = 5) {
  const positions = [];
  for (let i = 0; i < count; i++) {
    const rand = Math.random();
    if (rand < 0.15) positions.push(1);
    else if (rand < 0.35) positions.push(randomInt(2, 3));
    else if (rand < 0.60) positions.push(randomInt(4, 6));
    else positions.push(randomInt(7, 15));
  }
  return positions;
}

function generateHorse(index, raceDistance, surface, trackCondition) {
  const jockey = pickRandom(JOCKEYS);
  const trainer = pickRandom(TRAINERS);
  const recentForm = generateRecentForm();
  const age = randomInt(3, 8);

  // Fitness influenced by form
  const recentWins = recentForm.filter(p => p === 1).length;
  const recentTop3 = recentForm.filter(p => p <= 3).length;
  const fitnessScore = (recentWins * 20 + recentTop3 * 10) / 5;

  // Distance preference (some horses prefer certain distances)
  const preferredDistance = randomInt(1200, 3000);
  const distanceFit = Math.max(0, 100 - Math.abs(raceDistance - preferredDistance) / 20);

  // Surface preference
  const preferredSurfaces = ['Turf', 'All-Weather', 'Harness'];
  const horseSurface = pickRandom(preferredSurfaces);
  const surfaceFit = horseSurface === surface ? 90 + randomInt(0, 10) : randomInt(40, 75);

  // Weight
  const weight = randomFloat(56, 62, 1);

  // Base odds (will be refined by scoring engine)
  const baseOdds = randomFloat(1.5, 30, 1);

  const usedNames = new Set();
  let name;
  do {
    name = pickRandom(HORSE_NAMES);
  } while (usedNames.has(name));
  usedNames.add(name);

  return {
    id: uuidv4(),
    number: index + 1,
    name: `${name} ${String.fromCharCode(65 + randomInt(0, 5))}`,
    age,
    sex: pickRandom(['M', 'F', 'G']),
    weight,
    jockey,
    trainer,
    recentForm,
    fitnessScore: parseFloat(fitnessScore.toFixed(1)),
    distanceFit: parseFloat(distanceFit.toFixed(1)),
    surfaceFit: parseFloat(surfaceFit.toFixed(1)),
    preferredSurface: horseSurface,
    totalRaces: randomInt(5, 40),
    totalWins: randomInt(1, 8),
    prize: randomInt(5000, 200000),
    odds: baseOdds,
    scratched: false,
    color: pickRandom(['Bay', 'Chestnut', 'Grey', 'Dark Bay', 'Black']),
    owner: `Écurie ${pickRandom(['Zeddam', 'Wertheimer', 'Niarchos', 'Lagardère', 'Rothschild', 'Wildenstein'])}`,
  };
}

function generateRace(meetingId, raceNumber, date) {
  const track = pickRandom(TRACKS);
  const surface = pickRandom(track.surfaces);
  const distance = pickRandom([1000, 1200, 1400, 1600, 1800, 2000, 2400, 2800, 3200]);
  const conditions = pickRandom(['Firm', 'Good', 'Soft', 'Heavy', 'Standard']);
  const horseCount = randomInt(8, 16);
  const raceType = pickRandom(['Flat', 'Hurdle', 'Chase', 'Harness']);
  const category = pickRandom(['Group 1', 'Group 2', 'Group 3', 'Listed', 'Handicap', 'Maiden', 'Claiming']);
  const prizePool = randomInt(15000, 500000);

  const horses = [];
  for (let i = 0; i < horseCount; i++) {
    horses.push(generateHorse(i, distance, surface, conditions));
  }

  // Normalize odds so they reflect a realistic market
  const totalInverseOdds = horses.reduce((sum, h) => sum + 1 / h.odds, 0);
  horses.forEach(h => {
    h.odds = parseFloat((h.odds * (totalInverseOdds / 1.15)).toFixed(1));
    if (h.odds < 1.1) h.odds = 1.1;
  });

  const hour = 10 + raceNumber * 1.5;
  const hourStr = String(Math.floor(hour)).padStart(2, '0');
  const minStr = String(Math.round((hour % 1) * 60)).padStart(2, '0');

  const difficulties = ['Easy', 'Medium', 'Hard'];
  const difficultyIndex = horseCount <= 10 ? 0 : horseCount <= 13 ? 1 : 2;

  return {
    id: uuidv4(),
    meetingId,
    raceNumber,
    name: `Course ${raceNumber} - ${track.name}`,
    track,
    surface,
    distance,
    conditions,
    raceType,
    category,
    prizePool,
    horseCount,
    horses,
    time: `${hourStr}:${minStr}`,
    date: date.toISOString().split('T')[0],
    difficulty: difficulties[difficultyIndex],
    status: 'upcoming',
  };
}

function generateMeeting(dateOffset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + dateOffset);
  const meetingId = uuidv4();
  const track = pickRandom(TRACKS);
  const raceCount = randomInt(6, 10);

  const races = [];
  for (let i = 1; i <= raceCount; i++) {
    races.push(generateRace(meetingId, i, date));
  }

  return {
    id: meetingId,
    track,
    date: date.toISOString().split('T')[0],
    label: `ZEturf - ${track.name} - ${date.toLocaleDateString('fr-FR')}`,
    raceCount,
    races,
    country: track.country,
    source: 'ZEturf',
  };
}

function generateDailyMeetings(count = 5) {
  const meetings = [];
  for (let i = 0; i < count; i++) {
    meetings.push(generateMeeting(i === 0 ? 0 : i));
  }
  return meetings;
}

module.exports = {
  generateDailyMeetings,
  generateMeeting,
  generateRace,
  JOCKEYS,
  TRAINERS,
  TRACKS,
};
