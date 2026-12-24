/* A new world. Fill every part from the material you chose. references/worlds.md says how. */
world({
  name: "Blank",
  googleFonts: ["Bricolage Grotesque:wght@500;800"],        /* downloaded once by build.mjs */
  fonts: ["800 60px 'Bricolage Grotesque'"],                /* must be in memory before the first frame */
  step: 12,                                                 /* things move 12 times a second, like stop motion. 0 is smooth */
  css: `
    #stage { --ground:#26313a; --ink:#f3ead8; --accent:#e8a13a; background:var(--ground); color:var(--ink); font-family:'Bricolage Grotesque',sans-serif; font-weight:800 }
    #cap p { position:absolute; left:210px; right:210px; bottom:58px; text-align:center; font-size:44px; font-weight:500 }
  `,
  ground: () => layer(0.4, `<div class="fill" style="background:var(--ground)"></div>`),
  over: () => `<div class="fill" style="background-image:${Kit.texture("grain")}"></div>`,
  enter: "fall", leave: "drop", transition: "iris",
  moves: {},
  transitions: {},
  sounds: {},
});
