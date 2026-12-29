import { h, clear } from '../engine/dom.js';

export const meta = {
  id: 75,
  title: 'Gas Station Inspections',
  difficulty: 'Medium',
  strategies: ['Lower bounds', 'Induction', 'Constructive algorithm'],
  page: '50',
  source: { hint: '76', solution: '144' },
  par: '2n−1 moves (even n); 3n−3 (odd)',
  tagline: 'Station n twice forces a minimum-length walk, and parity decides how often the middle stations must repeat.',
  statement: 'An inspector starts at station 1 and must visit it once more. Station n must be visited twice (he may finish there). Stations 2 through n − 1 must each be inspected the same number of times. The stations are equally spaced on a line. Find the shortest valid tour for n > 1.',
  icon: '<path d="M2 25h28M6 25V13h5v12M13 25V9h5v16M20 25V14h5v11"/><circle cx="8.5" cy="9" r="2.5" fill="currentColor"/><circle cx="22.5" cy="10" r="2.5" fill="currentColor"/>',
  hints: [
    'Any tour that visits station n twice must cross the edge between n − 1 and n twice, so station n − 1 is visited at least twice; the same backward induction forces every intermediate station at least twice.',
    'That gives at least 2n visits in total and at least 2n − 1 steps. For even n, bounce back after every even station: 1, 2, 1, 2, 3, 4, 3, 4, …, n − 1, n, n − 1, n. This meets the bound.',
    'For odd n, no tour can visit every intermediate exactly twice: removing the final n−1, n, n−1, n segment from a hypothetical tour would leave a valid shorter tour with n − 2 stations. Hence at least one middle station needs three visits, and 1, 2, …, n, n−1, …, 1, 2, …, n is optimal with 3n − 3 moves.',
  ],
  solution: {
    answer: 'For even n, the minimum is 2n − 1 moves, achieved by 1, 2, 1, 2, 3, 4, 3, 4, …, n − 1, n, n − 1, n. For odd n, the minimum is 3n − 3 moves, achieved by 1, 2, …, n, n − 1, …, 2, 1, 2, …, n.',
    steps: [
      'Station 1 and station n each need two visits. Any tour visiting n twice crosses from n − 1 to n twice, and by induction down the line, every intermediate station is visited at least twice.',
      'Thus there are at least 2n visits, hence at least 2n − 1 moves. For even n, the bouncing tour 1, 2, 1, 2, 3, 4, 3, 4, …, n − 1, n, n − 1, n has 2n visits: station 1 and n appear twice and each intermediate appears twice. It is optimal.',
      'For odd n, suppose a tour existed where every intermediate station is visited exactly twice. Its last visit to n must be preceded by n − 1 and, since n is visited twice, the ending is n − 1, n, n − 1, n, with neither n nor n − 1 appearing earlier. Deleting this final segment would leave a valid tour for n − 2 stations, contradicting the base case n = 3 (where station 2 must be visited at least three times).',
      'Therefore some intermediate station must be visited at least three times when n is odd, giving at least 3(n − 2) + 4 = 3n − 2 visits and 3n − 3 moves. The tour 1, 2, …, n, n − 1, …, 1, 2, …, n visits the middle stations exactly three times and attains this bound.',
      'The lower bound and matching constructions prove both formulas are optimal.',
    ],
    why: 'The even case is a lower-bound argument met by an explicit bouncing construction. For odd n, induction shows that the apparent 2n − 1 target is impossible: a shortest tour ending with the forced double visit to n would strip down to a solution for n − 2, and the n = 3 obstruction propagates. Counting visits turns the geometry into a small integer equation.',
  },
};

export function gasPar(n) {
  if (n <= 1) return 0;
  return n % 2 === 0 ? 2 * n - 1 : 3 * n - 3;
}

export function optimalGasTour(n) {
  if (n <= 1) return [1];
  if (n % 2 === 0) {
    const tour = [];
    for (let k = 1; k <= n; k += 2) {
      if (k === 1) tour.push(1, 2, 1, 2);
      else tour.push(k, k + 1, k, k + 1);
    }
    return tour;
  }
  const tour = [];
  for (let k = 1; k <= n; k++) tour.push(k);
  for (let k = n - 1; k >= 1; k--) tour.push(k);
  for (let k = 2; k <= n; k++) tour.push(k);
  return tour;
}

export function visitCounts(seq, n) {
  const counts = new Array(n + 1).fill(0);
  for (const station of seq) if (station >= 1 && station <= n) counts[station] += 1;
  return counts.slice(1);
}

export function isValidGasTour(seq, n) {
  if (!seq.length || seq[0] !== 1) return false;
  if (seq.some((s) => !Number.isInteger(s) || s < 1 || s > n)) return false;
  for (let i = 1; i < seq.length; i++) if (Math.abs(seq[i] - seq[i - 1]) !== 1) return false;
  const counts = visitCounts(seq, n);
  if (counts[0] !== 2 || counts[n - 1] !== 2) return false;
  const middle = counts.slice(1, -1);
  return middle.length === 0 || (middle[0] > 0 && middle.every((c) => c === middle[0]));
}

export function isShortestGasTour(seq, n) {
  return isValidGasTour(seq, n) && seq.length - 1 === gasPar(n);
}

