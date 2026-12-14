/*
 * Antenna: a save-the-date on the family's 90s television (Gautam, 11 November 2026, from a reel of a
 * save-the-date playing on an old CRT). A layout for the invite engine (engine.js loads it when
 * theme.json says "layout": "antenna"). It draws:
 *
 *  - the "antenna" opening: a painted 90s living room (art.closed), its television switched off, the
 *    screen measured in the painting (opening.screen). The guest's tap switches the set on and the
 *    camera moves in until the screen fills the phone: colour bars, then the channels on the beat of the
 *    design's own score, each change a click of the knob and a burst of static: the news (the rishta
 *    is pakka), the weather for the day, a cricket scorecard counting the days left, a song show of
 *    their photos, an ad break, and the end card with their names, the date and the town. The camera
 *    then moves back out to the room;
 *  - the first screen: the same room, laid out exactly as the gate laid it out, the television showing
 *    the end card, so nothing moves when the gate fades.
 *
 * On the guest's page a tap on the set changes the channel at once, and the score jumps with it. The
 * cut runs on a grid of beats (opening.bpm; opening.lead: when, in seconds into the track, its first
 * beat falls). Everything moves with the Web Animations API and setTimeout, which the video exporter's
 * clock steps frame by frame. The knob's sound effects (opening.sfx) play over the score on the page,
 * and the exporter mixes them in at the same moments (window.__reel.sfx).
 *
 * opening: { type: "antenna", aspect, focus, screen: {left, top, right, bottom}, bpm, lead, seconds, track, sfx: { on, change } }
 */
