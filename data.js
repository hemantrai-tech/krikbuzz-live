// A deterministic, fictional match. Each entry is the runs scored on a legal ball.
const overs = [
  [1,0,4,1,2,0], [4,1,1,0,4,0], [1,1,0,4,1,0], [6,0,1,0,4,1],
  [1,4,0,1,2,1], [0,1,4,1,2,0], [6,1,0,0,4,0], [1,1,0,2,1,1],
  [4,0,1,4,1,0], [1,2,4,0,1,1], [0,4,1,1,2,0], [6,1,0,0,4,1],
  [1,0,4,1,2,0], [0,1,0,2,1,0], [1,1,0,4,2,1], [4,1,2,0,4,1],
  [1,1,4,0,2,1], [4,0,1,2,1,1], [1,4,1,0,2,1], [4,1,2,2,1,0]
];
const wicketBalls = new Set([17, 49, 73, 105]);
const batters = ['Rohit Sharma', 'Virat Kohli', 'Suryakumar Yadav', 'Hardik Pandya', 'Rishabh Pant', 'Ravindra Jadeja'];
const bowlers = ['Mitchell Starc', 'Pat Cummins', 'Adam Zampa', 'Josh Hazlewood'];
const directions = [18, 74, 128, 205, 252, 310, 43, 158, 225, 283, 339, 98];

export const TARGET = 181;
export const INITIAL_BALLS = 86;
export const MATCH = { home: 'India', away: 'Australia', homeCode: 'IND', awayCode: 'AUS', venue: 'Wankhede Stadium, Mumbai', format: 'T20 International' };

export function getMatch(ballCount = INITIAL_BALLS) {
  const events = [];
  let runs = 0, wickets = 0, striker = 0, nonStriker = 1, nextBatter = 2;
  const limit = Math.min(120, Math.max(0, ballCount));
  for (let i = 0; i < limit && runs < TARGET && wickets < 10; i++) {
    const over = Math.floor(i / 6), ball = i % 6 + 1;
    const wicket = wicketBalls.has(i);
    const scored = wicket ? 0 : overs[over][i % 6];
    const batter = batters[striker] || 'Incoming batter';
    runs += scored;
    if (wicket) wickets++;
    const angle = directions[(i * 7 + over) % directions.length];
    events.push({ index: i, over, ball, label: over + '.' + ball, runs: scored, wicket, batter,
      bowler: bowlers[over % bowlers.length], angle, distance: scored === 0 ? 0 : 25 + scored * 11 + (i % 12),
      total: runs, wickets });
    if (wicket) striker = nextBatter++;
    else if (scored % 2 === 1) [striker, nonStriker] = [nonStriker, striker];
    if (ball === 6) [striker, nonStriker] = [nonStriker, striker];
  }
  const balls = events.length;
  const remaining = 120 - balls;
  const needed = Math.max(0, TARGET - runs);
  const finished = needed === 0 || remaining === 0 || wickets >= 10;
  const currentOver = Math.floor(balls / 6);
  const predictionOver = Math.min(currentOver, 19);
  const overEvents = events.filter(e => e.over === predictionOver);
  const batterStats = batters.map(name => {
    const faced = events.filter(e => e.batter === name);
    return { name, balls: faced.length, runs: faced.reduce((n, e) => n + e.runs, 0) };
  }).filter(b => b.balls);
  return { events, runs, wickets, balls, remaining, needed, finished, currentOver, predictionOver, overEvents,
    overRuns: overEvents.reduce((n, e) => n + e.runs, 0),
    oversText: Math.floor(balls / 6) + '.' + balls % 6,
    rate: balls ? (runs * 6 / balls).toFixed(2) : '0.00',
    required: remaining ? (needed * 6 / remaining).toFixed(2) : '—',
    batterStats, striker: batters[striker] || 'Incoming batter', nonStriker: batters[nonStriker] || 'Incoming batter',
    result: needed === 0 ? 'India won the chase' : finished ? 'Australia won the match' : 'Chase in progress' };
}

export function overSummary(events) {
  const rows = [];
  for (const event of events) {
    let row = rows[event.over];
    if (!row) row = rows[event.over] = { over: event.over + 1, runs: 0, wickets: 0, balls: [] };
    row.runs += event.runs;
    row.wickets += Number(event.wicket);
    row.balls.push(event);
  }
  return rows;
}

export function deliveryLabel(event) {
  if (event.wicket) return 'Wicket';
  if (event.runs === 4) return 'Four';
  if (event.runs === 6) return 'Six';
  if (event.runs === 0) return 'Dot ball';
  return event.runs + (event.runs === 1 ? ' run' : ' runs');
}
