/* The preview around the stage. In render mode (?render) it only gets the stage ready and waits. */
(async () => {
  "use strict";
  const $ = (q) => document.querySelector(q), render = /[?&]render/.test(location.search);
  const fail = (e) => { window.FILM_ERROR = String((e && e.message) || e); console.error(e); $("#film-side").innerHTML = `<h1>The film cannot start</h1><p class="warn"></p>`; $("#film-side .warn").textContent = window.FILM_ERROR; };
  if (render) document.body.classList.add("render");
  const ask = new URLSearchParams(location.search).get("only"), only = ask === null ? null : ask.split(",").filter(Boolean);
  const step = async (i, n, name) => { window.FILM_STEP = n ? `drawing ${name} (${i + 1} of ${n})` : `setting up ${name}`; if (!render && n) { $("#film-side").innerHTML = `<h1></h1><p class="sum">Drawing scene ${i + 1} of ${n}</p>`; $("#film-side h1").textContent = Film.info.title || "Film"; await new Promise((r) => setTimeout(r)); } };
  try { await Film.build({ only, step }); window.FILM_STEP = "loading pictures"; await Film.ready(); Film.seek(0); } catch (e) { fail(e); return; }
  window.FILM_READY = true;
  if (render) return;

  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`, esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  const T = Film.timeline(), info = Film.info, SPEEDS = [1, 1.5, 2, 3], full = () => document.fullscreenElement;
  const snd = info.sound ? new Audio(info.sound) : null; if (snd) snd.preload = "auto";
  let playing = false, t = 0, speed = 1, was = 0, key = "";
  $("#film-scrub").max = Film.total;
  function fit() {
    const r = $("#film-room").getBoundingClientRect(), w = full() ? innerWidth : r.width, h = full() ? innerHeight : r.height, k = Math.min(w / Film.W, h / Film.H);
    Film.stage.style.transform = `translate(${(w - Film.W * k) / 2}px,${(h - Film.H * k) / 2}px) scale(${k})`;
    $("#film-ui").style.visibility = full() ? "hidden" : "";
  }
  function side() {
    const s = T.findLast((q) => t >= q.start) || T[0], l = s.lines.findLast((q) => t >= q.at), k = s.id + (l ? l.at : "");
    if (k === key) return; key = k;
    const spoken = T.some((q) => q.lines.some((x) => !x.recorded));
    $("#film-side").innerHTML = `<h1>${esc(info.title || "Film")}</h1><p class="sum">${T.length} scenes, ${mmss(Film.total)}${spoken ? ", voice not recorded yet" : ""}</p>
      ${Film.problems.map((p) => `<p class="warn">${esc(p)}</p>`).join("")}
      <div class="now"><h2>${esc(s.name)}</h2>${s.lines.map((q) => `<p class="${q === l ? "on" : "dim"}">${esc(q.text)}</p>`).join("")}${s.facts.map((f) => `<p class="fact">${esc(typeof f === "string" ? f : `${f.claim} (${f.source})`)}</p>`).join("")}</div>
      <ol>${T.map((q) => `<li><button data-at="${q.start + q.into}" aria-current="${q === s}"><span>${mmss(q.start)}</span><span>${esc(q.name)}</span></button></li>`).join("")}</ol>`;
  }
  function paint() { Film.seek(t); $("#film-clock").textContent = `${mmss(t)} / ${mmss(Film.total)}`; $("#film-scrub").value = t; side(); }
  function go(to) { t = Math.max(0, Math.min(Film.total, to)); if (snd) snd.currentTime = Math.min(t, snd.duration || t); paint(); }
  function play(on) { if (on && t >= Film.total - 0.05) go(0); playing = on; $("#film-play").textContent = on ? "Pause" : "Play"; $("#film-play").setAttribute("aria-label", on ? "Pause" : "Play"); if (snd) { snd.playbackRate = speed; on ? snd.play().catch(() => {}) : snd.pause(); } was = performance.now(); if (on) requestAnimationFrame(loop); }
  function loop(n) {
    if (!playing) return;
    t += ((n - was) / 1000) * speed; was = n;
    if (snd && !snd.paused && snd.currentTime && Math.abs(snd.currentTime - t) > 0.06) t = snd.currentTime;
    if (t >= Film.total) { t = Film.total; paint(); play(false); return; }
    paint(); requestAnimationFrame(loop);
  }
  $("#film-play").onclick = () => play(!playing);
  $("#film-scrub").oninput = (e) => go(+e.target.value);
  $("#film-speed").onclick = () => { speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]; $("#film-speed").textContent = speed + "x"; if (snd) snd.playbackRate = speed; };
  $("#film-full").onclick = () => (full() ? document.exitFullscreen() : document.documentElement.requestFullscreen());
  $("#film-side").onclick = (e) => { const b = e.target.closest("[data-at]"); if (b) go(+b.dataset.at); };
  addEventListener("keydown", (e) => { if (e.target.matches("input") && e.key !== " ") return; if (e.key === " ") { e.preventDefault(); play(!playing); } if (e.key === "ArrowRight") go(t + 2); if (e.key === "ArrowLeft") go(t - 2); });
  addEventListener("resize", fit); document.addEventListener("fullscreenchange", fit);
  Film.stage.onclick = () => play(!playing);
  fit(); go(+(location.hash.match(/t=([\d.]+)/) || [])[1] || 0);
})();
