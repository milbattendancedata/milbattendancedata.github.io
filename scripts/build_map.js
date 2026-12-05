// Builds data/usmap.json (US outline + ballpark dots) from scripts/ballpark_coords.json.
// One-time setup:  npm i us-atlas topojson-client d3-geo   then   node scripts/build_map.js
const fs = require('fs'), path = require('path');
const topo = require('topojson-client'), d3 = require('d3-geo');
const us = JSON.parse(fs.readFileSync(require.resolve('us-atlas/states-10m.json'), 'utf8'));
const coords = JSON.parse(fs.readFileSync(path.join(__dirname, 'ballpark_coords.json'), 'utf8'));
const W = 960, H = 600, skip = new Set(['02', '15', '60', '66', '69', '72', '78']);
const states = { type: 'GeometryCollection', geometries: us.objects.states.geometries.filter(g => !skip.has(g.id)) };
const fc = topo.feature(us, states);
const proj = d3.geoAlbers().fitExtent([[6, 26], [W - 6, H - 6]], fc);
const gp = d3.geoPath(proj).digits(1);
const out = { w: W, h: H, land: gp(topo.merge(us, states.geometries)), borders: gp(topo.mesh(us, states, (a, b) => a !== b)), pts: {} };
Object.keys(coords).forEach(id => { const p = proj([coords[id].lon, coords[id].lat]); out.pts[id] = [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10, coords[id].city]; });
fs.writeFileSync(path.join(__dirname, '..', 'data', 'usmap.json'), JSON.stringify(out));
console.log('teams', Object.keys(out.pts).length, 'bytes', fs.statSync(path.join(__dirname, '..', 'data', 'usmap.json')).size);
