/* Retirement-only channel-change card for the Antenna television. */
(() => {
  if (!window.SAATH?.data?.retirement || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const stage = document.getElementById("stage");
  if (!stage) return;

  const attach = () => {
    const tv = stage.querySelector(".op-antenna .an-tv");
    const screen = tv?.closest(".an-screen");
    if (!tv || !screen) return false;

    const card = document.createElement("div");
    card.className = "an-rail-loader";
    card.setAttribute("aria-hidden", "true");
    card.innerHTML = `
      <svg viewBox="0 0 260 135" role="presentation" focusable="false">
        <g class="an-steam-puffs" fill="#f2e7cd">
          <circle class="puff p1" cx="98" cy="24" r="7"/>
          <circle class="puff p2" cx="105" cy="18" r="9"/>
          <circle class="puff p3" cx="111" cy="11" r="11"/>
        </g>
        <path d="M26 103h210M39 110h194" stroke="#c7a46a" stroke-width="3" stroke-linecap="round"/>
        <path d="M45 103v8m28-8v8m28-8v8m28-8v8m28-8v8m28-8v8m28-8v8" stroke="#c7a46a" stroke-width="3"/>
        <g class="an-steam-body">
          <path d="M42 83h24V70c0-15 11-26 26-26h60v-8h39v45h23v18H42Z" fill="#2d6470" stroke="#e3b76d" stroke-width="4" stroke-linejoin="round"/>
          <path d="M58 82h92m42 0h22M67 52h78" stroke="#f4d491" stroke-width="3" stroke-linecap="round"/>
          <path d="M152 41h36v29h-36z" fill="#1b3c4b" stroke="#e3b76d" stroke-width="3"/>
          <path d="M158 47h23v17h-23z" fill="#f3d692"/>
          <path d="m42 90-18 8 18 2" fill="#a44e39" stroke="#e3b76d" stroke-width="3"/>
          <g class="an-steam-chimney"><path d="M87 46V27h22v19" fill="#a44e39" stroke="#e3b76d" stroke-width="3"/><path d="M83 27h30" stroke="#f4d491" stroke-width="5" stroke-linecap="round"/></g>
          <g fill="#193d48" stroke="#e3b76d" stroke-width="4"><circle cx="70" cy="99" r="13"/><circle cx="120" cy="99" r="13"/><circle cx="185" cy="99" r="10"/></g>
          <g fill="#e3b76d"><circle cx="70" cy="99" r="4"/><circle cx="120" cy="99" r="4"/><circle cx="185" cy="99" r="3"/></g>
        </g>
      </svg>
      <span class="an-rail-caption" lang="hi">अगला स्टेशन<span class="an-rail-dots">...</span></span>
      <span class="an-rail-caption" lang="en">Next station<span class="an-rail-dots">...</span></span>`;
    screen.appendChild(card);

    let previous = "", showTimer, hideTimer;
    new MutationObserver(() => {
      const next = tv.firstElementChild?.className || "";
      if (next === previous) return;
      previous = next;
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
      card.classList.remove("on");
      if (!next.includes("an-ch") || next.includes("an-off") || next.includes("an-bars")) return;
      card.dataset.lang = document.documentElement.lang === "en" ? "en" : "hi";
      showTimer = setTimeout(() => card.classList.add("on"), 90);
      hideTimer = setTimeout(() => card.classList.remove("on"), 990);
    }).observe(tv, { childList: true });
    return true;
  };

  if (!attach()) {
    const mount = new MutationObserver(() => { if (attach()) mount.disconnect(); });
    mount.observe(stage, { childList: true, subtree: true });
  }
})();