export function mount(root, api) {
  let n = 4;
  let seq = [1];
  let finished = false;
  let checks = 0;

  const sizeHost = h('div', { class: 'gas-sizes' });
  const stationsHost = h('div', { class: 'gas-line' });
  const logHost = h('div', { class: 'gas-log' });
  const controls = h('div', { class: 'controls' });
  const note = h('p', { class: 'note' });

  function reset(size = n) {
    if (finished) return;
    n = size;
    seq = [1];
    api.setStatus(`n = ${n}. Start at station 1. Click a neighbouring station to extend the tour.`, 'info');
    render();
  }

  function moveTo(station) {
    if (finished) return;
    const current = seq.at(-1);
    if (Math.abs(station - current) !== 1) {
      api.setStatus('From the current station the inspector can only walk to the next station left or right.', 'warn');
      return;
    }
    seq.push(station);
    api.setStatus(`Moved to station ${station}. Tour length: ${seq.length - 1} moves.`, 'info');
    render();
  }

  function check() {
    if (finished) return;
    checks += 1;
    if (!isValidGasTour(seq, n)) {
      api.fail('tour requirements not met');
      const counts = visitCounts(seq, n);
      const middle = counts.slice(1, -1);
      let reason = 'Not valid yet: ';
      if (counts[0] !== 2) reason += `station 1 needs 2 visits (has ${counts[0]}). `;
      else if (counts[n - 1] !== 2) reason += `station ${n} needs 2 visits (has ${counts[n - 1]}). `;
      else if (middle.length && !middle.every((c) => c > 0 && c === middle[0])) reason += 'stations 2…n−1 must all be visited the same number of times. ';
      else reason += 'the tour must start at station 1 and move only between neighbours.';
      api.setStatus(reason.trim(), 'bad');
      render();
      return;
    }
    if (seq.length - 1 > gasPar(n)) {
      api.fail('tour is valid but not shortest');
      api.setStatus(`Valid tour, but it takes ${seq.length - 1} moves. The shortest possible for n = ${n} is ${gasPar(n)}.`, 'bad');
      render();
      return;
    }
    finished = true;
    render();
    api.win({
      moves: seq.length - 1,
      par: gasPar(n),
      detail: `Shortest tour for ${n % 2 === 0 ? 'even' : 'odd'} n = ${n}: ${seq.length - 1} moves (${seq.join(', ')}).`,
    });
  }

  function render() {
    clear(sizeHost);
    [4, 5, 6, 7].forEach((size) => sizeHost.append(h('button', {
      type: 'button', class: 'chip-btn', 'aria-pressed': String(n === size), disabled: finished,
      onClick: () => reset(size),
    }, `n = ${size}`)));

    const counts = visitCounts(seq, n);
    const current = seq.at(-1);
    clear(stationsHost);
    for (let station = 1; station <= n; station++) {
      const isCurrent = station === current;
      const reachable = !finished && Math.abs(station - current) === 1;
      const need = station === 1 || station === n ? 2 : 'equal';
      stationsHost.append(h('button', {
        type: 'button',
        class: `gas-station${isCurrent ? ' current' : ''}${reachable ? ' reachable' : ''}${counts[station - 1] >= 2 && (station === 1 || station === n) ? ' done' : ''}`,
        disabled: finished || !reachable,
        'aria-label': `Station ${station}, visited ${counts[station - 1]} time${counts[station - 1] === 1 ? '' : 's'}; need ${need}`,
        onClick: () => moveTo(station),
      }, h('span', { class: 'gas-station-num' }, String(station)), h('small', {}, `${counts[station - 1]} visit${counts[station - 1] === 1 ? '' : 's'}`)));
    }
    clear(logHost);
    logHost.append(
      h('span', { class: 'pill' }, `Moves: ${seq.length - 1}`),
      h('span', { class: 'pill accent' }, `Par: ${gasPar(n)}`),
      h('span', { class: 'pill gas-seq' }, seq.join(' → ')),
    );
    clear(controls);
    controls.append(
      h('button', { type: 'button', class: 'btn ghost', disabled: finished || seq.length === 1, onClick: () => { seq.pop(); render(); } }, 'Step back'),
      h('button', { type: 'button', class: 'btn ghost', disabled: finished, onClick: () => reset(n) }, 'Restart at station 1'),
      h('button', { type: 'button', class: 'btn accent', disabled: finished, onClick: check }, 'Check tour'),
    );
    note.textContent = finished
      ? `Shortest tour complete: ${seq.join(', ')}.`
      : `Requirements: station 1 twice, station ${n} twice, stations 2…${n - 1} equally often. Click a highlighted neighbouring station.`;
    api.setStats([
      { label: 'Moves', value: `${seq.length - 1} / ${gasPar(n)}` },
      { label: 'Current', value: current },
      { label: 'Parity', value: n % 2 === 0 ? 'even n' : 'odd n' },
    ]);
  }

  root.append(
    h('div', { class: 'puzzle-section-title' }, h('span', { class: 'eyebrow' }, 'Highway inspection line'), h('strong', {}, 'Build the shortest legal tour')),
    sizeHost, stationsHost, logHost, controls, note,
  );
  render();
  return () => {};
}
