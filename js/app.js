(() => {
  "use strict";

  let DATA = window.PORTFOLIO_DATA || null;

  const state = {
    lessonCategory: "all",
    lessonQuery: "",
    lessonSort: "newest",
    eventCategory: "all",
    lectureYear: "all",
    lectureQuery: ""
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function escapeHtml(str = "") {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  const FOREIGN_COUNTRY_RE =
    /(美國|菲律賓|越南|馬來西亞|新加坡|澳洲|加拿大|日本|韓國|英國|法國|德國|義大利|挪威|俄國|俄羅斯|紐西蘭|泰國|印尼)/g;

  function formatText(str = "") {
    return escapeHtml(str).replace(
      FOREIGN_COUNTRY_RE,
      '<strong class="country-em">$1</strong>'
    );
  }

  function formatSize(kb) {
    if (!kb) return "PDF";
    if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`;
    return `${kb} KB`;
  }

  function badgeClassForCategory(cat) {
    if (cat === "表演藝術與 SEL") return "badge-editorial badge-sage";
    if (cat === "iPad 與 ICT 工具箱") return "badge-editorial badge-ochre";
    return "badge-editorial";
  }

  async function loadData() {
    if (window.location.protocol !== "file:") {
      try {
        const res = await fetch("data/portfolio.json?v=20261228e", { cache: "no-cache" });
        if (res.ok) {
          DATA = await res.json();
          return DATA;
        }
      } catch (err) {
        // Fallback to window.PORTFOLIO_DATA
      }
    }
    return DATA;
  }

  function renderProfile(data) {
    const { meta, profile, lessons, lectures, events } = data;
    $("#metaIssue").textContent = meta.issueLabel;
    $("#metaLocation").textContent = meta.location;
    $("#heroLead").textContent = profile.subheadline;
    if (Array.isArray(profile.heroRoles) && $("#heroRoleList")) {
      $("#heroRoleList").innerHTML = profile.heroRoles
        .map((r) => `<li>${escapeHtml(r)}</li>`)
        .join("");
    }
    $("#editorialQuote").textContent = profile.quote;

    if (profile.chibiAvatars) {
      const avatarMap = [
        ["#chibiMelody", profile.chibiAvatars.melody],
        ["#chibiForm", profile.chibiAvatars.form],
        ["#chibiRhythm", profile.chibiAvatars.rhythm],
        ["#chibiHarmony", profile.chibiAvatars.harmony],
        ["#chibiTimbre", profile.chibiAvatars.timbre]
      ];
      avatarMap.forEach(([sel, cfg]) => {
        const img = $(sel);
        if (img && cfg && cfg.src) {
          img.src = cfg.src;
          if (cfg.alt) img.alt = cfg.alt;
        }
      });
    }

    if (profile.email && $("#profileEmailLink")) {
      $("#profileEmailLink").href = `mailto:${profile.email}`;
      $("#profileEmailText").textContent = profile.email;
    }

    $("#statLessons").textContent = lessons.length;
    $("#statLectures").textContent = lectures.length;
    $("#statEvents").textContent = events.length;
    if ($("#tabBadgeEvents")) $("#tabBadgeEvents").textContent = `${events.length} 場`;
    if ($("#tabBadgeLectures")) $("#tabBadgeLectures").textContent = `${lectures.length} 場`;

    $("#bioParagraphs").innerHTML = profile.bioParagraphs
      .map((p) => `<p>${formatText(p)}</p>`)
      .join("");

    if ($("#journeyGrid") && Array.isArray(profile.journey)) {
      $("#journeyGrid").innerHTML = profile.journey
        .map(
          (j) => `
          <article class="journey-card">
            <div class="journey-top">
              <span class="journey-phase">${escapeHtml(j.phase)}</span>
              <span class="journey-period">${escapeHtml(j.period)}</span>
            </div>
            <h4 class="journey-title">${escapeHtml(j.title)}</h4>
            <p class="journey-highlight">${escapeHtml(j.highlight)}</p>
            <p class="journey-text">${escapeHtml(j.text)}</p>
          </article>`
        )
        .join("");
    }

    if ($("#credentialsGrid") && Array.isArray(profile.credentialGroups)) {
      $("#credentialsGrid").innerHTML = profile.credentialGroups
        .map((g) => {
          const bodyHtml = Array.isArray(g.subgroups)
            ? g.subgroups
                .map(
                  (sg) => `
                  <div class="cred-subgroup">
                    <h5 class="cred-subgroup-label">${escapeHtml(sg.label)}</h5>
                    <ul class="credentials-list">
                      ${sg.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
                    </ul>
                  </div>`
                )
                .join("")
            : `<ul class="credentials-list">
                ${(g.items || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
              </ul>`;
          return `
          <article class="cred-card accent-${escapeHtml(g.accent || "terracotta")}">
            <div class="cred-card-head">
              <h4 class="cred-card-title">${escapeHtml(g.category)}</h4>
              <span class="cred-card-en">${escapeHtml(g.en)}</span>
            </div>
            ${bodyHtml}
          </article>`;
        })
        .join("");
    }

    $("#linkK12eaProfile").href = profile.links.k12eaSpecialPage;
    $("#linkAwardNews").href = profile.award.url;

    $("#philosophyStack").innerHTML = profile.philosophy
      .map(
        (item) => `
        <article class="philosophy-card">
          <div class="phil-top">
            <span class="phil-num">${escapeHtml(item.num)}</span>
            <span class="phil-en">${escapeHtml(item.en)}</span>
          </div>
          <h4 class="phil-title">${escapeHtml(item.title)}</h4>
          <p class="phil-text">${escapeHtml(item.text)}</p>
        </article>`
      )
      .join("");
  }

  function updateLessonCounts(lessons) {
    const cats = ["ai-digital", "music-culture", "performing-sel", "ipad-toolkit"];
    const allEl = $('[data-count="all"]');
    if (allEl) allEl.textContent = lessons.length;
    cats.forEach((c) => {
      const el = $(`[data-count="${c}"]`);
      if (el) {
        el.textContent = lessons.filter((l) => l.categories.includes(c)).length;
      }
    });
  }

  function getFilteredLessons() {
    const q = state.lessonQuery.trim().toLowerCase();
    let list = DATA.lessons.filter((l) => {
      const catOk =
        state.lessonCategory === "all" || l.categories.includes(state.lessonCategory);
      if (!catOk) return false;
      if (!q) return true;
      const hay = [
        l.title,
        l.summary,
        l.primaryCategory,
        l.type,
        l.date,
        ...(l.keywords || []),
        ...(l.approaches || []),
        ...(l.issues || [])
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });

    if (state.lessonSort === "oldest") {
      list = [...list].sort((a, b) => a.date.localeCompare(b.date));
    } else if (state.lessonSort === "popular") {
      list = [...list].sort((a, b) => (b.views || 0) - (a.views || 0));
    } else {
      list = [...list].sort((a, b) => b.date.localeCompare(a.date));
    }
    return list;
  }

  function renderLessons() {
    const list = getFilteredLessons();
    const isDefaultAll =
      state.lessonCategory === "all" &&
      !state.lessonQuery.trim() &&
      state.lessonSort === "newest";

    const statusEl = $("#lessonResultStatus");
    statusEl.textContent =
      state.lessonCategory === "all" && !state.lessonQuery.trim()
        ? `共收錄 ${list.length} 份完整教案與教學活動 PDF（點選卡片即可線上預覽全文或直接下載）`
        : `篩選結果：共找到 ${list.length} 份符合條件的教案`;

    const featuredSlot = $("#featuredLessonSlot");
    const gridEl = $("#lessonsGrid");

    if (!list.length) {
      featuredSlot.innerHTML = "";
      gridEl.innerHTML = `<div class="empty-state">找不到符合「${escapeHtml(
        state.lessonQuery
      )}」的教案，試試看其他關鍵字（例如：AI、音樂、SEL、Keynote、SDGs）。</div>`;
      return;
    }

    let gridItems = list;
    if (isDefaultAll) {
      const top = list[0];
      gridItems = list.slice(1);
      featuredSlot.innerHTML = `
        <article class="featured-lesson">
          <div>
            <div class="featured-badge-row">
              <span class="card-index">FEATURED · NO. ${escapeHtml(top.number)}</span>
              <span class="${badgeClassForCategory(top.primaryCategory)}">${escapeHtml(top.primaryCategory)}</span>
              <span class="card-date">${escapeHtml(top.date)}</span>
            </div>
            <h3 class="featured-title">${formatText(top.title)}</h3>
            <p class="featured-summary">${formatText(top.summary)}</p>
            <div class="keyword-tags">
              ${top.keywords.map((k) => `<span class="tag-chip">#${escapeHtml(k)}</span>`).join("")}
            </div>
          </div>
          <div class="featured-side">
            <div class="meta-kv-list">
              <div><strong>適用年段：</strong>${escapeHtml(top.grades.join("、"))}｜${escapeHtml(top.subject)}</div>
              <div><strong>資源類型：</strong>${escapeHtml(top.type)}（${escapeHtml(top.courseFunction)}）</div>
              <div><strong>檔案格式：</strong>完整教案 PDF（${formatSize(top.fileSizeKB)}）</div>
              <div><strong>授權方式：</strong>${escapeHtml(top.license)}</div>
            </div>
            <div class="card-actions">
              <button type="button" class="card-btn-preview" data-open-lesson="${escapeHtml(top.id)}">線上閱讀與預覽</button>
              <a class="card-btn-dl" href="${escapeHtml(top.pdfPath)}" download="${escapeHtml(top.downloadName)}">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>
                <span>下載 PDF</span>
              </a>
            </div>
          </div>
        </article>`;
    } else {
      featuredSlot.innerHTML = "";
    }

    gridEl.innerHTML = gridItems
      .map(
        (l) => `
        <article class="lesson-card">
          <div class="card-header-row">
            <span class="card-index">NO. ${escapeHtml(l.number)}</span>
            <span class="card-date">${escapeHtml(l.date)}</span>
          </div>
          <div class="card-cat-row">
            <span class="${badgeClassForCategory(l.primaryCategory)}">${escapeHtml(l.primaryCategory)}</span>
            <span class="card-grade">${escapeHtml(l.grades.join("・"))} · ${escapeHtml(l.type)}</span>
          </div>
          <h3 class="card-title">${formatText(l.title)}</h3>
          <p class="card-summary">${formatText(l.summary)}</p>
          <div class="keyword-tags">
            ${l.keywords
              .slice(0, 4)
              .map((k) => `<span class="tag-chip">#${escapeHtml(k)}</span>`)
              .join("")}
          </div>
          <div class="card-actions">
            <button type="button" class="card-btn-preview" data-open-lesson="${escapeHtml(l.id)}">詳情與預覽</button>
            <a class="card-btn-dl" href="${escapeHtml(l.pdfPath)}" download="${escapeHtml(l.downloadName)}" title="下載 ${escapeHtml(l.downloadName)}">
              <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>
              <span>${formatSize(l.fileSizeKB)}</span>
            </a>
          </div>
        </article>`
      )
      .join("");
  }

  function renderSignatureCourses(courses) {
    const el = $("#signatureGrid");
    if (!el || !Array.isArray(courses)) return;
    el.innerHTML = courses
      .map(
        (c) => `
        <article class="signature-card">
          <div class="signature-meta-row">
            <span class="signature-label">${escapeHtml(c.label)}</span>
            <span class="signature-date">${escapeHtml(c.date)}</span>
          </div>
          <h4 class="signature-title">${formatText(c.title)}</h4>
          <p class="signature-quote">${formatText(c.tagline)}</p>
          <p class="signature-summary">${formatText(c.summary)}</p>
          <div class="keyword-tags" style="margin-bottom:0.2rem;">
            ${c.tags.map((t) => `<span class="tag-chip">#${escapeHtml(t)}</span>`).join("")}
          </div>
          ${
            c.videoId || (Array.isArray(c.links) && c.links.length > 0)
              ? `<div class="signature-actions">
            ${
              c.videoId
                ? `<button type="button" class="btn btn-primary btn-sm" data-play-video="${escapeHtml(
                    c.videoId
                  )}" data-video-title="${escapeHtml(c.videoTitle)}" data-video-url="${escapeHtml(
                    c.videoUrl
                  )}">觀看公開授課影片</button>`
                : ""
            }
            ${(c.links || [])
              .map(
                (lk) =>
                  `<a class="btn ${lk.primary ? "btn-primary" : "btn-outline"} btn-sm" href="${escapeHtml(
                    lk.url
                  )}" target="_blank" rel="noopener noreferrer">${escapeHtml(lk.label)} ↗</a>`
              )
              .join("")}
          </div>`
              : ""
          }
        </article>`
      )
      .join("");
  }

  function renderInteractiveSites(sites) {
    const el = $("#interactiveSitesGrid");
    if (!el || !Array.isArray(sites)) return;
    el.innerHTML = sites
      .map(
        (s) => `
        <article class="interactive-card">
          <span class="badge-editorial badge-sage" style="align-self:flex-start;">${escapeHtml(s.badge)}</span>
          <h4 class="interactive-title">${formatText(s.title)}</h4>
          <p class="interactive-sub">${formatText(s.subtitle)}</p>
          <p class="interactive-desc">${formatText(s.description)}</p>
          <div class="signature-actions" style="border-top-style:solid;">
            <a class="btn btn-primary btn-sm" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.cta || "開啟網站")} ↗</a>
            ${
              s.extraLink
                ? `<a class="btn btn-outline btn-sm" href="${escapeHtml(s.extraLink.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.extraLink.label)} ↗</a>`
                : ""
            }
          </div>
        </article>`
      )
      .join("");
  }

  function renderSelWorkshops(items) {
    const el = $("#selWorkshopsGrid");
    if (!el || !Array.isArray(items)) return;
    el.innerHTML = items
      .map(
        (w) => `
        <article class="sel-card">
          <div class="sel-card-top">
            <span class="badge-editorial badge-ochre">${escapeHtml(w.badge)}</span>
            <span class="sel-date">${escapeHtml(w.date)}</span>
          </div>
          <p class="sel-host">${formatText(w.host)}</p>
          <h4 class="sel-title">${formatText(w.title)}</h4>
          <p class="sel-desc">${formatText(w.summary)}</p>
          ${
            Array.isArray(w.tags) && w.tags.length > 0
              ? `<div class="keyword-tags">${w.tags.map((t) => `<span class="tag-chip">#${escapeHtml(t)}</span>`).join("")}</div>`
              : ""
          }
          ${
            Array.isArray(w.links) && w.links.length > 0
              ? `<div class="sel-actions">
                ${w.links
                  .map(
                    (lk) =>
                      `<a class="btn ${lk.primary ? "btn-primary" : "btn-outline"} btn-sm" href="${escapeHtml(
                        lk.url
                      )}" target="_blank" rel="noopener noreferrer">${escapeHtml(lk.label)} ↗</a>`
                  )
                  .join("")}
              </div>`
              : ""
          }
        </article>`
      )
      .join("");
  }

  function renderSpecialDocs(docs) {
    $("#specialDocsGrid").innerHTML = docs
      .map(
        (d) => `
        <article class="special-doc-card">
          <span class="badge-editorial badge-ochre" style="align-self:flex-start;">${escapeHtml(d.tag)}</span>
          <h4 class="special-doc-title">${formatText(d.title)}</h4>
          <p class="special-doc-meta">${formatText(d.meta)}</p>
          <div class="special-doc-actions">
            <button type="button" class="btn btn-outline btn-sm" data-open-doc="${escapeHtml(d.id)}">站內預覽</button>
            <a class="btn btn-primary btn-sm" href="${escapeHtml(d.pdfPath)}" download="${escapeHtml(d.downloadName)}">下載 PDF（${formatSize(d.fileSizeKB)}）</a>
          </div>
        </article>`
      )
      .join("");
  }

  function renderEvents() {
    const filtered = DATA.events.filter((ev) => {
      if (state.eventCategory === "all") return true;
      if (state.eventCategory === "SEL 與音樂療癒") {
        return /SEL|社會情緒|弦外之音|音樂療癒|音樂療育|Mood Meter/i.test(
          `${ev.title} ${ev.detail} ${ev.host}`
        );
      }
      if (state.eventCategory === "工作坊與交流") {
        return ["全國工作坊", "專題研習", "跨國交流"].includes(ev.category);
      }
      if (state.eventCategory === "校園展演與藝文推廣") {
        return ["校園展演", "在地藝文推廣"].includes(ev.category);
      }
      return ev.category === state.eventCategory;
    });

    const grouped = new Map();
    filtered.forEach((ev) => {
      if (!grouped.has(ev.year)) grouped.set(ev.year, []);
      grouped.get(ev.year).push(ev);
    });

    const years = Array.from(grouped.keys()).sort((a, b) => b - a);
    $("#eventsTimeline").innerHTML = years
      .map((yr) => {
        const items = grouped.get(yr);
        return `
          <div class="timeline-year-group">
            <div class="timeline-year-label">${yr}</div>
            <div class="timeline-entries">
              ${items
                .map(
                  (ev) => `
                <article class="event-card">
                  <div class="event-top">
                    <span class="event-date">${escapeHtml(ev.date)}</span>
                    <span class="${
                      ev.category === "公開授課"
                        ? "badge-editorial badge-sage"
                        : ev.category === "跨國交流"
                        ? "badge-editorial badge-ochre"
                        : "badge-editorial"
                    }">${escapeHtml(ev.category)}</span>
                    <span>${formatText(ev.host)}</span>
                  </div>
                  <h4 class="event-title">${formatText(ev.title)}</h4>
                  <p class="event-detail">${formatText(ev.detail)}</p>
                  ${
                    Array.isArray(ev.links) && ev.links.length > 0
                      ? `<div class="event-links">
                    ${ev.links
                      .map(
                        (lk) =>
                          `<a class="event-link-pill" href="${escapeHtml(lk.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(lk.label)} ↗</a>`
                      )
                      .join("")}
                  </div>`
                      : ""
                  }
                </article>`
                )
                .join("")}
            </div>
          </div>`;
      })
      .join("");
  }

  function renderLectures() {
    const q = state.lectureQuery.trim().toLowerCase();
    const list = DATA.lectures.filter((item) => {
      if (state.lectureYear !== "all" && item.academicYear !== state.lectureYear) {
        return false;
      }
      if (!q) return true;
      return `${item.academicYear} ${item.date} ${item.host} ${item.format} ${item.title}`
        .toLowerCase()
        .includes(q);
    });

    const statusEl = $("#lectureResultStatus");
    if (statusEl) {
      statusEl.textContent =
        state.lectureYear === "all" && !q
          ? `共彙整 113–115 學年度 ${list.length} 場全國受邀講座（整合自 Google Drive 講座總表與 Google Calendar 行程）`
          : `篩選結果：共 ${list.length} 場受邀講座`;
    }

    const tbody = $("#lecturesTableBody");
    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--ink-muted);padding:2rem;">查無符合「${escapeHtml(
        state.lectureQuery
      )}」的受邀講座紀錄。</td></tr>`;
      return;
    }

    tbody.innerHTML = list
      .map(
        (lec) => `
        <tr>
          <td style="white-space:nowrap;"><span class="badge-editorial ${
            lec.academicYear === "115學年度"
              ? "badge-ochre"
              : lec.academicYear === "114學年度"
              ? "badge-sage"
              : ""
          }">${escapeHtml(lec.academicYear)}</span></td>
          <td style="font-family:var(--font-display-en);font-weight:700;white-space:nowrap;">${escapeHtml(lec.date)}</td>
          <td>${formatText(lec.host)}</td>
          <td><span class="fmt-badge ${lec.format === "線上" ? "fmt-online" : "fmt-onsite"}">${escapeHtml(lec.format)}</span></td>
          <td style="font-weight:500;">
            ${formatText(lec.title)}
            ${
              lec.url
                ? ` <a class="event-link-pill" style="margin-left:0.4rem;display:inline-block;" href="${escapeHtml(
                    lec.url
                  )}" target="_blank" rel="noopener noreferrer">${escapeHtml(
                    lec.urlLabel || "官方公告"
                  )} ↗</a>`
                : ""
            }
          </td>
        </tr>`
      )
      .join("");
  }

  function renderPublications(pubs) {
    const el = $("#publicationsGrid");
    if (!el || !Array.isArray(pubs)) return;
    el.innerHTML = pubs
      .map(
        (p) => `
        <article class="pub-card">
          <div class="pub-top">
            <span class="pub-venue">${escapeHtml(p.venue)}</span>
            <span class="pub-year">${escapeHtml(p.year)}</span>
          </div>
          <h4 class="pub-title">${formatText(p.title)}</h4>
          <p class="pub-publisher">${formatText(p.publisher)}</p>
          <p class="pub-summary">${formatText(p.summary)}</p>
          ${
            p.url || p.lessonId
              ? `<div class="pub-actions">
                  ${
                    p.url
                      ? `<a class="btn btn-outline btn-sm" href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.urlLabel || "查看刊物連結")} ↗</a>`
                      : ""
                  }
                  ${
                    p.lessonId
                      ? `<button type="button" class="btn btn-outline btn-sm" data-open-lesson="${escapeHtml(p.lessonId)}">預覽對應完整教案 PDF</button>`
                      : ""
                  }
                </div>`
              : ""
          }
        </article>`
      )
      .join("");
  }

  function renderFieldNotes(notes) {
    const el = $("#fieldNotesGrid");
    if (!el || !Array.isArray(notes)) return;
    el.innerHTML = notes
      .map(
        (n) => `
        <article class="note-card">
          <div class="note-meta">
            <span class="note-cat">${escapeHtml(n.category)}</span>
            <span class="note-date">${escapeHtml(n.date)}</span>
          </div>
          <h3 class="note-title">${formatText(n.title)}</h3>
          <blockquote class="note-quote">${formatText(n.quote)}</blockquote>
          <p class="note-body">${formatText(n.body)}</p>
          ${
            n.url
              ? `<a class="note-link" href="${escapeHtml(n.url)}" target="_blank" rel="noopener noreferrer">閱讀 Facebook 原文 ↗</a>`
              : ""
          }
        </article>`
      )
      .join("");
  }

  function renderVideos(videos) {
    $("#videoGrid").innerHTML = videos
      .map(
        (v) => `
        <button type="button" class="video-card" data-play-video="${escapeHtml(v.id)}" data-video-title="${escapeHtml(v.title)}" data-video-url="${escapeHtml(v.url)}">
          <div class="video-thumb-wrap">
            <img src="https://i.ytimg.com/vi/${escapeHtml(v.id)}/hqdefault.jpg" alt="${escapeHtml(v.title)}" loading="lazy" />
            <span class="video-play-btn" aria-hidden="true">
              <span class="play-circle">
                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              </span>
            </span>
          </div>
          <div class="video-body">
            <span class="video-tag">${escapeHtml(v.tag)}</span>
            <h4 class="video-title">${escapeHtml(v.title)}</h4>
            <p class="video-note">${escapeHtml(v.note)}</p>
          </div>
        </button>`
      )
      .join("");
  }

  /* ========================================================================
     Modals
     ======================================================================== */
  function openLessonModal(lesson) {
    $("#modalEyebrow").textContent = `LESSON ARCHIVE · NO. ${lesson.number} · ${lesson.date}`;
    $("#modalBody").innerHTML = `
      <h3 class="modal-lesson-title" id="modalTitle">${escapeHtml(lesson.title)}</h3>
      <div class="modal-meta-grid">
        <div class="modal-meta-item"><span>適用年級 / 科目</span><strong>${escapeHtml(lesson.grades.join("、"))}｜${escapeHtml(lesson.subject)}</strong></div>
        <div class="modal-meta-item"><span>資源類型 / 課程功能</span><strong>${escapeHtml(lesson.type)}・${escapeHtml(lesson.courseFunction)}</strong></div>
        <div class="modal-meta-item"><span>教學取徑</span><strong>${escapeHtml(lesson.approaches.join("、"))}</strong></div>
        <div class="modal-meta-item"><span>融入議題</span><strong>${escapeHtml(lesson.issues.join("、"))}</strong></div>
        <div class="modal-meta-item"><span>授權條款</span><strong>${escapeHtml(lesson.license)}</strong></div>
        <div class="modal-meta-item"><span>原平臺點閱 / 下載</span><strong>${lesson.views} 次點閱 · ${lesson.downloads} 次下載</strong></div>
      </div>
      ${lesson.note ? `<div class="modal-note">${formatText(lesson.note)}</div>` : ""}
      <p class="modal-summary">${formatText(lesson.summary)}</p>
      <div class="keyword-tags" style="margin-bottom:1.25rem;">
        ${lesson.keywords.map((k) => `<span class="tag-chip">#${escapeHtml(k)}</span>`).join("")}
      </div>
      <div class="modal-action-bar">
        <a class="btn btn-primary btn-sm" href="${escapeHtml(lesson.pdfPath)}" download="${escapeHtml(lesson.downloadName)}">下載完整 PDF（${formatSize(lesson.fileSizeKB)}）</a>
        <a class="btn btn-outline btn-sm" href="${escapeHtml(lesson.pdfPath)}" target="_blank" rel="noopener noreferrer">新分頁開啟 PDF ↗</a>
        <a class="btn btn-outline btn-sm" href="${escapeHtml(DATA.profile.links.k12eaResources)}" target="_blank" rel="noopener noreferrer">國教署原始資源庫 ↗</a>
      </div>
      <iframe class="pdf-viewer-frame" src="${escapeHtml(lesson.pdfPath)}#view=FitH" title="${escapeHtml(lesson.title)} PDF 預覽"></iframe>
    `;
    showModal("#readerModal");
  }

  function openSpecialDocModal(doc) {
    $("#modalEyebrow").textContent = `SUPPLEMENT ARCHIVE · ${doc.tag}`;
    $("#modalBody").innerHTML = `
      <h3 class="modal-lesson-title" id="modalTitle">${escapeHtml(doc.title)}</h3>
      <p class="modal-summary">${escapeHtml(doc.meta)}</p>
      <div class="modal-action-bar">
        <a class="btn btn-primary btn-sm" href="${escapeHtml(doc.pdfPath)}" download="${escapeHtml(doc.downloadName)}">下載完整 PDF（${formatSize(doc.fileSizeKB)}）</a>
        <a class="btn btn-outline btn-sm" href="${escapeHtml(doc.pdfPath)}" target="_blank" rel="noopener noreferrer">新分頁開啟 PDF ↗</a>
        ${doc.videoUrl ? `<a class="btn btn-outline btn-sm" href="${escapeHtml(doc.videoUrl)}" target="_blank" rel="noopener noreferrer">觀看相關影片 ↗</a>` : ""}
        ${doc.pageUrl ? `<a class="btn btn-outline btn-sm" href="${escapeHtml(doc.pageUrl)}" target="_blank" rel="noopener noreferrer">國教署官方專頁 ↗</a>` : ""}
      </div>
      <iframe class="pdf-viewer-frame" src="${escapeHtml(doc.pdfPath)}#view=FitH" title="${escapeHtml(doc.title)} PDF 預覽"></iframe>
    `;
    showModal("#readerModal");
  }

  function openVideoModal(videoId, title, url) {
    $("#videoModalTitle").textContent = title;
    $("#videoModalContent").innerHTML = `
      <div class="video-iframe-wrap">
        <iframe
          src="https://www.youtube.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0"
          title="${escapeHtml(title)}"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
        ></iframe>
      </div>
      <div class="video-modal-footer">
        <span>若因網路或瀏覽器限制無法內嵌播放，可直接開啟 YouTube 原連結觀看。</span>
        <a class="btn btn-outline btn-sm" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">前往 YouTube 觀看 ↗</a>
      </div>
    `;
    showModal("#videoModal");
  }

  function showModal(selector) {
    const el = $(selector);
    el.hidden = false;
    document.body.classList.add("modal-open");
  }

  function closeAllModals() {
    $("#readerModal").hidden = true;
    $("#videoModal").hidden = true;
    $("#modalBody").innerHTML = "";
    $("#videoModalContent").innerHTML = "";
    document.body.classList.remove("modal-open");
  }

  /* ========================================================================
     Event Bindings & Editorial UX Enhancements
     ======================================================================== */
  function bindInteractions() {
    // Lesson category filter pills
    $("#lessonFilters").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cat]");
      if (!btn) return;
      state.lessonCategory = btn.dataset.cat;
      $$("#lessonFilters .pill").forEach((p) => p.classList.toggle("active", p === btn));
      renderLessons();
    });

    // Lesson search & sort
    $("#lessonSearch").addEventListener("input", (e) => {
      state.lessonQuery = e.target.value;
      renderLessons();
    });

    $("#lessonSort").addEventListener("change", (e) => {
      state.lessonSort = e.target.value;
      renderLessons();
    });

    // Delegate preview clicks for lessons & special docs
    document.addEventListener("click", (e) => {
      const lessonBtn = e.target.closest("[data-open-lesson]");
      if (lessonBtn) {
        const found = DATA.lessons.find((l) => l.id === lessonBtn.dataset.openLesson);
        if (found) openLessonModal(found);
        return;
      }

      const docBtn = e.target.closest("[data-open-doc]");
      if (docBtn) {
        const found = DATA.specialDocs.find((d) => d.id === docBtn.dataset.openDoc);
        if (found) openSpecialDocModal(found);
        return;
      }

      const videoCard = e.target.closest("[data-play-video]");
      if (videoCard) {
        openVideoModal(
          videoCard.dataset.playVideo,
          videoCard.dataset.videoTitle,
          videoCard.dataset.videoUrl
        );
      }
    });

    // Talks tab switcher
    $$(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.tab;
        $$(".tab-btn").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });
        $("#panelEvents").hidden = target !== "events";
        $("#panelLectures").hidden = target !== "lectures";
      });
    });

    // Event category subfilter
    if ($("#eventFilters")) {
      $("#eventFilters").addEventListener("click", (e) => {
        const chip = e.target.closest("[data-ecat]");
        if (!chip) return;
        state.eventCategory = chip.dataset.ecat;
        $$("#eventFilters .chip").forEach((c) => c.classList.toggle("active", c === chip));
        renderEvents();
      });
    }

    // Lecture year filter & search
    if ($("#lectureYearFilters")) {
      $("#lectureYearFilters").addEventListener("click", (e) => {
        const chip = e.target.closest("[data-lyear]");
        if (!chip) return;
        state.lectureYear = chip.dataset.lyear;
        $$("#lectureYearFilters .chip").forEach((c) => c.classList.toggle("active", c === chip));
        renderLectures();
      });
    }

    if ($("#lectureSearch")) {
      $("#lectureSearch").addEventListener("input", (e) => {
        state.lectureQuery = e.target.value;
        renderLectures();
      });
    }

    // Modal closing
    $("#modalClose").addEventListener("click", closeAllModals);
    $("#videoModalClose").addEventListener("click", closeAllModals);
    $("#readerModal").addEventListener("click", (e) => {
      if (e.target.id === "readerModal") closeAllModals();
    });
    $("#videoModal").addEventListener("click", (e) => {
      if (e.target.id === "videoModal") closeAllModals();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAllModals();
    });

    // Mobile nav menu
    const navToggle = $("#navToggle");
    const navMenu = $("#navMenu");
    navToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
    $$("#navMenu a").forEach((a) => {
      a.addEventListener("click", () => {
        navMenu.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });

    // Scroll progress bar + sticky shadow + floating site-map button + active section highlight
    const navBar = $(".site-nav");
    const progressEl = $("#readingProgress");
    const floatingMapBtn = $("#floatingMapBtn");
    const sections = ["melody", "form", "rhythm", "harmony", "timbre", "contact"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    window.addEventListener(
      "scroll",
      () => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        progressEl.style.width = max > 0 ? `${Math.min(100, (y / max) * 100)}%` : "0%";
        navBar.classList.toggle("scrolled", y > 40);
        if (floatingMapBtn) {
          floatingMapBtn.classList.toggle("is-shown", y > 680);
        }

        let current = "";
        sections.forEach((sec) => {
          if (y >= sec.offsetTop - 130) current = sec.id;
        });
        $$("#navMenu a").forEach((a) => {
          a.classList.toggle("active", a.getAttribute("href") === `#${current}`);
        });
      },
      { passive: true }
    );

    // Reveal animations (fast & resilient to anchor jumps)
    const revealEls = $$(".reveal");
    const revealInView = () => {
      const vh = window.innerHeight || 800;
      revealEls.forEach((el) => {
        if (el.classList.contains("is-visible")) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < vh + 140) el.classList.add("is-visible");
      });
    };

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px 140px 0px", threshold: 0.01 }
      );
      revealEls.forEach((el) => io.observe(el));
      window.addEventListener("hashchange", () => setTimeout(revealInView, 60));
      revealInView();
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }
  }

  async function init() {
    await loadData();
    if (!DATA) return;
    renderProfile(DATA);
    renderSignatureCourses(DATA.signatureCourses);
    renderInteractiveSites(DATA.interactiveSites);
    renderSelWorkshops(DATA.selWorkshops);
    updateLessonCounts(DATA.lessons);
    renderLessons();
    renderSpecialDocs(DATA.specialDocs);
    renderEvents();
    renderLectures();
    renderPublications(DATA.publications);
    renderFieldNotes(DATA.fieldNotes);
    renderVideos(DATA.showcaseVideos);
    bindInteractions();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