(() => {
  const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; parent?.appendChild(e); return e; };
  const wait = (ms) => new Promise((r) => setTimeout(r, Math.max(0, ms)));
  const ready = (img) => new Promise((ok, bad) => { if (img.complete && img.naturalWidth) ok(img); else { img.addEventListener("load", () => ok(img), { once: true }); img.addEventListener("error", bad, { once: true }); } });
  const pct = (v) => `${(v * 100).toFixed(3)}%`;
  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  // ───────── The words, in Hinglish (Latin script) and Hindi ─────────
  // A language beyond Hindi keeps the Hinglish: the channels speak like the families do.
  const W = {
    en: {
      wait: "Kripya pratiksha karein", standBy: "Please stand by",
      news: "Samachar", breaking: "Breaking", pakka: "Rishta pakka!",
      between: (a, b) => `${a} parivaar aur ${b} parivaar`, both: "Dono parivaaron mein",
      ticker: (f) => [
        f ? `${f} mein rishta pakka` : "Dono parivaaron mein rishta pakka",
        // No relative named (Gautam, 11 November 2026, of Coming Soon's Fufa ji: not every family has one).
        "Mohalle mein mithai baantne ka kaam shuru",
        "Shopping ki list roz lambi ho rahi hai",
        "Ghar mein dance practice zor-shor se jaari",
        "Guest list teesri baar badli gayi",
      ],
      weather: "Aaj ka mausam",
      sky: ["Aasmaan", "Ekdum saaf, shaadi wala"], wind: ["Hawa", "Shehnai ki"], rain: ["Barish", "Phoolon ki"],
      cup: (y) => `Shaadi Cup ${y}`, girls: "Ladkiwale", boys: "Ladkewale", team: (n) => `Team ${n}`, vs: "vs",
      daysLeft: "din baaki", target: "Target", matchDay: "Match ka din", won: "Match jeet liya!", wonLine: "Shaadi mubarak",
      show: "Geet Bahaar", jodi: (n) => `Aaj ki jodi: ${n}`,
      bumper: "Ab ek chhota sa break",
      adStd: ["Zaroori soochna!", (d) => `${d} khaali rakhein`, "Calendar mein abhi likh lijiye"],
      adCall: ["Call now!", "Aaj hi reply karein", "Seats seemit hain"],
      std: "Save the date", sagaai: "Sagaai", roka: "Roka", wedding: "Shaadi",
      bye: (occ) => (occ === "engagement" ? "Phir milenge, sagaai mein!" : occ === "function" ? "Phir milenge, roke mein!" : "Phir milenge, shaadi mein!"),
      follow: "Invitation to follow",
    },
    hi: {
      wait: "कृपया प्रतीक्षा करें", standBy: "",
      news: "समाचार", breaking: "ताज़ा ख़बर", pakka: "रिश्ता पक्का!",
      between: (a, b) => `${a} परिवार और ${b} परिवार`, both: "दोनों परिवारों में",
      ticker: (f) => [
        f ? `${f} में रिश्ता पक्का` : "दोनों परिवारों में रिश्ता पक्का",
        "मोहल्ले में मिठाई बँटने का काम शुरू",
        "शॉपिंग की लिस्ट रोज़ लंबी हो रही है",
        "घर में डांस प्रैक्टिस ज़ोर-शोर से जारी",
        "मेहमानों की सूची तीसरी बार बदली गई",
      ],
      weather: "आज का मौसम",
      sky: ["आसमान", "एकदम साफ़, शादी वाला"], wind: ["हवा", "शहनाई की"], rain: ["बारिश", "फूलों की"],
      cup: (y) => `शादी कप ${y}`, girls: "लड़कीवाले", boys: "लड़केवाले", team: (n) => `टीम ${n}`, vs: "बनाम",
      daysLeft: "दिन बाक़ी", target: "लक्ष्य", matchDay: "मैच का दिन", won: "मैच जीत लिया!", wonLine: "शादी मुबारक",
      show: "गीत बहार", jodi: (n) => `आज की जोड़ी: ${n}`,
      bumper: "अब एक छोटा सा ब्रेक",
      adStd: ["ज़रूरी सूचना!", (d) => `${d} ख़ाली रखें`, "कैलेंडर में अभी लिख लीजिए"],
      adCall: ["अभी कॉल करें!", "आज ही जवाब दीजिए", "सीटें सीमित हैं"],
      std: "शुभ तिथि", sagaai: "सगाई", roka: "रोका", wedding: "शुभ विवाह",
      bye: (occ) => (occ === "engagement" ? "फिर मिलेंगे, सगाई में!" : occ === "function" ? "फिर मिलेंगे, रोके में!" : "फिर मिलेंगे, शादी में!"),
      follow: "निमंत्रण पत्र शीघ्र",
    },
  };
  // Devanagari only when the second language is Hindi itself; Marathi and the rest keep the Hinglish.
  const isHi = (a) => a.lang === "hi" && (a.tag || "hi") === "hi";
  const words = (a) => (isHi(a) ? W.hi : W.en);
  const langAttr = (a) => a.la || `lang="${a.lang}"`;

  // The family's name from a full name or the parents' line: its last word, when it reads as a name.
  function surname(a, who) {
    const p = a.data[who] || {}, par = a.data.parents?.[who] || {};
    const k = isHi(a) ? "hi" : "en";
    for (const s of [p.full?.[k], par[k], p.full?.en, par.en]) {
      const parts = String(s || "").replace(/[.,]/g, " ").trim().split(/\s+/);
      const last = parts[parts.length - 1] || "";
      if (parts.length > 1 && /^[\p{L}\p{M}]{2,}$/u.test(last) && !/^(ji|jee|family|parivaar|परिवार)$/i.test(last)) return last;
    }
    return "";
  }
  function people(a) {
    const [p1, p2] = a.two(a.data.her || {}, a.data.him || {});
    const name = (p) => (isHi(a) ? p.hi || p.en : p.en) || "";
    return [p1, p2].map((p) => ({ name: name(p), photo: p.photo ? a.media(p.photo) : "", side: p === a.data.her ? "her" : "him" }));
  }
  const families = (a) => { const [w1, w2] = a.two("her", "him"); return [surname(a, w1), surname(a, w2)]; };
  const together = (a) => (a.data.photos || []).filter((p) => p?.src).slice(0, 3).map((p) => a.media(p.src));
  const dateOf = (a, o) => { const d = a.mainDate(); return d ? a.fmt(d, o || { day: "numeric", month: "long", year: "numeric" }) : ""; };
  const town = (a) => a.pick(a.data.city) || "";
  const occLine = (a) => { const w = words(a), occ = a.occasion(); return occ === "engagement" ? w.sagaai : occ === "function" ? w.roka : w.std; };
  // A video (the export films the opening with ?video, as the catalogue's previews and /video/make's show it)
  // is a file families keep for weeks: a day count would be stale the day it's sent, so it gives the date.
  // A couple's video stayed at "67 din baaki" whatever they did (18 November 2026, issue #45).
  // The site's playing previews (?play) count too: /video/make's opening preview has no ?video, so it still counted
  // the days while the file it makes gave the date, and Apeksha saw the count there and took it for her video's
  // (20 November 2026). A guest's own link has neither, and keeps its live count.
  const filmed = () => { const q = new URLSearchParams(location.search); return q.has("video") || q.has("play"); };
  // Whole days from today to the day, in India.
  const daysLeft = (a) => {
    const d = a.mainDate();
    if (!d) return null;
    const day = (t) => Math.floor((new Date(t).getTime() + 19800000) / 86400000);
    return day(d) - day(Date.now());
  };

  // ───────── The channels: each is HTML for the screen, drawn in screen units (cqw, cqh) ─────────
  // Retirement edition: keep Antenna's channels, timing, CRT effects and camera choreography.
  function retirementChannel(type, a) {
    const tx = (en, hi) => a.lang === "hi" ? hi : en;
    const date = dateOf(a), short = dateOf(a, { day: "numeric", month: "long" });
    const n = daysLeft(a);
    if (type === "news") return `<div class="an-ch an-news" lang="${a.lang}"><div class="an-news-logo"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 20h34M20 3v34" stroke="currentColor" stroke-width="1.5"/></svg><span>${tx("Rail News", "रेल समाचार")}</span></div><div class="an-insets"><figure class="an-inset"><span class="an-initial">DJ</span><figcaption>${tx("Shri Divakar Jain", "श्री दिवाकर जैन")}</figcaption></figure><span class="an-plus">✦</span><figure class="an-inset"><span class="an-initial">NWR</span><figcaption>${tx("North Western Railway", "उत्तर पश्चिम रेलवे")}</figcaption></figure></div><div class="an-headline"><b>${tx("A salute to service!", "सेवा को सलाम!")}</b><span>${tx("Farewell honouring the Station Manager", "स्टेशन मैनेजर के सम्मान में विदाई")}</span></div><div class="an-ticker"><em>${tx("Breaking News", "ताज़ा ख़बर")}</em><div class="an-tick-run"><div class="an-tick-in"><span>${tx("Distinguished railway service", "गौरवपूर्ण रेलवे सेवा")}</span><i>•</i><span>${tx("A warm invitation", "सादर निमंत्रण")}</span><i>•</i><span>${tx("Farewell ceremony in Ajmer", "अजमेर में विदाई समारोह")}</span></div></div></div></div>`;
    if (type === "weather") return `<div class="an-ch an-weather" lang="${a.lang}"><i class="an-sun-big"></i><i class="an-cloud c1"></i><i class="an-cloud c2"></i><p class="an-wx-title">${tx("Ceremony forecast", "समारोह का मौसम")}</p><div class="an-wx-card"><p class="an-wx-town">${tx("Ajmer", "अजमेर")}</p><p class="an-wx-date">${tx("Sunday, ", "रविवार, ")}${a.esc(date)}</p><ul><li><span>✦</span><b>${tx("Mood", "माहौल")}</b><span>${tx("Full of respect", "सम्मान का")}</span></li><li><span>✦</span><b>${tx("Breeze", "हवा")}</b><span>${tx("Of good wishes", "शुभकामनाओं की")}</span></li><li><span>✦</span><b>${tx("Evening", "शाम")}</b><span>${tx("Filled with warmth", "स्नेह से भरी")}</span></li></ul></div></div>`;
    if (type === "cricket") return `<div class="an-ch an-cricket" lang="${a.lang}"><div class="an-field"><i></i></div><div class="an-board"><p class="an-cup">${tx("Scorecard of service", "सेवा का स्कोरकार्ड")}</p><p class="an-teams"><span>${tx("Duty", "कर्तव्य")}</span><em>${tx("and", "और")}</em><span>${tx("Dedication", "समर्पण")}</span></p><p class="an-days"><b>${n === null ? '—' : Math.max(0,n)}</b><span>${tx("days to go", "दिन बाक़ी")}</span></p><p class="an-target">${tx("Farewell ceremony · ", "विदाई समारोह · ")}${a.esc(short)}</p></div></div>`;
    if (type === "song") return `<div class="an-ch an-song" lang="${a.lang}"><i class="an-sparkle s1"></i><i class="an-sparkle s2"></i><i class="an-sparkle s3"></i><p class="an-show">${tx("A journey of memories", "यादों का सफ़र")}</p><div class="an-reel"><img src="./assets/photos/client-photo-placeholder.svg" alt=""><img src="./assets/photos/client-photo-placeholder.svg" alt=""><img src="./assets/photos/client-photo-placeholder.svg" alt=""></div><p class="an-jodi">${tx("Shri Divakar Jain’s railway journey", "श्री दिवाकर जैन की रेल यात्रा")}</p></div>`;
    if (type === "ad") return `<div class="an-ch an-ad" lang="${a.lang}"><div class="an-bumper"><span>${tx("A short announcement", "अब एक छोटी सी सूचना")}</span></div><div class="an-ad-main"><i class="an-rays"></i><p class="an-ad-k">${tx("A warm invitation", "सादर निमंत्रण")}</p><div class="an-ad-cal"><i>${tx("January", "जनवरी")}</i><b>03</b></div><p class="an-ad-line">${tx("From 4:00 PM", "सायं 04:00 बजे से")}</p><p class="an-ad-sub">${tx("B.R. Marriage Garden · Ajmer", "बी.आर. मैरिज गार्डन · अजमेर")}</p></div></div>`;
    if (type === "end") return `<div class="an-ch an-end" lang="${a.lang}" data-clarity-mask="true"><i class="an-burst"></i><p class="an-end-k">${tx("Farewell and retirement ceremony", "विदाई एवं सेवानिवृत्ति समारोह")}</p><p class="an-end-names"><span>${tx("Shri Divakar Jain", "श्री दिवाकर जैन")}</span></p><p class="an-end-date">${a.esc(date)}</p><p class="an-end-town">${tx("Ajmer", "अजमेर")}</p><p class="an-end-bye">${tx("You are warmly invited", "आप सादर आमंत्रित हैं")}</p></div>`;
    return "";
  }

  const ch = {
    bars(a) {
      const w = words(a);
      return `<div class="an-ch an-bars"><div class="an-stripes">${["#ececec", "#e8d22c", "#2bc8d4", "#38c13f", "#c43ec4", "#d0302b", "#2c3fc8"].map((c) => `<i style="background:${c}"></i>`).join("")}</div>
        <div class="an-bars-low"><i></i><i></i><i></i><i></i></div>
        <div class="an-wait" ${langAttr(a)}><b>${a.esc(w.wait)}</b>${w.standBy ? `<small>${a.esc(w.standBy)}</small>` : ""}</div></div>`;
    },
    news(a) {
      if (a.data.retirement) return retirementChannel("news", a);
      const w = words(a), [f1, f2] = families(a), [p1, p2] = people(a);
      const fams = f1 && f2 ? w.between(f1, f2) : "";
      const card = (p) => `<figure class="an-inset">${p.photo ? `<img src="${a.esc(p.photo)}" alt="" data-clarity-mask="true">` : `<span class="an-initial">${a.esc([...p.name][0] || "")}</span>`}<figcaption>${a.esc(p.name)}</figcaption></figure>`;
      const tick = w.ticker(fams).map((t) => `<span>${a.esc(t)}</span>`).join("<i>•</i>");
      return `<div class="an-ch an-news" ${langAttr(a)}>
        <div class="an-news-logo"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" stroke-width="2"/><ellipse cx="20" cy="20" rx="8" ry="17" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 20h34M6 11h28M6 29h28" stroke="currentColor" stroke-width="1.4" fill="none"/></svg><span>${a.esc(w.news)}</span></div>
        <div class="an-insets">${card(p1)}<span class="an-plus">+</span>${card(p2)}</div>
        <div class="an-headline"><b>${a.esc(w.pakka)}</b><span>${a.esc(fams || w.both)}</span></div>
        <div class="an-ticker"><em>${a.esc(w.breaking)}</em><div class="an-tick-run"><div class="an-tick-in">${tick}<i>•</i>${tick}</div></div></div>
      </div>`;
    },
    weather(a) {
      if (a.data.retirement) return retirementChannel("weather", a);
      const w = words(a), t = town(a);
      const row = ([k, v], icon) => `<li><span class="an-ico">${icon}</span><b>${a.esc(k)}</b><span>${a.esc(v)}</span></li>`;
      const sun = `<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="4.4" fill="#ffd23f"/><path d="M10 1.5v3M10 15.5v3M1.5 10h3M15.5 10h3M4 4l2 2M14 14l2 2M4 16l2-2M14 6l2-2" stroke="#ffd23f" stroke-width="1.6" stroke-linecap="round"/></svg>`;
      const wind = `<svg viewBox="0 0 20 20"><path d="M2 8h10a3 3 0 1 0-3-3M2 12h13a2.5 2.5 0 1 1-2.5 2.5" fill="none" stroke="#e8f6ff" stroke-width="1.7" stroke-linecap="round"/></svg>`;
      const petal = `<svg viewBox="0 0 20 20"><path d="M10 3c3 3 3 7 0 9-3-2-3-6 0-9Z" fill="#ff8fb1"/><path d="M5 11c3 0 5 2 5 5-3 0-5-2-5-5Z" fill="#ffb347"/><path d="M15 11c-3 0-5 2-5 5 3 0 5-2 5-5Z" fill="#ffb347"/></svg>`;
      return `<div class="an-ch an-weather" ${langAttr(a)}>
        <i class="an-sun-big"></i><i class="an-cloud c1"></i><i class="an-cloud c2"></i>
        <p class="an-wx-title">${a.esc(w.weather)}</p>
        <div class="an-wx-card">
          ${t ? `<p class="an-wx-town">${a.esc(t)}</p>` : ""}
          <p class="an-wx-date">${a.esc(dateOf(a, { weekday: "long", day: "numeric", month: "long", year: "numeric" }))}</p>
          <ul>${row(w.sky, sun)}${row(w.wind, wind)}${row(w.rain, petal)}</ul>
        </div>
      </div>`;
    },
    cricket(a) {
      if (a.data.retirement) return retirementChannel("cricket", a);
      const w = words(a), [f1, f2] = families(a), n = daysLeft(a);
      const d = a.mainDate(), year = d ? a.fmt(d, { year: "numeric" }) : "";
      const t1 = f1 && f2 ? w.team(f1) : w.girls, t2 = f1 && f2 ? w.team(f2) : w.boys;
      const done = n !== null && n < 0;
      // In a video, the match day itself: "24" over "January", then "Match ka din".
      if (filmed() && d && !done) {
        return `<div class="an-ch an-cricket" ${langAttr(a)}>
        <div class="an-field"><i></i></div>
        <div class="an-board">
          <p class="an-cup">${a.esc(w.cup(year))}</p>
          <p class="an-teams"><span>${a.esc(t1)}</span><em>${a.esc(w.vs)}</em><span>${a.esc(t2)}</span></p>
          <p class="an-days an-on"><b>${a.esc(a.fmt(d, { day: "numeric" }))}</b><span>${a.esc(a.fmt(d, { month: "long" }))}</span></p>
          <p class="an-target">${a.esc(w.matchDay)}</p>
        </div>
      </div>`;
      }
      return `<div class="an-ch an-cricket" ${langAttr(a)}>
        <div class="an-field"><i></i></div>
        <div class="an-board">
          <p class="an-cup">${a.esc(w.cup(year))}</p>
          <p class="an-teams"><span>${a.esc(t1)}</span><em>${a.esc(w.vs)}</em><span>${a.esc(t2)}</span></p>
          ${done ? `<p class="an-won">${a.esc(w.won)}</p><p class="an-target">${a.esc(w.wonLine)}</p>`
            : `<p class="an-days"><b data-to="${n ?? ""}">${n ?? "—"}</b><span>${a.esc(w.daysLeft)}</span></p>
               ${d ? `<p class="an-target">${a.esc(w.target)}: ${a.esc(dateOf(a, { day: "numeric", month: "short", year: "numeric" }))}</p>` : ""}`}
        </div>
      </div>`;
    },
    song(a) {
      if (a.data.retirement) return retirementChannel("song", a);
      const w = words(a), [p1, p2] = people(a);
      const shots = [p1.photo, p2.photo, ...together(a)].filter(Boolean).slice(0, 5);
      const names = `${p1.name} & ${p2.name}`;
      return `<div class="an-ch an-song" ${langAttr(a)}>
        <i class="an-sparkle s1"></i><i class="an-sparkle s2"></i><i class="an-sparkle s3"></i>
        <p class="an-show">${a.esc(w.show)}</p>
        <div class="an-reel">${shots.length ? shots.map((s) => `<img src="${a.esc(s)}" alt="" data-clarity-mask="true">`).join("") : `<p class="an-reel-names">${a.esc(p1.name)}<span>♥</span>${a.esc(p2.name)}</p>`}</div>
        <p class="an-jodi">${a.esc(w.jodi(names))}</p>
      </div>`;
    },
    ad(a) {
      if (a.data.retirement) return retirementChannel("ad", a);
      const w = words(a), occ = a.occasion(), d = dateOf(a, { day: "numeric", month: "long" });
      const call = occ === "engagement" || occ === "function";
      const [k, line, sub] = call ? w.adCall : w.adStd;
      const day = a.mainDate() ? a.fmt(a.mainDate(), { day: "numeric" }) : "";
      const month = a.mainDate() ? a.fmt(a.mainDate(), { month: "short" }) : "";
      const icon = call
        ? `<svg class="an-ad-ico" viewBox="0 0 40 40" aria-hidden="true"><path d="M8 6h8l3 8-5 3c2 4 5 7 9 9l3-5 8 3v8c0 2-2 4-4 4C16 36 4 24 4 10c0-2 2-4 4-4Z" fill="#c8302b"/></svg>`
        : `<div class="an-ad-cal"><i>${a.esc(month)}</i><b>${a.esc(day)}</b></div>`;
      return `<div class="an-ch an-ad" ${langAttr(a)}>
        <div class="an-bumper"><span>${a.esc(w.bumper)}</span></div>
        <div class="an-ad-main"><i class="an-rays"></i>
          <p class="an-ad-k">${a.esc(k)}</p>${icon}
          <p class="an-ad-line">${a.esc(typeof line === "function" ? line(d) : line)}</p>
          <p class="an-ad-sub">${a.esc(sub)}</p>
        </div>
      </div>`;
    },
    end(a) {
      if (a.data.retirement) return retirementChannel("end", a);
      const w = words(a), [p1, p2] = people(a), t = town(a), d = dateOf(a), occ = a.occasion();
      return `<div class="an-ch an-end" ${langAttr(a)} data-clarity-mask="true">
        <i class="an-burst"></i>
        <p class="an-end-k">${a.esc(occLine(a))}</p>
        <p class="an-end-names"><span>${a.esc(p1.name)}</span><em>&amp;</em><span>${a.esc(p2.name)}</span></p>
        ${d ? `<p class="an-end-date">${a.esc(d)}</p>` : ""}
        ${t ? `<p class="an-end-town">${a.esc(t)}</p>` : ""}
        <p class="an-end-bye">${a.esc(occ === "save-the-date" ? w.follow : w.bye(occ))}</p>
      </div>`;
    },
  };

  // ───────── The set: the screen in the painting, and what lies over the glass ─────────
  function screenHTML(o, inner) {
    const s = o.screen || { left: 0.278, top: 0.414, right: 0.654, bottom: 0.602 };
    return `<div class="an-screen" style="left:${pct(s.left)};top:${pct(s.top)};width:${pct(s.right - s.left)};height:${pct(s.bottom - s.top)}">
      <div class="an-tv">${inner}</div><canvas class="an-static" width="96" height="72" aria-hidden="true"></canvas>
      <i class="an-roll"></i><i class="an-scan"></i><i class="an-glass"></i><b class="an-osd" aria-hidden="true"></b>
    </div>`;
  }

  // The engine's fitGate, so the first screen lays the painting out as the gate did.
  function fitBox(W, H, aspect, focus) {
    const [aw, ah] = String(aspect || "1024 / 1536").split("/").map(Number);
    const [fx0, fy0, fx1, fy1] = focus || [0.25, 0.25, 0.75, 0.75];
    const cover = Math.max(W / aw, H / ah), whole = Math.min(W / aw, H / ah);
    const s = Math.max(whole, Math.min(H / (ah * cover) >= 0.88 ? cover : whole, W / ((fx1 - fx0) * aw)));
    const w = Math.round(aw * s), h = Math.round(ah * s);
    const place = (len, view, f0, f1) => {
      if (len <= view + 1) return Math.round((view - len) / 2);
      const at = Math.max(-f0 * len, Math.min((view - len) / 2, view - f1 * len));
      return Math.round(Math.min(0, Math.max(view - len, at)));
    };
    return { x: place(w, W, fx0, fx1), y: place(h, H, fy0, fy1), w, h, framed: w < W - 1 || h < H - 1 };
  }
  const focusOf = (o) => (o.focus || [0.18, 0.1, 0.82, 0.9]).map(clamp01);

  // ───────── The first screen: the room, the set showing the end card ─────────
  function hero(a) {
    const o = a.theme.opening || {};
    return `<div class="an-hero"><div class="an-fill" aria-hidden="true"></div>
      <div class="an-box"><img class="an-art" src="${a.esc(a.art("closed"))}" alt="" decoding="async">${screenHTML(o, ch.end(a))}</div></div>`;
  }
  // A long name shrinks to its line rather than ending in "…" (the matrix's Venkatalakshmi and
  // Siddharthvardhan, 11 November 2026). The end card's names are measured against the card itself.
  function shrinkNames(root) {
    root?.querySelectorAll(".an-inset figcaption, .an-jodi, .an-end-names span").forEach((e) => {
      e.style.fontSize = "";
      let room = e.clientWidth;
      const card = e.tagName === "SPAN" ? e.closest(".an-end") : null;
      if (card) { const cs = getComputedStyle(card); room = card.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); }
      const size = parseFloat(getComputedStyle(e).fontSize);
      for (let i = 0; i < 4 && room > 0 && e.scrollWidth > room + 1; i++) e.style.fontSize = `${Math.max(size * 0.45, (parseFloat(e.style.fontSize) || size) * (room / e.scrollWidth) * 0.97)}px`;
    });
  }
  function mountHero(host, a) {
    const o = a.theme.opening || {};
    const root = host.querySelector(".an-hero"), box = root?.querySelector(".an-box");
    if (!root || !box) return;
    const fit = () => {
      const W = root.clientWidth, H = root.clientHeight;
      if (!W || !H) return;
      const f = fitBox(W, H, o.aspect, focusOf(o));
      Object.assign(box.style, { left: `${f.x}px`, top: `${f.y}px`, width: `${f.w}px`, height: `${f.h}px` });
      root.classList.toggle("framed", f.framed);
      shrinkNames(box);
    };
    if (window.ResizeObserver) new ResizeObserver(fit).observe(root);
    requestAnimationFrame(fit);
    document.fonts?.ready.then(() => shrinkNames(box));
  }
  (window.SaathLayouts = window.SaathLayouts || {}).antenna = { hero, mountHero };

  // ───────── Static: four frames of noise, made once and cycled ─────────
  const NOISE = [];
  function noiseFrames(c) {
    if (NOISE.length) return NOISE;
    const g = c.getContext("2d");
    let seed = 11;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let f = 0; f < 4; f++) {
      const img = g.createImageData(c.width, c.height);
      for (let i = 0; i < img.data.length; i += 4) { const v = 30 + rnd() * 215; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
      NOISE.push(img);
    }
    return NOISE;
  }

  // ───────── The opening ─────────
  function antenna({ stage, theme, base, reduced, label, onOpen, api }) {
    const o = theme.opening || {};
    // For the video export: how long to film, and, once the cut starts, where on the page's clock, the
    // track it was cut to, and when each sound of the knob fell (window.__reel.sfx).
    window.__reel = { seconds: o.seconds || 38, track: o.track || "", lead: o.lead || 0, sfx: [] };
    const box = el("div", "op-frame op-antenna", stage);
    box.style.aspectRatio = o.aspect || "1024 / 1536";
    const art = el("img", "", box);
    if (location.protocol !== "file:") art.crossOrigin = "anonymous"; art.src = base + theme.art.closed; art.alt = "";
    const tpl = document.createElement("template");
    tpl.innerHTML = screenHTML(o, "");
    const screen = tpl.content.firstElementChild;
    box.appendChild(screen);
    const tv = screen.querySelector(".an-tv"), canvas = screen.querySelector(".an-static"), osd = screen.querySelector(".an-osd");
    const btn = el("button", "op-tap", box);
    btn.type = "button";
    btn.setAttribute("aria-label", label);
    Object.assign(btn.style, { left: "0", top: "0", width: "100%", height: "100%" });
    box.style.cursor = "pointer";
    box.addEventListener("click", () => onOpen(), { once: true });
    // Their photos start loading now, while the gate is up, so the channels never wait for them.
    const now = api?.();
    if (now) for (const src of [...people(now).map((p) => p.photo), ...together(now)].filter(Boolean)) { const i = new Image(); i.decoding = "async"; i.src = src; }
    const sfxSrc = (k) => (o.sfx?.[k] ? base + o.sfx[k] : "");
    const sounds = { on: sfxSrc("on") ? new Audio(sfxSrc("on")) : null, change: sfxSrc("change") ? new Audio(sfxSrc("change")) : null };
    for (const s of Object.values(sounds)) if (s) s.preload = "auto";

    return {
      box,
      focus: focusOf(o),
      closed: ready(art),
      async play() {
        btn.remove();
        const a = api?.();
        if (!a || reduced) { if (a) { tv.innerHTML = ch.end(a); shrinkNames(tv); } await wait(500); return; }
        const music = document.getElementById("music");
        const loud = () => music && !music.paused;
        // The knob's sounds, over the score, only while the guest has sound on. Each is played once
        // inside the tap, silently, so a phone lets it play again later from a timer.
        const sfx = (k) => {
          const s = sounds[k];
          // `ms`: the moment on the page's clock (the switch-on comes before the film's grid starts);
          // the exporter lays it in at that moment of the opening clip.
          if (window.__reel && sfxSrc(k)) window.__reel.sfx.push({ src: new URL(sfxSrc(k), location.href).href, ms: performance.now() });
          if (!s || !loud()) return;
          try { s.currentTime = 0; s.volume = 0.8; s.play().catch(() => {}); } catch { /* a sound that can't play is left out */ }
        };
        if (sounds.change) { sounds.change.volume = 0; sounds.change.play().then(() => sounds.change.pause()).catch(() => {}); }
        sfx("on");
        await film(a, { box, screen, tv, canvas, osd, sfx, music, o });
      },
    };
  }
  if (window.SaathOpenings) window.SaathOpenings.antenna = antenna;

  // The camera: the set grows until its screen fills the phone's width (or most of its height), centred
  // a little above the middle, and goes back to the room at the end.
  function zoomTo(box, screen, inward) {
    const r = box.getBoundingClientRect(), s = screen.getBoundingClientRect();
    const vw = innerWidth, vh = innerHeight;
    const k = Math.min((vw * 0.94) / s.width, (vh * 0.62) / s.height);
    const cx = s.left + s.width / 2 - r.left, cy = s.top + s.height / 2 - r.top;
    const tx = vw / 2 - (r.left + cx), ty = vh * 0.46 - (r.top + cy);
    box.style.transformOrigin = `${cx}px ${cy}px`;
    const zoomed = `translate(${tx}px, ${ty}px) scale(${k})`;
    return box.animate(inward ? [{ transform: "none" }, { transform: zoomed }] : [{ transform: zoomed }, { transform: "none" }], { duration: inward ? 900 : 1100, easing: "cubic-bezier(.45,0,.2,1)", fill: "forwards" }).finished;
  }

  async function film(a, { box, screen, tv, canvas, osd, sfx, music, o }) {
    const B = 60000 / (o.bpm || 100);
    const lead = o.lead || 0;
    const ownTrack = Boolean(o.track && (a.data.music || "") === o.track && music && !music.paused);
    // The grid: beat k lands at t0 + k·B. On the guest's page, with the design's own score playing, the
    // track is taken back to its start as the set switches on and the grid set from where the track
    // really is, its first beat `lead` seconds in. Anywhere else (their own song, the preview, the
    // export, which lays the score in after) beat 0 simply falls `lead` seconds from now.
    let t0 = performance.now() + lead * 1000;
    if (ownTrack) {
      try {
        music.currentTime = 0;
        const until = performance.now() + 400;
        while (music.currentTime < 0.03 && performance.now() < until) await wait(16);
        t0 = performance.now() + (lead - music.currentTime) * 1000;
      } catch { /* a stream that can't seek keeps its place */ }
    }
    if (window.__reel) Object.assign(window.__reel, { start: t0, music: a.data.music || "" });

    // A tap on the set changes the channel at once, the score with it.
    let skip = null;
    const sleepUntil = (beat) => new Promise((r) => {
      const ms = t0 + beat * B - performance.now();
      const id = setTimeout(() => { skip = null; r(false); }, Math.max(0, ms));
      skip = () => { clearTimeout(id); skip = null; r(true); };
    });
    const jumpTo = (beat) => {
      t0 = performance.now() - beat * B;
      if (ownTrack) { try { music.currentTime = lead + (beat * B) / 1000; } catch { /* keeps its place */ } }
    };
    box.addEventListener("click", () => skip?.());
    box.style.cursor = "pointer";

    // Static between channels, from four frames cycled.
    const g = canvas.getContext("2d"), frames = noiseFrames(canvas);
    let noisy = 0;
    const tick = () => { if (!noisy) return; g.putImageData(frames[(noisy++) % frames.length], 0, 0); setTimeout(tick, 50); };
    const burst = async (ms) => { canvas.classList.add("on"); noisy = 1; tick(); await wait(ms); noisy = 0; canvas.classList.remove("on"); };
    const show = (html, n) => {
      tv.innerHTML = html;
      shrinkNames(tv);
      osd.textContent = n ? String(n).padStart(2, "0") : "";
      if (n) osd.animate([{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1600, fill: "forwards" });
      return tv.firstElementChild;
    };

    // Switch on, and the camera moves in.
    const zoomIn = zoomTo(box, screen, true);
    tv.innerHTML = `<div class="an-ch an-off"><i class="an-line"></i></div>`;
    const line = tv.querySelector(".an-line");
    line.animate([{ transform: "scale(0.02, 0.01)", opacity: 1 }, { transform: "scale(1, 0.012)", opacity: 1, offset: 0.4 }, { transform: "scale(1, 1)", opacity: 0.9 }], { duration: 520, easing: "ease-out", fill: "forwards" });
    await wait(520);
    burst(Math.max(300, t0 + 2 * B - performance.now()));
    await zoomIn;

    // The channels, each from its beat: [beat it starts, channel, what moves in it].
    const plan = [
      [2, "bars", null],
      [5, "news", newsMoves],
      [15, "weather", weatherMoves],
      [23, "cricket", cricketMoves],
      [31, "song", songMoves],
      [41, "ad", adMoves],
      [47, "end", endMoves],
      [56, null, null],
    ];
    let i = 0;
    await sleepUntil(plan[0][0]);
    while (i < plan.length - 1) {
      const [at, id, moves] = plan[i], next = plan[i + 1][0];
      if (i > 0) { sfx("change"); burst(Math.min(260, B * 0.45)); }
      const node = show(ch[id](a), i + 1);
      moves?.(node, (next - at) * B, B);
      const skipped = await sleepUntil(next);
      if (skipped && plan[i + 1][1]) jumpTo(next);
      i++;
    }
    // Back to the room, the set showing the end card, as the page will.
    skip = null;
    await zoomTo(box, screen, false);
  }

  // ───────── What moves inside each channel ─────────
  function newsMoves(n, ms, B) {
    n.querySelectorAll(".an-inset").forEach((f, i) => f.animate([{ transform: "translateY(18%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 420, delay: 150 + i * 160, easing: "cubic-bezier(.2,.8,.2,1)", fill: "both" }));
    n.querySelector(".an-headline b")?.animate([{ transform: "scale(1.5)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 320, delay: 2 * B, easing: "cubic-bezier(.2,.8,.2,1)", fill: "both" });
    n.querySelector(".an-headline span")?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 3 * B, fill: "both" });
    n.querySelector(".an-tick-in")?.animate([{ transform: "translateX(0)" }, { transform: "translateX(-50%)" }], { duration: Math.max(ms, 6000), easing: "linear", fill: "both" });
  }
  function weatherMoves(n, ms) {
    n.querySelector(".an-sun-big")?.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(40deg)" }], { duration: ms, easing: "linear", fill: "both" });
    n.querySelectorAll(".an-cloud").forEach((c, i) => c.animate([{ transform: "translateX(0)" }, { transform: `translateX(${i ? -14 : 12}cqw)` }], { duration: ms, easing: "linear", fill: "both" }));
    n.querySelectorAll(".an-wx-card li").forEach((l, i) => l.animate([{ transform: "translateX(-12%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 360, delay: 500 + i * 380, easing: "ease-out", fill: "both" }));
  }
  function cricketMoves(n, ms, B) {
    const b = n.querySelector(".an-days b");
    const to = Number(b?.dataset.to);
    if (b && Number.isFinite(to)) {
      // The days count down to the real number, like a scoreboard's tumbling digits.
      const from = to + 37, steps = 18, dt = (2 * B) / steps;
      for (let k = 0; k <= steps; k++) setTimeout(() => { b.textContent = String(Math.round(from - ((from - to) * k) / steps)); }, B + k * dt);
    }
    n.querySelector(".an-board")?.animate([{ transform: "scale(0.9)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 400, easing: "cubic-bezier(.2,.8,.2,1)", fill: "both" });
  }
  function songMoves(n, ms, B) {
    const imgs = [...n.querySelectorAll(".an-reel img")];
    n.querySelector(".an-show")?.animate([{ opacity: 0, transform: "scale(1.3)" }, { opacity: 1, transform: "none", offset: 0.25 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 2 * B, fill: "both" });
    const start = 2 * B, each = imgs.length ? (ms - start) / imgs.length : 0;
    imgs.forEach((img, i) => img.animate([{ opacity: 0, transform: "scale(1.12)" }, { opacity: 1, transform: "scale(1.06)", offset: 0.12 }, { opacity: 1, transform: "scale(1)", offset: 0.88 }, { opacity: i === imgs.length - 1 ? 1 : 0, transform: "scale(1)" }], { duration: each, delay: start + i * each, fill: "both" }));
    n.querySelector(".an-reel-names")?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: start, fill: "both" });
    n.querySelector(".an-jodi")?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: start, fill: "both" });
  }
  function adMoves(n, ms, B) {
    const bump = n.querySelector(".an-bumper"), main = n.querySelector(".an-ad-main");
    bump?.animate([{ opacity: 1 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], { duration: 1.6 * B, fill: "both" });
    main?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 1.6 * B, fill: "both" });
    main?.querySelector(".an-ad-k")?.animate([{ transform: "scale(0.6) rotate(-6deg)" }, { transform: "scale(1.08) rotate(-3deg)", offset: 0.6 }, { transform: "rotate(-3deg)" }], { duration: 380, delay: 1.6 * B, easing: "ease-out", fill: "both" });
    main?.querySelector(".an-rays")?.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(25deg)" }], { duration: ms, easing: "linear", fill: "both" });
  }
  function endMoves(n, ms, B) {
    n.querySelector(".an-burst")?.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(30deg)" }], { duration: ms, easing: "linear", fill: "both" });
    [...n.children].filter((c) => c.tagName === "P").forEach((c, i) => c.animate([{ opacity: 0, transform: "translateY(10%)" }, { opacity: 1, transform: "none" }], { duration: 420, delay: i * 0.5 * B, easing: "ease-out", fill: "both" }));
  }
})();
