import { getMatch, overSummary, deliveryLabel, INITIAL_BALLS, TARGET, MATCH } from './data.js';
import { stadiumArt, shotChart, runBars } from './charts.js';
import { icon } from './icons.js';

const nav = [
  { id: 'overview', label: 'Match centre', icon: 'grid', group: 'Match desk' },
  { id: 'live-arena', label: 'Live Arena', icon: 'live', group: 'Match desk' },
  { id: 'shotvision', label: 'ShotVision', icon: 'target', group: 'Match desk' },
  { id: 'cricketpulse', label: 'CricketPulse', icon: 'chart', group: 'Match desk' },
  { id: 'match-story', label: 'Match Story', icon: 'story', group: 'Match desk' },
  { id: 'prediction-arena', label: 'Prediction Arena', icon: 'flag', group: 'Fan studio' },
  { id: 'crowdpulse', label: 'CrowdPulse', icon: 'crowd', group: 'Fan studio' },
  { id: 'fan-room', label: 'Fan Room', icon: 'chat', group: 'Fan studio' },
  { id: 'cricket-brain', label: 'Cricket Brain', icon: 'brain', group: 'Fan studio' },
  { id: 'passport', label: 'My Passport', icon: 'badge', group: 'Fan studio' }
];
const storageKey = 'krikbuzz-demo-v1';
const defaults = { balls: INITIAL_BALLS, predictions: {}, votes: {}, messages: [], alias: '', answers: [] };
function load() {
  try { return { ...defaults, ...JSON.parse(localStorage.getItem(storageKey) || '{}') }; }
  catch { return { ...defaults }; }
}
let saved = load();
saved.balls = Math.max(INITIAL_BALLS, Math.min(120, Number(saved.balls) || INITIAL_BALLS));
let playing = false;
let chartMode = 'shot';
let batterFilter = 'all';
let route = currentRoute();
let noticeTimer;
const app = document.getElementById('app');
const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
function persist() { try { localStorage.setItem(storageKey, JSON.stringify(saved)); } catch { /* Browser storage may be unavailable. */ } }
function currentRoute() {
  const hash = location.hash.slice(1);
  return nav.some(item => item.id === hash) ? hash : 'overview';
}
function pill(text, kind = '') { return '<span class="pill ' + kind + '">' + text + '</span>'; }
function dot(text, kind = '') { return '<span class="status ' + kind + '"><i></i>' + text + '</span>'; }
function navLink(item) {
  return '<a class="nav-link' + (route === item.id ? ' active' : '') + '" href="#' + item.id + '"' +
    (route === item.id ? ' aria-current="page"' : '') + '>' + icon(item.icon, 19) + '<span>' + item.label + '</span>' +
    (route === item.id ? '<b class="nav-indicator"></b>' : '') + '</a>';
}
function sidebar() {
  return '<aside class="sidebar"><div class="sidebar-inner"><div class="side-caption">WORKSPACE</div>' +
    ['Match desk', 'Fan studio'].map(group => '<div class="nav-group"><div class="group-label">' + group + '</div><nav aria-label="' + group + '">' +
      nav.filter(item => item.group === group).map(navLink).join('') + '</nav></div>').join('') +
    '<div class="side-note"><div class="side-note-icon">' + icon('spark', 18) + '</div><strong>Demo workspace</strong><p>Explore a simulated match and save your activity on this device.</p></div></div></aside>';
}
function header() {
  return '<header class="topbar"><a class="brand" href="#overview" aria-label="Krikbuzz Live home"><img src="./assets/mark.svg" alt="" width="39" height="39"/><span>Krikbuzz <em>Live</em></span></a>' +
    '<div class="topbar-right">' + dot('Demo broadcast', 'live') + '<a class="profile-link" href="#passport">' + icon('badge', 18) + '<span>Passport</span></a></div></header>';
}
function sectionTitle(kicker, title, description = '') {
  return '<div class="page-heading"><div class="eyebrow">' + kicker + '</div><h1>' + title + '</h1>' +
    (description ? '<p>' + description + '</p>' : '') + '</div>';
}
function ballChip(e) {
  const label = e.wicket ? 'W' : e.runs;
  const kind = e.wicket ? 'wicket' : e.runs >= 4 ? 'boundary' : e.runs === 0 ? 'dotball' : '';
  return '<span class="ball ' + kind + '" title="' + deliveryLabel(e) + '">' + label + '</span>';
}
function scoreCard(m) {
  const recent = m.events.slice(-6);
  return '<section class="score-card" aria-label="Match scoreboard"><div class="score-content">' +
    '<div class="score-top">' + dot(m.finished ? 'Match complete' : 'In progress', 'live') + '<span class="score-format">T20 · TARGET 181</span></div>' +
    '<div class="teams"><span class="team-badge india">India</span><span class="versus">vs</span><span class="team-badge australia">Australia</span></div>' +
    '<div class="score-line"><strong>' + m.runs + '<span>/' + m.wickets + '</span></strong><span class="overs">(' + m.oversText + ' ov)</span></div>' +
    '<p class="chase">' + (m.finished ? m.result : 'India need <b>' + m.needed + ' runs</b> from <b>' + m.remaining + ' balls</b>') + '</p>' +
    '</div><div class="art-wrap">' + stadiumArt() + '<span class="art-label">FIELD VIEW</span></div>' +
    '<div class="score-footer"><div><span class="mini-label">LAST 6 BALLS</span><div class="balls">' + recent.map(ballChip).join('') + '</div></div>' +
    '<div class="sim-controls"><button class="icon-btn" data-action="reset" aria-label="Reset simulation" title="Reset simulation">' + icon('reset', 17) + '</button>' +
    '<button class="icon-btn" data-action="step" aria-label="Next ball" title="Next ball"' + (m.finished ? ' disabled' : '') + '>' + icon('step', 17) + '</button>' +
    '<button class="play-btn" data-action="play"' + (m.finished ? ' disabled' : '') + '>' + icon(playing ? 'pause' : 'play', 16) + (playing ? 'Pause' : 'Play') + '</button></div></div></section>';
}
function panel(title, subtitle, body, action = '') {
  return '<section class="panel"><div class="panel-head"><div><h2>' + title + '</h2><p>' + subtitle + '</p></div>' + action + '</div>' + body + '</section>';
}
function linkTo(id, label) {
  return '<a class="text-link" href="#' + id + '">' + label + ' ' + icon('arrow', 16) + '</a>';
}
function metrics(m) {
  const boundaryRuns = m.events.filter(e => e.runs >= 4).reduce((n, e) => n + e.runs, 0);
  const share = m.runs ? Math.round(boundaryRuns / m.runs * 100) : 0;
  return '<div class="metric-list">' +
    '<div class="metric"><span class="metric-icon lime">' + icon('live', 20) + '</span><div><small>Current run rate</small><strong>' + m.rate + '</strong></div></div>' +
    '<div class="metric"><span class="metric-icon amber">' + icon('target', 20) + '</span><div><small>Required run rate</small><strong>' + m.required + '</strong></div></div>' +
    '<div class="metric"><span class="metric-icon teal">' + icon('bolt', 20) + '</span><div><small>Boundary share</small><strong>' + share + '%</strong></div></div></div>';
}
function chartPanel(m, expanded = false) {
  const events = batterFilter === 'all' ? m.events : m.events.filter(e => e.batter === batterFilter);
  const controls = '<div class="segmented"><button data-action="chart" data-value="shot" aria-pressed="' + (chartMode === 'shot') + '">Wagon wheel</button>' +
    '<button data-action="chart" data-value="pitch" aria-pressed="' + (chartMode === 'pitch') + '">Pitch map</button></div>';
  const select = expanded ? '<label class="field-label">Batter<select id="batter-filter"><option value="all">All batters</option>' +
    m.batterStats.map(b => '<option value="' + escape(b.name) + '"' + (batterFilter === b.name ? ' selected' : '') + '>' + escape(b.name) + '</option>').join('') + '</select></label>' : '';
  return panel('ShotVision', 'Illustrative shot locations', controls + '<div class="chart-wrap">' + shotChart(events, chartMode) +
    '<div class="chart-legend"><span><i class="legend-dot four"></i>Boundary</span><span><i class="legend-dot single"></i>Other runs</span><span><i class="legend-dot muted"></i>Dot ball</span></div></div>' + select,
    expanded ? '' : linkTo('shotvision', 'Explore'));
}
function commentary(m, limit = 6) {
  return '<div class="commentary">' + m.events.slice(-limit).reverse().map(e => '<div class="comment-row"><span class="comment-over">' + e.label + '</span>' +
    ballChip(e) + '<div><strong>' + deliveryLabel(e) + '</strong><small>' + escape(e.batter) + ' facing ' + escape(e.bowler) + '</small></div></div>').join('') + '</div>';
}
function overview(m) {
  return sectionTitle('MATCH DESK / OVERVIEW', 'Match centre', 'Your view of the chase, from the scoreboard to the shot map.') +
    scoreCard(m) + '<div class="dashboard-grid">' + chartPanel(m) +
    panel('Chase signals', 'Key numbers from this innings', metrics(m), linkTo('cricketpulse', 'Explore')) + '</div>' +
    panel('Latest deliveries', 'Newest ball first', commentary(m, 4), linkTo('live-arena', 'Live Arena'));
}
function arena(m) {
  return sectionTitle('MATCH DESK / LIVE ARENA', 'Live Arena', 'Follow the simulated ball-by-ball feed.') + scoreCard(m) +
    '<div class="two-col">' + panel('At the crease', 'Current batting pair', '<div class="stat-list">' +
      [m.striker, m.nonStriker].map((name, i) => '<div class="stat-row"><span>' + escape(name) + '</span>' + pill(i === 0 ? 'Facing' : 'Non striker') + '</div>').join('') + '</div>') +
    panel('Innings figures', 'Chase overview', metrics(m)) + '</div>' + panel('Ball by ball', 'Most recent 18 deliveries', commentary(m, 18));
}
function pulse(m) {
  const rows = overSummary(m.events);
  return sectionTitle('MATCH DESK / ANALYTICS', 'CricketPulse', 'Understand the shape of the innings through the numbers.') +
    panel('Runs per over', 'Completed overs and the current over', runBars(rows)) +
    '<div class="two-col">' + panel('Chase signals', 'Current match rates', metrics(m)) +
    panel('Batting figures', 'Runs and balls faced', '<div class="stat-list">' + m.batterStats.map(b => '<div class="stat-row"><span>' + escape(b.name) + '</span><strong>' + b.runs + ' <small>(' + b.balls + ')</small></strong></div>').join('') + '</div>') + '</div>';
}
function story(m) {
  return sectionTitle('MATCH DESK / TIMELINE', 'Match Story', 'A readable account of the chase, one over at a time.') +
    panel('Over by over', 'Newest over first', '<div class="story-list">' + overSummary(m.events).slice().reverse().map(r =>
      '<article class="story-row"><span class="story-number">' + String(r.over).padStart(2, '0') + '</span><div><h3>Over ' + r.over +
      '</h3><p>' + r.runs + ' runs' + (r.wickets ? ' · ' + r.wickets + ' wicket' : '') + ' · ' + r.balls.length + ' balls</p></div><div class="balls">' + r.balls.map(ballChip).join('') + '</div></article>').join('') + '</div>');
}

