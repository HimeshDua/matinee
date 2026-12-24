/* A mascot from nothing, complete: Rosco the raccoon, who should not have touched the switch. Put it in scenes.js of a film with the world "blank" and look.
   0,0 is the ground under him, he is 330 high and looks right. The fills are flat to keep this short: paint yours in the material of your world. */
const ROSCO = { x: 300, y: 860, lean: 0, hand: [70, -120], brow: 0, head: 0, tail: 0 };
const rosco = (v) => {
  const fill = (d, c) => `<path d="${d}" fill="${c}"/>`, bone = (l, w, c) => `<path d="${l.d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const foot = (k) => { const p = (v.step / 150 + k) % 1; return p < 0.5 ? [(0.25 - p) * 150 * v.going, 0] : [(p - 0.75) * 150 * v.going, -34 * v.going * Math.sin((p - 0.5) * 2 * Math.PI)]; };
  const leg = (x, k, c) => { const f = foot(k); return bone(Kit.limb([x, -92], [x + f[0], -14 + f[1]], 41, 41, -1), 34, c); };
  const arm = (x, to, c) => bone(Kit.limb([x, -170 + v.breath * 2], to, 66, 62, 1), 26, c), sw = Math.sin((v.step / 150) * 2 * Math.PI) * 30 * v.going;
  const tail = Kit.chain(-46, -96, 170, { angle: 205, curl: 95 + v.tail, wag: v.breath * 0.4 }), ring = [3, 5, 7, 9].map((i) => fill(Kit.blob(17 - i, 21 - i, { x: tail[i][0], y: tail[i][1], seed: i }), "#2c2a33")).join("");
  const eye = (x) => `<g transform="translate(${x} 4) scale(1 ${1 - v.blink * 0.92})"><circle r="11" fill="#fff"/><circle cx="4" r="6.5" fill="#17151c"/></g>`;
  return `<g transform="translate(${v.x} ${v.y}) rotate(${v.lean})">${fill(Kit.stroke(tail, { width: 58, thin: 0.35, root: true }), "#8b8794")}${ring}
    ${arm(-10, [-28 - sw, -96], "#6f6b79")}${leg(-24, 0.5, "#5d5967")}${fill(Kit.blob(62, 78, { y: -140, seed: 4, amp: 0.03 }), "#8b8794")}${fill(Kit.blob(36, 52, { x: 18, y: -128, seed: 7, amp: 0.03 }), "#cfcad3")}${leg(22, 0, "#6f6b79")}
    <g transform="translate(14 ${-240 + v.breath * 2}) rotate(${v.head})">${fill("M-58 -30L-50 -84L-14 -56ZM18 -58L52 -86L58 -30Z", "#6f6b79")}${fill(Kit.blob(74, 60, { seed: 2, amp: 0.02 }), "#8b8794")}${fill("M-66 -4Q-20 -30 20 -14Q50 -26 72 -2Q58 26 22 16Q-28 34 -66 -4Z", "#2c2a33")}${eye(-20)}${eye(42)}
      ${fill(Kit.blob(34, 22, { x: 40, y: 32, seed: 5 }), "#e9e5ea")}<circle cx="68" cy="24" r="9" fill="#17151c"/>${v.mouth > 0.08 ? `<ellipse cx="44" cy="42" rx="15" ry="${3 + v.mouth * 13}" fill="#5b1f2b"/>` : `<path d="M28 42Q44 50 58 40" fill="none" stroke="#17151c" stroke-width="4" stroke-linecap="round"/>`}
      <path d="M-34 ${-22 + v.brow * 8}L-6 ${-22 - v.brow * 8}M30 ${-22 - v.brow * 8}L58 ${-22 + v.brow * 8}" stroke="#cfcad3" stroke-width="7" stroke-linecap="round"/></g>
    ${arm(12, [v.hand[0] + sw, v.hand[1]], "#7d7987")}</g>`;
};
scene({
  id: "switch", name: "The switch",
  say: ["Rosco found {walk}the switch.", "He should {reach}not have {pull}touched it."],
  draw: () => layer(1, svg(1920, 1080, `<path d="M0 866H1920" stroke="#333" stroke-width="8"/><g id="lever"><path d="M0 0V-90" stroke="#b33" stroke-width="22" stroke-linecap="round"/><circle cy="-96" r="24" fill="#b33"/></g><g id="rosco"></g>`)),
  play(s) {
    s.set("#lever", { x: 1290, y: 640, rot: -25 });
    s.puppet("#rosco", rosco, ROSCO, [
      ["walk", 2.0, { x: 1130 }],
      ["walk+2", 0.4, { head: -10 }],
      ["reach", 0.5, { hand: [128, -292], lean: 4 }],
      ["pull", 0.18, { hand: [176, -262], lean: 9 }, "in"],
      ["pull+0.3", 0.35, { hop: 120, hand: [90, -250], lean: -6, brow: -1, tail: -70, x: 1040, slide: true }],
    ], { talk: true });
    s.tween("#lever", { rot: 25 }, { at: "pull", for: 0.18, ease: "in" });
  },
});
