// מציג את המשפחות והצוות מתוך data/wonder-data.json (נכתב על ידי sync/arbox_sync.py).
(function () {
  const BR = { ks: "קריית השרון", iy: "עיר ימים" };
  const TAGS = { hi: "דופק גבוה", str: "כוח", nojump: "בלי קפיצות", core: "פילאטיס וליבה", mom: "אחרי לידה", teen: "נערות" };
  const DAYS = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"], DL = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳"];
  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ddmm = (iso) => iso.slice(8, 10) + "." + iso.slice(5, 7);
  const $ = (id) => document.getElementById(id);

  fetch("data/wonder-data.json").then((r) => r.json()).then(render).catch(() => {
    $("tiles").innerHTML = '<p class="lede">לא הצלחנו לטעון את האימונים כרגע. נסי לרענן את העמוד.</p>';
  });

  function render(D) {
    const byName = Object.fromEntries(D.classes.map((c) => [c.name, c]));

    // רצועה רצה עם שמות האימונים (התנועה היחידה בעמוד)
    const names = D.classes.map((c) => c.name);
    const words = D.groups.map((g) => g.title).concat(names);
    const run = [...words, ...words].map((n) => `<span>${esc(n)}</span><span class="dot">•</span>`).join("");
    $("tape").innerHTML = run + run;

    // משפחות: אריחים אחידים, טקסט בלבד, + פאנל פירוט למשפחה הנבחרת
    const groups = D.groups.filter((g) => D.classes.some((c) => c.group === g.id));
    $("tiles").innerHTML = groups.map((g) => {
      const list = D.classes.filter((c) => c.group === g.id);
      return `<button class="tile" role="tab" id="tab-${g.id}" aria-controls="panel" aria-selected="false" data-g="${g.id}"><span class="tn">${esc(g.title)}</span><span class="tc">${list.length === 1 ? "אימון אחד" : list.length + " אימונים"}</span></button>`;
    }).join("");
    const showGroup = (id) => {
      const g = groups.find((x) => x.id === id) || groups[0];
      document.querySelectorAll(".tile").forEach((t) => t.setAttribute("aria-selected", t.dataset.g === g.id));
      $("panel").setAttribute("aria-labelledby", "tab-" + g.id);
      const rows = D.classes.filter((c) => c.group === g.id).map((c) => {
        const where = c.branches.length > 1 ? "בשני הסניפים" : "רק ב" + (BR[c.branches[0]] || "סטודיו");
        const labels = [...new Set([...c.tags.map((t) => TAGS[t] || t), ...c.variants])];
        const chips = [`<span class="chip k">${where}</span>`].concat(labels.map((l) => `<span class="chip">${esc(l)}</span>`)).join("");
        return `<li><details><summary><span class="cn">${esc(c.name)}</span><span class="cs">${esc(c.sub || "")}</span><span class="plus" aria-hidden="true">+</span></summary>
          <div class="cd">${c.desc ? `<p>${esc(c.desc)}</p>` : ""}<div class="chips">${chips}</div><a class="go" href="#trial" data-cls="${esc(c.name)}">לאימון ניסיון ב-${esc(c.name)} ←</a></div></details></li>`;
      }).join("");
      $("panel").innerHTML = `<div><h3 class="poster">${esc(g.title)}</h3><p class="line">${esc(g.line)}</p></div><ul>${rows}</ul>`;
    };
    $("tiles").addEventListener("click", (e) => { const t = e.target.closest(".tile"); if (t) showGroup(t.dataset.g); });
    showGroup(groups[0].id);

    // צוות: עד 3 תגיות למאמנת. הטקסט האישי מוצג רק כשיש לכולן, כדי שהכרטיסים יהיו אחידים
    const allBios = D.coaches.every((c) => c.bio);
    $("team-grid").innerHTML = D.coaches.map((c) => {
      const shown = c.classes.slice(0, 3), more = c.classes.length - shown.length;
      return `<article class="coach">
        ${c.photo ? `<img src="${esc(c.photo)}" alt="${esc(c.name)}" loading="lazy" width="600" height="750">` : `<div class="ph" aria-hidden="true"></div>`}
        <h3>${esc(c.name)}</h3><div class="role">${esc(c.role || "מאמנת")}</div>
        ${allBios ? `<p>${esc(c.bio)}</p>` : ""}
        <div class="chips">${shown.map((x) => `<span class="chip">${esc(x)}</span>`).join("")}${more > 0 ? `<span class="chip">ועוד ${more}</span>` : ""}</div>
      </article>`;
    }).join("");
  }

  // תפריט בטלפון
  const mb = document.querySelector(".menu-btn"), menu = $("menu");
  if (mb) {
    mb.addEventListener("click", () => { const o = menu.classList.toggle("open"); mb.setAttribute("aria-expanded", o); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("open")) { menu.classList.remove("open"); mb.setAttribute("aria-expanded", "false"); mb.focus(); } });
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) { menu.classList.remove("open"); mb.setAttribute("aria-expanded", "false"); } });
  }

})();
