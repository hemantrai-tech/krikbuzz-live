const colors = { 1: '#72c8b5', 2: '#72c8b5', 3: '#72c8b5', 4: '#d6f36a', 6: '#ffb565' };

export function stadiumArt() {
  return `<svg class="stadium-art" viewBox="0 0 440 270" aria-hidden="true">
    <defs>
      <radialGradient id="fieldFill"><stop stop-color="#477a55"/><stop offset="1" stop-color="#1d4937"/></radialGradient>
      <linearGradient id="pitchFill" x1="0" x2="1"><stop stop-color="#ac9a64"/><stop offset="1" stop-color="#d4be78"/></linearGradient>
      <filter id="fieldShadow"><feGaussianBlur stdDeviation="10"/></filter>
    </defs>
    <ellipse cx="235" cy="150" rx="190" ry="110" fill="#071a11" opacity=".7" filter="url(#fieldShadow)"/>
    <g transform="rotate(-13 230 135)">
      <ellipse cx="230" cy="135" rx="197" ry="113" fill="#142e26" stroke="#668a68" stroke-width="1"/>
      <ellipse cx="230" cy="135" rx="188" ry="105" fill="none" stroke="#95ae81" stroke-opacity=".45" stroke-dasharray="2 4" stroke-width="5"/>
      <ellipse cx="230" cy="135" rx="178" ry="96" fill="url(#fieldFill)" stroke="#a4bd8c" stroke-width="1.5"/>
      <g fill="none" stroke="#8db18a" stroke-opacity=".27">
        <ellipse cx="230" cy="135" rx="151" ry="80"/><ellipse cx="230" cy="135" rx="123" ry="65"/>
        <ellipse cx="230" cy="135" rx="95" ry="50"/><ellipse cx="230" cy="135" rx="66" ry="34"/>
      </g>
      <path d="M64 135h332M230 41v188" stroke="#b0c798" stroke-opacity=".22" stroke-dasharray="4 5"/>
      <ellipse cx="230" cy="135" rx="48" ry="26" fill="none" stroke="#b4c99e" stroke-opacity=".65" stroke-dasharray="4 3"/>
      <rect x="220" y="103" width="20" height="64" rx="2" fill="url(#pitchFill)"/>
      <path d="M217 110h26m-26 50h26" stroke="#e8ddb3" stroke-width="1.5"/>
      <g fill="#d6f36a"><circle cx="125" cy="104" r="3"/><circle cx="325" cy="100" r="3"/><circle cx="293" cy="183" r="3"/><circle cx="154" cy="177" r="3"/></g>
      <path d="M229 159Q170 129 113 92M229 159Q287 128 350 90" fill="none" stroke="#d6f36a" stroke-width="2" stroke-linecap="round" stroke-dasharray="4 4" opacity=".8"/>
    </g>
  </svg>`;
}

export function shotChart(events, mode = 'shot') {
  const pitch = mode === 'pitch';
  const marks = events.filter(e => !e.wicket).slice(-60).map((e, i) => {
    const angle = (e.angle - 90) * Math.PI / 180;
    const color = colors[e.runs] || '#65796e';
    if (pitch) {
      const x = 150 + ((e.index * 17) % 65 - 32);
      const y = 54 + ((e.index * 23) % 145);
      return `<circle cx="${x}" cy="${y}" r="3.5" fill="${color}" opacity=".85"/>`;
    }
    const radius = e.runs >= 4 ? 100 : 22 + e.distance * .6;
    const x = 150 + Math.cos(angle) * radius;
    const y = 133 + Math.sin(angle) * radius * .83;
    return `<path d="M150 133L${x.toFixed(1)} ${y.toFixed(1)}" stroke="${color}" stroke-width="${e.runs >= 4 ? 2 : 1.3}" opacity=".64"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.4" fill="${color}"/>`;
  }).join('');
  return `<svg class="shot-chart" viewBox="0 0 300 266" role="img" aria-label="${pitch ? 'Illustrative pitch locations' : 'Illustrative wagon wheel'}">
    <defs><radialGradient id="chartField"><stop stop-color="#2b493b"/><stop offset="1" stop-color="#192e27"/></radialGradient></defs>
    ${pitch ? `<rect x="99" y="12" width="102" height="240" rx="8" fill="#3a4b34" stroke="#82935c"/>
      <path d="M99 65h102M99 120h102M99 175h102M130 12v240m40-240v240" stroke="#879574" stroke-opacity=".45" stroke-dasharray="4 4"/>
      <path d="M125 25h50m-50 212h50" stroke="#ded5a6" stroke-width="2"/>` :
      `<ellipse cx="150" cy="133" rx="128" ry="109" fill="url(#chartField)" stroke="#76917c"/>
       <g fill="none" stroke="#7d9a83" stroke-opacity=".35"><ellipse cx="150" cy="133" rx="95" ry="81"/><ellipse cx="150" cy="133" rx="62" ry="52"/><path d="M22 133h256M150 24v218M59 56l182 154M59 210 241 56"/></g>
       <rect x="145" y="111" width="10" height="44" rx="2" fill="#c4aa70"/>`}
    ${marks}</svg>`;
}

export function runBars(rows) {
  const max = Math.max(12, ...rows.map(r => r.runs));
  return `<div class="run-bars" aria-label="Runs per over">${rows.map(r =>
    `<div class="bar-column" title="Over ${r.over}: ${r.runs} runs"><span class="bar-value">${r.runs}</span><i style="height:${Math.max(4, r.runs / max * 100)}%" class="${r.over === rows.length ? 'latest' : ''}"></i><small>${r.over}</small></div>`
  ).join('')}</div>`;
}