const choices = [
  { id: 'low', label: '0–5', min: 0, max: 5 },
  { id: 'mid', label: '6–10', min: 6, max: 10 },
  { id: 'high', label: '11+', min: 11, max: Infinity }
];
function predictionScore(m) {
  let points = 0, resolved = 0, correct = 0;
  for (const [over, choice] of Object.entries(saved.predictions)) {
    if (Number(over) * 6 + 6 > m.balls) continue;
    const row = overSummary(m.events)[Number(over)];
    const option = choices.find(c => c.id === choice);
    if (!row || !option) continue;
    resolved++;
    if (row.runs >= option.min && row.runs <= option.max) { correct++; points += 10; }
  }
  return { points, resolved, correct };
}
function predictions(m) {
  const selected = saved.predictions[m.predictionOver];
  const stats = predictionScore(m);
  const canPick = !m.finished && m.balls % 6 !== 0;
  return sectionTitle('FAN STUDIO / PREDICTIONS', 'Prediction Arena', 'Predict the total runs in the current over. Correct picks earn 10 points.') +
    panel('Current over', 'Over ' + (m.predictionOver + 1) + ' · ' + m.overRuns + ' runs so far',
      '<div class="prediction-options">' + choices.map(c => '<button class="choice ' + (selected === c.id ? 'chosen' : '') +
        '" data-action="predict" data-value="' + c.id + '" aria-pressed="' + (selected === c.id) + '"' + (!canPick || selected ? ' disabled' : '') +
        '><strong>' + c.label + '</strong><span>runs</span></button>').join('') + '</div><p class="helper">' +
        (selected ? 'Your pick is saved for this over.' : canPick ? 'Choose one range before the over ends.' : 'The over is complete or the match has ended.') + '</p>') +
    panel('Your record', 'Stored on this device', '<div class="stat-list"><div class="stat-row"><span>Points</span><strong>' + stats.points +
      '</strong></div><div class="stat-row"><span>Correct picks</span><strong>' + stats.correct + ' / ' + stats.resolved + '</strong></div></div>');
}
const polls = [
  { id: 'winner', question: 'Who takes the match?', options: [['IND', 'India', 62], ['AUS', 'Australia', 38]] },
  { id: 'six', question: 'What comes next?', options: [['boundary', 'Boundary', 45], ['single', 'Single', 34], ['dot', 'Dot ball', 21]] }
];
function crowd() {
  return sectionTitle('FAN STUDIO / SENTIMENT', 'CrowdPulse', 'Explore sample fan sentiment and cast a local vote.') +
    polls.map(p => {
      const vote = saved.votes[p.id];
      const total = 100 + (vote ? 1 : 0);
      const body = '<div class="poll-options">' + p.options.map(([id, label, count]) => {
        const pct = Math.round((count + Number(vote === id)) / total * 100);
        return '<button class="poll-option ' + (vote === id ? 'voted' : '') + '" data-action="vote" data-poll="' + p.id + '" data-value="' + id +
          '" aria-pressed="' + (vote === id) + '"' + (vote ? ' disabled' : '') + '><span class="poll-fill" style="width:' + pct +
          '%"></span><span>' + label + '</span><strong>' + pct + '%</strong></button>';
      }).join('') + '</div><p class="helper">' + (vote ? 'Your vote is saved on this device.' : 'Sample totals · Select an option to vote.') + '</p>';
      return panel(p.question, 'Demo poll', body);
    }).join('');
}
function fanRoom() {
  const entries = saved.messages.slice().reverse().map(msg => '<article class="message"><span class="avatar">' +
    escape(msg.name.slice(0, 1).toUpperCase()) + '</span><div><strong>' + escape(msg.name) + '</strong><p>' + escape(msg.text) + '</p></div></article>').join('');
  return sectionTitle('FAN STUDIO / COMMUNITY', 'Fan Room', 'Write a stadium message in this local demo room.') +
    panel('Stadium chat', 'Messages are stored on this device', '<form id="chat-form" class="stack-form">' +
      '<label class="field-label">Display name<input name="alias" maxlength="24" required value="' + escape(saved.alias || 'Fan') + '"/></label>' +
      '<label class="field-label">Message<input name="message" maxlength="240" placeholder="Share your take on the chase" required/></label>' +
      '<button class="primary-btn" type="submit">' + icon('chat', 17) + ' Post message</button></form>' +
      '<div class="messages">' + (entries || '<p class="empty">No messages yet. Start the conversation.</p>') + '</div>');
}
function answerQuestion(question, m) {
  const q = question.toLowerCase();
  if (/batting|batter|crease|striker|who is in/.test(q)) return m.striker + ' is facing. ' + m.nonStriker + ' is at the other end.';
  if (/need|required|target|chase|remaining/.test(q)) return m.finished ? m.result + '.' :
    'India need ' + m.needed + ' runs from ' + m.remaining + ' balls to reach ' + TARGET + '. The required rate is ' + m.required + ' runs per over.';
  if (/score|wicket|overs|run rate/.test(q)) return 'India are ' + m.runs + '/' + m.wickets + ' after ' + m.oversText + ' overs. The current run rate is ' + m.rate + '.';
  if (/bowler|bowling|bowl/.test(q)) return 'The latest delivery was bowled by ' + m.events[m.events.length - 1].bowler + '.';
  if (/boundary|four|six/.test(q)) {
    const fours = m.events.filter(e => e.runs === 4).length;
    const sixes = m.events.filter(e => e.runs === 6).length;
    return 'The simulated innings contains ' + fours + ' fours and ' + sixes + ' sixes so far.';
  }
  return 'I can answer questions about the current score, batting pair, required rate, latest bowler and boundaries. Try one of those.';
}
function brain() {
  const answers = saved.answers.slice().reverse().map(a => '<article class="answer"><strong>' + escape(a.question) +
    '</strong><p>' + escape(a.answer) + '</p></article>').join('');
  return sectionTitle('FAN STUDIO / MATCH Q&A', 'Cricket Brain', 'Ask a question answered from the current simulated match data.') +
    panel('Ask the match', 'Answers use the displayed score and deliveries', '<form id="brain-form" class="stack-form">' +
      '<label class="field-label">Your question<input name="question" maxlength="160" placeholder="How many runs are needed?" required/></label>' +
      '<button class="primary-btn" type="submit">' + icon('spark', 17) + ' Ask Cricket Brain</button></form>' +
      '<div class="suggestions">' + ['Who is batting?', 'How many runs are needed?', 'What is the score?'].map(q =>
        '<button data-action="suggest" data-value="' + escape(q) + '">' + escape(q) + '</button>').join('') + '</div>' +
      '<div class="messages">' + (answers || '<p class="empty">Your questions and answers will appear here.</p>') + '</div>');
}
function passport(m) {
  const stats = predictionScore(m);
  return sectionTitle('FAN STUDIO / PROFILE', 'My Passport', 'Your local cricket profile and prediction record.') +
    panel('Fan profile', 'Saved on this device', '<form id="profile-form" class="stack-form">' +
      '<label class="field-label">Display name<input name="alias" maxlength="24" value="' + escape(saved.alias) + '" placeholder="Your fan name" required/></label>' +
      '<button class="primary-btn" type="submit">' + icon('badge', 17) + ' Save profile</button></form>') +
    panel('Achievements', 'Based on your local activity', '<div class="stat-list"><div class="stat-row"><span>Fan level</span>' +
      pill(stats.points >= 20 ? 'Match analyst' : 'Stadium fan', 'accent') + '</div><div class="stat-row"><span>Prediction points</span><strong>' +
      stats.points + '</strong></div><div class="stat-row"><span>Correct predictions</span><strong>' + stats.correct +
      '</strong></div><div class="stat-row"><span>Chat messages</span><strong>' + saved.messages.length + '</strong></div></div>');
}
function shotPage(m) {
  return sectionTitle('MATCH DESK / SHOT ANALYSIS', 'ShotVision', 'Explore illustrative shot locations for the innings or a selected batter.') +
    chartPanel(m, true) + panel('Batting figures', 'Runs and balls faced', '<div class="stat-list">' +
      m.batterStats.map(b => '<div class="stat-row"><span>' + escape(b.name) + '</span><strong>' + b.runs + ' (' + b.balls + ')</strong></div>').join('') + '</div>');
}
function content(m) {
  switch (route) {
    case 'live-arena': return arena(m);
    case 'shotvision': return shotPage(m);
    case 'cricketpulse': return pulse(m);
    case 'match-story': return story(m);
    case 'prediction-arena': return predictions(m);
    case 'crowdpulse': return crowd();
    case 'fan-room': return fanRoom();
    case 'cricket-brain': return brain();
    case 'passport': return passport(m);
    default: return overview(m);
  }
}
function renderMain() {
  const main = document.getElementById('main');
  if (!main) return;
  main.innerHTML = '<div class="content-inner">' + content(getMatch(saved.balls)) +
    '<footer class="page-footer"><span>Krikbuzz Live</span><span>Simulated match data · Demo experience</span></footer></div>';
}
function render() {
  app.innerHTML = header() + '<div class="workspace">' + sidebar() + '<main id="main" tabindex="-1"></main></div>' +
    '<div id="toast" role="status" aria-live="polite"></div>';
  renderMain();
}
function toast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('visible');
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => el.classList.remove('visible'), 2400);
}
function advance() {
  const current = getMatch(saved.balls);
  if (current.finished) { playing = false; return; }
  saved.balls++;
  if (getMatch(saved.balls).finished) playing = false;
  persist();
}
app.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button || button.disabled) return;
  const action = button.dataset.action;
  if (action === 'play') playing = !playing;
  if (action === 'step') { playing = false; advance(); }
  if (action === 'reset') {
    playing = false;
    saved.balls = INITIAL_BALLS;
    saved.predictions = {};
    persist();
    toast('Match and prediction record reset');
  }
  if (action === 'chart') chartMode = button.dataset.value;
  if (action === 'predict') {
    const m = getMatch(saved.balls);
    if (!m.finished && m.balls % 6 !== 0 && !saved.predictions[m.predictionOver]) {
      saved.predictions[m.predictionOver] = button.dataset.value;
      persist();
      toast('Prediction saved');
    }
  }
  if (action === 'vote' && !saved.votes[button.dataset.poll]) {
    saved.votes[button.dataset.poll] = button.dataset.value;
    persist();
    toast('Vote saved');
  }
  if (action === 'suggest') {
    const question = button.dataset.value;
    saved.answers.push({ question, answer: answerQuestion(question, getMatch(saved.balls)) });
    saved.answers = saved.answers.slice(-20);
    persist();
  }
  renderMain();
});
app.addEventListener('change', event => {
  if (event.target.id === 'batter-filter') { batterFilter = event.target.value; renderMain(); }
});
app.addEventListener('submit', event => {
  const form = event.target;
  if (!['chat-form', 'brain-form', 'profile-form'].includes(form.id)) return;
  event.preventDefault();
  const data = new FormData(form);
  if (form.id === 'chat-form') {
    const name = String(data.get('alias') || '').trim().slice(0, 24);
    const text = String(data.get('message') || '').trim().slice(0, 240);
    if (!name || !text) return;
    saved.alias = name;
    saved.messages.push({ name, text });
    saved.messages = saved.messages.slice(-100);
    toast('Message posted locally');
  } else if (form.id === 'brain-form') {
    const question = String(data.get('question') || '').trim().slice(0, 160);
    if (!question) return;
    saved.answers.push({ question, answer: answerQuestion(question, getMatch(saved.balls)) });
    saved.answers = saved.answers.slice(-20);
  } else {
    const alias = String(data.get('alias') || '').trim().slice(0, 24);
    if (!alias) return;
    saved.alias = alias;
    toast('Profile saved');
  }
  persist();
  renderMain();
});
window.addEventListener('hashchange', () => {
  route = currentRoute();
  render();
  window.scrollTo({ top: 0, behavior: 'instant' });
});
setInterval(() => {
  if (!playing || document.hidden) return;
  const active = document.activeElement;
  if (active && ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(active.tagName) && active.dataset.action !== 'play') return;
  advance();
  renderMain();
}, 4000);
render();
