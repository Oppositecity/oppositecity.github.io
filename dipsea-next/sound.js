// Two sets of ears: one in the air, one under water.
import { makeSound as land } from './sound-land.js';
import { makeSound as wet } from './sound-wet.js';
export function makeSound() {
  const L = land(), W = wet(); let w = false, h = true; const set = () => { L.hush(h && !w); W.hush(h && w); };
  return { start() { L.start(); W.start(); set(); }, toggle() { L.toggle(); const v = W.toggle(); set(); return v; }, hush(v) { h = v; set(); }, wet(v) { if (v !== w) { w = v; set(); } }, step: (a, b) => (w ? W : L).step(a, b), hit: () => (w ? W : L).hit(), ping: () => w && W.ping(), chomp: () => W.hit(), kick: () => W.kick(), hum: v => W.hum(v), tick(o) { (w ? W : L).tick(o); } };
}
