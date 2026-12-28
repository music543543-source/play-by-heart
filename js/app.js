(() => {
  "use strict";

  let DATA = window.PORTFOLIO_DATA || null;

  const state = {
    lessonCategory: "all",
    lessonQuery: "",
    lessonSort: "newest",
    advancedFacets: {
      subjects: "",
      learningContent: "",
      frameworks: "",
      strategies: "",
      issues: "",
      tools: "",
      resourceType: ""
    },
    eventCategory: "all",
    eventTopic: "all",
    lectureYear: "all",
    lectureTopic: "all",
    lectureQuery: ""
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const toArray = (v) => (Array.isArray(v) ? v : v ? [v] : []);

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
    if (cat === "iPad 與 ICT 工具箱" || cat === "成果發表簡報") return "badge-editorial badge-ochre";
    return "badge-editorial";
  }

  async function loadData() {
    if (window.location.protocol !== "file:") {
      try {
        const res = await fetch("data/portfolio.json?v=20261228k", { cache: "no-cache" });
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

  // Unified repository items: 18 lessons + 2 presentation PDFs (single source of truth!)
  function getAllResources() {
    const lessons = (DATA.lessons || []).map((l) => ({
      ...l,
      _kind: "lesson"
    }));
    const docs = (DATA.specialDocs || []).map((d, idx) => ({
      id: d.id,
      number: `S${idx + 1}`,
      title: d.title,
      date: d.id === "doc-2025-pop" ? "2025/06" : "2022/06/17",
      year: d.id === "doc-2025-pop" ? 2025 : 2022,
      type: "成果簡報",
      resourceType: "成果簡報",
      grades: ["全國教師發表"],
      subject: "藝術生活",
      courseFunction: d.tag,
      categories: ["presentation", "ai-digital"],
      primaryCategory: "成果發表簡報",
      keywords: d.id === "doc-2025-pop" ? ["跨學科發表", "AI 音樂學習", "流行的密碼"] : ["ICT 自主學習", "我的心裝電影夢"],
      license: "國教署公開專頁收錄文件",
      views: 0,
      summary: d.meta,
      pdfPath: d.pdfPath,
      downloadName: d.downloadName,
      fileSizeKB: d.fileSizeKB,
      pageUrl: d.pageUrl,
      videoUrl: d.videoUrl,
      courseId: null,
      _kind: "specialDoc",
      facets: {
        subjects: ["藝術生活", "音樂"],
        learningContent: d.id === "doc-2025-pop" ? ["音樂文化", "音樂創作"] : ["音樂文化"],
        frameworks: [],
        strategies: d.id === "doc-2025-pop" ? ["合作學習"] : ["自主學習"],
        issues: ["數位素養"],
        tools: d.id === "doc-2025-pop" ? ["生成式 AI"] : ["iPad"],
        resourceType: ["成果簡報"]
      }
    }));
    return [...lessons, ...docs];
  }

  function renderProfileAndStats(data) {
    const { meta, profile, courses, interactiveLabs, lessons, specialDocs, lectures, events, publications, selWorkshops } = data;
    const totalResources = (lessons || []).length + (specialDocs || []).length;

    if ($("#metaIssue")) $("#metaIssue").textContent = meta.issueLabel;
    if ($("#metaLocation")) $("#metaLocation").textContent = meta.location;
    if ($("#heroLead")) $("#heroLead").textContent = profile.subheadline;
    if (Array.isArray(profile.heroRoles) && $("#heroRoleList")) {
      $("#heroRoleList").innerHTML = profile.heroRoles
        .map((r) => `<li>${escapeHtml(r)}</li>`)
        .join("");
    }

    // Hero concise featured course quick links (ordered independently via profile.homeFeaturedCourseIds)
    if ($("#homeCourseQuickLinks") && Array.isArray(courses)) {
      const featuredIds = Array.isArray(profile.homeFeaturedCourseIds) && profile.homeFeaturedCourseIds.length
        ? profile.homeFeaturedCourseIds
        : courses.filter((c) => c.featuredOnHome).map((c) => c.id);
      const featured = featuredIds
        .map((id) => courses.find((c) => c.id === id))
        .filter(Boolean)
        .slice(0, 4);
      $("#homeCourseQuickLinks").innerHTML = featured
        .map(
          (c) =>
            `<a class="hero-fc-pill" href="course.html?id=${encodeURIComponent(c.id)}">${escapeHtml(
              c.title.split("（")[0].split("——")[0]
            )} →</a>`
        )
        .join("");
    }

    // Auto-computed SSOT stats everywhere (Hero + Site Map + Tabs + Footer + Headings)
    if ($("#statCoursesLabs")) $("#statCoursesLabs").textContent = `${courses.length}／${interactiveLabs.length}`;
    if ($("#statResources")) $("#statResources").textContent = totalResources;
    if ($("#statLectures")) $("#statLectures").textContent = lectures.length;
    if ($("#statEvents")) $("#statEvents").textContent = events.length;
    if ($("#resourceCountHead")) $("#resourceCountHead").textContent = totalResources;

    if ($("#tabBadgeEvents")) $("#tabBadgeEvents").textContent = `${events.length} 場`;
    if ($("#tabBadgeLectures")) $("#tabBadgeLectures").textContent = `${lectures.length} 場`;

    // Sync Site Map & Footer dynamic descriptions
    if ($("#mapDescForm")) {
      $("#mapDescForm").textContent = `${courses.length} 門課程案例、${interactiveLabs.length} 個互動教材、${totalResources} 份公開 PDF`;
    }
    if ($("#mapDescRhythm")) {
      $("#mapDescRhythm").textContent = `${selWorkshops.length} 場 SEL 增能、${events.length} 筆實踐、${lectures.length} 場講座`;
    }
    if ($("#mapDescHarmony")) {
      $("#mapDescHarmony").textContent = `${publications.length} 筆正式著作、教學設計研究室與現場隨筆`;
    }
    if ($("#footerLinkForm")) {
      $("#footerLinkForm").textContent = `曲式 Form｜不務正樂（${courses.length} 案例・${totalResources} 份 PDF）`;
    }
    if ($("#footerLinkRhythm")) {
      $("#footerLinkRhythm").textContent = `節奏 Rhythm｜教學與推廣（${events.length} 紀錄・${lectures.length} 講座）`;
    }
    if ($("#footerLinkHarmony")) {
      $("#footerLinkHarmony").textContent = `和聲 Harmony｜著作與研究（${publications.length} 著作・研究室）`;
    }

    // Dynamic lecture year chip counts
    const yearCounts = { all: lectures.length, "115學年度": 0, "114學年度": 0, "113學年度": 0 };
    lectures.forEach((l) => {
      if (yearCounts[l.academicYear] !== undefined) yearCounts[l.academicYear]++;
    });
    $$("#lectureYearFilters [data-lyear]").forEach((btn) => {
      const y = btn.dataset.lyear;
      if (y === "all") btn.textContent = `全部學年（${yearCounts.all} 場）`;
      else btn.textContent = `${y.replace("學年度", " 學年度")}（${yearCounts[y] || 0} 場）`;
    });

    // Chibi portraits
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

    // Structured scannable Bio sections
    if ($("#bioSections") && Array.isArray(profile.bioSections)) {
      $("#bioSections").innerHTML = profile.bioSections
        .map(
          (sec) => `
          <div class="bio-block">
            <span class="bio-block-label">${escapeHtml(sec.label)}</span>
            <p>${formatText(sec.text)}</p>
          </div>`
        )
        .join("");
    }

    // Visual Architecture: My Teaching Design Core
    if ($("#designCoreDiagram") && profile.designCore) {
      const dc = profile.designCore;
      $("#designCoreDiagram").innerHTML = `
        <div class="core-arch">
          <div class="core-tier core-tier-foundation">
            <span class="core-tier-kicker">${escapeHtml(dc.foundation.label)}</span>
            <h4>${escapeHtml(dc.foundation.title)}</h4>
            <p>${escapeHtml(dc.foundation.desc)}</p>
          </div>
          <div class="core-connector" aria-hidden="true">▼</div>
          <div class="core-strengths-grid">
            ${dc.coreStrengths
              .map(
                (s) => `
              <div class="core-strength-card">
                <span class="badge-editorial">${escapeHtml(s.tag)}</span>
                <h4>${escapeHtml(s.title)}</h4>
                <ul>
                  ${s.items.map((it) => `<li>${escapeHtml(it)}</li>`).join("")}
                </ul>
              </div>`
              )
              .join("")}
          </div>
          <div class="core-connector" aria-hidden="true">▼</div>
          <div class="core-expansions-grid">
            ${dc.expansionDirections
              .map(
                (ex) => `
              <div class="core-expansion-card">
                <h5>${escapeHtml(ex.title)}</h5>
                <p>${escapeHtml(ex.desc)}</p>
              </div>`
              )
              .join("")}
          </div>
          <div class="core-connector" aria-hidden="true">▼</div>
          <div class="core-capabilities-bar">
            <span class="mini-label" style="margin:0;">期望培養的學生學習能力</span>
            <div class="core-cap-pills">
              ${dc.capabilities.map((c) => `<span class="core-cap-pill">${escapeHtml(c)}</span>`).join("")}
            </div>
          </div>
        </div>`;
    }

    // Teaching Beliefs (plain teacher voice, NOT fake quotes)
    if ($("#teachingBeliefsList") && Array.isArray(profile.teachingBeliefs)) {
      $("#teachingBeliefsList").innerHTML = profile.teachingBeliefs
        .map(
          (b, idx) => `
          <li class="belief-item">
            <span class="belief-num">${String(idx + 1).padStart(2, "0")}</span>
            <p>${escapeHtml(b)}</p>
          </li>`
        )
        .join("");
    }

    // Credentials
    if ($("#credentialsGrid") && Array.isArray(profile.credentialGroups)) {
      $("#credentialsGrid").innerHTML = profile.credentialGroups
        .map((g) => {
          const bodyHtml = Array.isArray(g.subgroups)
            ? g.subgroups
                .map(
                  (sg) => `
                  <div class="cred-subgroup">
                    <span class="cred-subgroup-label">${escapeHtml(sg.label)}</span>
                    <ul class="credential-list">
                      ${sg.items.map((item) => `<li>${formatText(item)}</li>`).join("")}
                    </ul>
                  </div>`
                )
                .join("")
            : `<ul class="credential-list">
                ${g.items.map((item) => `<li>${formatText(item)}</li>`).join("")}
              </ul>`;
          return `
          <article class="credential-card credential-accent-${escapeHtml(g.accent || "terracotta")}">
            <div class="credential-card-head">
              <span class="credential-en">${escapeHtml(g.en)}</span>
              <h4 class="credential-cat">${escapeHtml(g.category)}</h4>
            </div>
            ${bodyHtml}
          </article>`;
        })
        .join("");
    }

    if ($("#linkK12eaProfile")) $("#linkK12eaProfile").href = profile.links.k12eaSpecialPage;
    if ($("#linkAwardNews")) $("#linkAwardNews").href = profile.award.url;
  }

  // Form Section A: Representative Course Case Study Cards (2+2 Core + 3+3 Diverse, single data source)
  function renderCourseCardHtml(c) {
    return `
        <article class="course-case-card">
          <div class="course-card-top">
            <span class="badge-editorial">${escapeHtml(c.focusType)}</span>
            <span class="signature-date">${escapeHtml(c.date)}</span>
          </div>
          <h4 class="course-card-title">${formatText(c.title)}</h4>
          <p class="course-card-audience">${formatText(c.audience)}</p>
          <p class="course-card-summary">${formatText(c.cardSummary)}</p>
          <div class="keyword-tags">
            ${(c.tags || []).slice(0, 4).map((t) => `<span class="tag-chip">#${escapeHtml(t)}</span>`).join("")}
          </div>
          <div class="course-card-foot">
            <a class="btn btn-primary btn-sm" href="course.html?id=${encodeURIComponent(c.id)}">閱讀完整案例 →</a>
            ${
              c.interactiveLabId
                ? `<a class="text-link" href="#interactiveSites" style="font-size:0.82rem;">對應互動教材 ↓</a>`
                : ""
            }
          </div>
        </article>`;
  }

  function renderCourses(courses) {
    const el = $("#coursesGrid");
    if (!el || !Array.isArray(courses)) return;
    const coreCourses = courses.slice(0, 4);
    const diverseCourses = courses.slice(4);
    el.innerHTML = `
      <div class="courses-subgroup">
        <h4 class="courses-subgroup-title">核心課程設計</h4>
        <div class="courses-grid-core">
          ${coreCourses.map(renderCourseCardHtml).join("")}
        </div>
      </div>
      <div class="courses-subgroup">
        <h4 class="courses-subgroup-title">多元教學實踐</h4>
        <div class="courses-grid-diverse">
          ${diverseCourses.map(renderCourseCardHtml).join("")}
        </div>
      </div>`;
  }

  // Form Section B: Interactive Learning Lab
  function renderInteractiveLabs(labs) {
    const el = $("#interactiveSitesGrid");
    if (!el || !Array.isArray(labs)) return;
    el.innerHTML = labs
      .map(
        (s) => `
        <article class="interactive-card">
          <div class="lab-card-top">
            <span class="badge-editorial badge-sage">${escapeHtml(s.badge)}</span>
            ${s.verifiedTool ? `<span class="lab-tool-tag">${escapeHtml(s.verifiedTool)}</span>` : ""}
          </div>
          <h4 class="interactive-title">${formatText(s.title)}</h4>
          <p class="interactive-sub"><strong>適用學習內容：</strong>${formatText(s.learningFocus)}</p>
          <p class="interactive-desc">${formatText(s.studentTask)}</p>
          <div class="signature-actions" style="border-top-style:solid;">
            <a class="btn btn-primary btn-sm" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.cta || "開啟教材")} ↗</a>
            ${
              s.courseId
                ? `<a class="btn btn-outline btn-sm" href="course.html?id=${encodeURIComponent(s.courseId)}">閱讀課程案例 →</a>`
                : ""
            }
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

  // Form Section C: Public Teaching Resource Repository (with collapsible multi-dimensional facets)
  const FACET_CONFIG = [
    { key: "subjects", label: "學科" },
    { key: "learningContent", label: "學習內容" },
    { key: "frameworks", label: "課程設計框架" },
    { key: "strategies", label: "教學策略" },
    { key: "issues", label: "融入議題" },
    { key: "tools", label: "數位工具" },
    { key: "resourceType", label: "資源類型" }
  ];

  function buildAdvancedFacets(allResources) {
    const grid = $("#advancedFacetsGrid");
    if (!grid) return;

    grid.innerHTML = FACET_CONFIG.map((fc) => {
      const set = new Set();
      allResources.forEach((r) => {
        const vals = (r.facets && r.facets[fc.key]) || [];
        vals.forEach((v) => set.add(v));
      });
      const options = Array.from(set);
      return `
        <label class="adv-facet-field">
          <span>${escapeHtml(fc.label)}</span>
          <select data-facet-key="${escapeHtml(fc.key)}">
            <option value="">全部${escapeHtml(fc.label)}</option>
            ${options.map((opt) => `<option value="${escapeHtml(opt)}">${escapeHtml(opt)}</option>`).join("")}
          </select>
        </label>`;
    }).join("");

    grid.addEventListener("change", (e) => {
      const sel = e.target.closest("[data-facet-key]");
      if (!sel) return;
      state.advancedFacets[sel.dataset.facetKey] = sel.value;
      renderResources();
    });
  }

  function updateResourceCounts(allResources) {
    const cats = ["ai-digital", "music-culture", "performing-sel", "ipad-toolkit", "presentation"];
    const allCountEl = $('[data-count="all"]');
    if (allCountEl) allCountEl.textContent = allResources.length;
    cats.forEach((cat) => {
      const el = $(`[data-count="${cat}"]`);
      if (el) el.textContent = allResources.filter((r) => (r.categories || []).includes(cat)).length;
    });
  }

  function hasActiveAdvancedFacets() {
    return Object.values(state.advancedFacets).some((v) => v !== "");
  }

  function getFilteredResources() {
    const all = getAllResources();
    const q = state.lessonQuery.trim().toLowerCase();

    const filtered = all.filter((r) => {
      if (state.lessonCategory !== "all" && !(r.categories || []).includes(state.lessonCategory)) {
        return false;
      }
      for (const key of Object.keys(state.advancedFacets)) {
        const want = state.advancedFacets[key];
        if (want) {
          const vals = (r.facets && r.facets[key]) || [];
          if (!vals.includes(want)) return false;
        }
      }
      if (!q) return true;
      const haystack = [
        r.title,
        r.summary,
        r.primaryCategory,
        r.subject,
        r.type,
        r.license,
        (r.keywords || []).join(" "),
        (r.grades || []).join(" "),
        r.facets ? Object.values(r.facets).flat().join(" ") : ""
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });

    filtered.sort((a, b) => {
      if (state.lessonSort === "oldest") {
        return (a.date || "").localeCompare(b.date || "");
      }
      if (state.lessonSort === "popular") {
        return (b.views || 0) - (a.views || 0);
      }
      return (b.date || "").localeCompare(a.date || "");
    });

    return filtered;
  }

  function renderResources() {
    const list = getFilteredResources();
    const isDefaultAll =
      state.lessonCategory === "all" &&
      !state.lessonQuery.trim() &&
      !hasActiveAdvancedFacets() &&
      state.lessonSort === "newest";

    const statusEl = $("#lessonResultStatus");
    if (statusEl) {
      statusEl.textContent = isDefaultAll
        ? `共收錄 ${list.length} 份公開教案與發表簡報 PDF（點選卡片可線上預覽或下載，亦可展開「進階多維度篩選」依學科、策略、議題與工具查找）`
        : `篩選結果：共找到 ${list.length} 份符合條件的資源`;
    }

    const featuredSlot = $("#featuredLessonSlot");
    const gridEl = $("#lessonsGrid");

    if (!list.length) {
      featuredSlot.innerHTML = "";
      gridEl.innerHTML = `<div class="empty-state">找不到符合目前條件的資源，建議清除部分篩選或更換關鍵字（如 AI、CBCI、SEL、Keynote）。</div>`;
      return;
    }

    let gridItems = list;
    if (isDefaultAll && list[0]._kind === "lesson") {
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
              ${(top.keywords || []).map((k) => `<span class="tag-chip">#${escapeHtml(k)}</span>`).join("")}
            </div>
            ${
              top.courseId
                ? `<div style="margin-top:0.85rem;"><a class="text-link" style="font-size:0.88rem;font-weight:600;" href="course.html?id=${encodeURIComponent(top.courseId)}">閱讀對應課程案例頁 →</a></div>`
                : ""
            }
          </div>
          <div class="featured-side">
            <div class="meta-kv-list">
              <div><strong>適用年段：</strong>${escapeHtml((top.grades || []).join("、"))}｜${escapeHtml(top.subject)}</div>
              <div><strong>資源類型：</strong>${escapeHtml(top.resourceType || top.type)}（${escapeHtml(top.courseFunction)}）</div>
              <div><strong>檔案格式：</strong>PDF（${formatSize(top.fileSizeKB)}）</div>
              <div><strong>個別授權：</strong>${escapeHtml(top.license)}</div>
            </div>
            <div class="card-actions">
              <button type="button" class="card-btn-preview" data-open-resource="${escapeHtml(top.id)}">線上閱讀與預覽</button>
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
            <span class="card-index">${l._kind === "specialDoc" ? "PRESENTATION" : `NO. ${escapeHtml(l.number)}`}</span>
            <span class="card-date">${escapeHtml(l.date)}</span>
          </div>
          <div class="card-cat-row">
            <span class="${badgeClassForCategory(l.primaryCategory)}">${escapeHtml(l.primaryCategory)}</span>
            <span class="card-grade">${escapeHtml((l.grades || []).join("・"))} · ${escapeHtml(l.resourceType || l.type)}</span>
          </div>
          <h3 class="card-title">${formatText(l.title)}</h3>
          <p class="card-summary">${formatText(l.summary)}</p>
          <p class="card-license-note">授權：${escapeHtml(l.license)}</p>
          <div class="keyword-tags">
            ${(l.keywords || []).slice(0, 4).map((k) => `<span class="tag-chip">#${escapeHtml(k)}</span>`).join("")}
          </div>
          ${
            l.courseId
              ? `<div style="margin-bottom:0.55rem;"><a class="text-link" style="font-size:0.82rem;" href="course.html?id=${encodeURIComponent(l.courseId)}">閱讀對應課程案例頁 →</a></div>`
              : ""
          }
          <div class="card-actions">
            <button type="button" class="card-btn-preview" data-open-resource="${escapeHtml(l.id)}">詳情與預覽</button>
            <a class="card-btn-dl" href="${escapeHtml(l.pdfPath)}" download="${escapeHtml(l.downloadName)}" title="下載 ${escapeHtml(l.downloadName)}">
              <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>
              <span>${formatSize(l.fileSizeKB)}</span>
            </a>
          </div>
        </article>`
      )
      .join("");
  }

  // Rhythm: SEL Teacher PD Showcase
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

  // Rhythm: Events Timeline (category + unified 6-topic filter + courseId cross-links)
  function renderEvents() {
    const filtered = (DATA.events || []).filter((ev) => {
      if (state.eventCategory !== "all") {
        if (state.eventCategory === "工作坊與交流") {
          if (!["全國工作坊", "專題研習", "跨國交流"].includes(ev.category)) return false;
        } else if (state.eventCategory === "校園展演與藝文推廣") {
          if (!["校園展演", "在地藝文推廣"].includes(ev.category)) return false;
        } else if (ev.category !== state.eventCategory) {
          return false;
        }
      }
      if (state.eventTopic !== "all" && !(ev.topics || []).includes(state.eventTopic)) {
        return false;
      }
      return true;
    });

    if ($("#eventResultStatus")) {
      $("#eventResultStatus").textContent =
        state.eventCategory === "all" && state.eventTopic === "all"
          ? `共 ${filtered.length} 筆公開觀課、重要展演與推廣紀錄（同一活動採多標籤歸類，不重複計數）`
          : `篩選結果：共 ${filtered.length} 筆符合條件之紀錄`;
    }

    if (!filtered.length) {
      $("#eventsTimeline").innerHTML = `<div class="empty-state">找不到符合目前類別與主題組合的紀錄。</div>`;
      return;
    }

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
                    ev.courseId || (Array.isArray(ev.links) && ev.links.length > 0)
                      ? `<div class="event-links">
                    ${
                      ev.courseId
                        ? `<a class="event-link-pill event-link-case" href="course.html?id=${encodeURIComponent(ev.courseId)}">閱讀課程案例 →</a>`
                        : ""
                    }
                    ${(ev.links || [])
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

  // Rhythm: 113–115 Academic Years Lectures Table (year + unified 6-topic + keyword search)
  function renderLectures() {
    const q = state.lectureQuery.trim().toLowerCase();
    const list = (DATA.lectures || []).filter((item) => {
      const topics = toArray(item.topics);
      if (state.lectureYear !== "all" && item.academicYear !== state.lectureYear) return false;
      if (state.lectureTopic !== "all" && !topics.includes(state.lectureTopic)) return false;
      if (!q) return true;
      return `${item.academicYear} ${item.date} ${item.host} ${item.format} ${item.title} ${topics.join(" ")}`
        .toLowerCase()
        .includes(q);
    });

    $("#lectureResultStatus").textContent =
      state.lectureYear === "all" && state.lectureTopic === "all" && !q
        ? `共收錄 ${list.length} 場全國受邀講座（113–115 學年度，可依學年、主題或關鍵字即時篩選）`
        : `篩選結果：共找到 ${list.length} 場符合條件之講座`;

    if (!list.length) {
      $("#lecturesTableBody").innerHTML = `<tr><td colspan="5" style="text-align:center;padding:2rem;color:var(--ink-muted);">找不到符合條件的講座紀錄。</td></tr>`;
      return;
    }

    $("#lecturesTableBody").innerHTML = list
      .map(
        (item) => `
        <tr>
          <td><span class="year-tag">${escapeHtml(item.academicYear)}</span></td>
          <td style="white-space:nowrap;font-family:var(--font-display);font-size:0.96rem;">${escapeHtml(item.date)}</td>
          <td>${formatText(item.host)}</td>
          <td><span class="format-tag ${item.format === "線上" ? "online" : ""}">${escapeHtml(item.format)}</span></td>
          <td>
            <div>${formatText(item.title)}</div>
            <div class="lecture-topic-tags">
              ${toArray(item.topics).slice(0, 3).map((t) => `<span class="lecture-mini-tag">${escapeHtml(t)}</span>`).join("")}
            </div>
          </td>
        </tr>`
      )
      .join("");
  }

  // Harmony A: Publications
  function renderPublications(pubs) {
    const el = $("#publicationsGrid");
    if (!el || !Array.isArray(pubs)) return;
    el.innerHTML = pubs
      .map(
        (p) => `
        <article class="pub-card">
          <div class="pub-top">
            <span class="badge-editorial badge-ochre">${escapeHtml(p.pubStatus || "正式著作")}</span>
            <span class="pub-year">${escapeHtml(p.year)}</span>
          </div>
          <p class="pub-venue-line">${formatText(p.venue)}</p>
          <h4 class="pub-title">${formatText(p.title)}</h4>
          <p class="pub-publisher">${formatText(p.publisher)}</p>
          <p class="pub-summary">${formatText(p.summary)}</p>
          ${
            p.url || p.lessonId || p.courseId
              ? `<div class="pub-actions">
                  ${
                    p.url
                      ? `<a class="btn btn-outline btn-sm" href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.urlLabel || "查看原始來源")} ↗</a>`
                      : ""
                  }
                  ${
                    p.courseId
                      ? `<a class="btn btn-outline btn-sm" href="course.html?id=${encodeURIComponent(p.courseId)}">對應課程案例 →</a>`
                      : ""
                  }
                  ${
                    p.lessonId
                      ? `<button type="button" class="btn btn-primary btn-sm" data-open-resource="${escapeHtml(p.lessonId)}">預覽對應教案 PDF</button>`
                      : ""
                  }
                </div>`
              : ""
          }
        </article>`
      )
      .join("");
  }

  // Harmony B: Sunny's Teaching Lab (planned topics clearly marked, linking to verified courses)
  function renderTeachingLab(topics) {
    const el = $("#teachingLabGrid");
    if (!el || !Array.isArray(topics)) return;
    el.innerHTML = topics
      .map((t) => {
        const linked = (t.relatedCourseIds || [])
          .map((cid) => (DATA.courses || []).find((c) => c.id === cid))
          .filter(Boolean);
        return `
          <article class="lab-topic-card">
            <div class="lab-topic-top">
              <span class="badge-editorial badge-sage">${escapeHtml(t.topicTag)}</span>
              <span class="lab-status-pill">${escapeHtml(t.status)}</span>
            </div>
            <h4 class="lab-topic-title">${escapeHtml(t.title)}</h4>
            <p class="lab-topic-focus">${escapeHtml(t.focus)}</p>
            ${
              linked.length
                ? `<div class="lab-topic-refs">
                    <span class="lab-ref-label">佐證案例入口：</span>
                    ${linked
                      .map(
                        (c) =>
                          `<a class="event-link-pill" href="course.html?id=${encodeURIComponent(c.id)}">${escapeHtml(
                            c.title.split("（")[0].split("——")[0]
                          )} →</a>`
                      )
                      .join("")}
                  </div>`
                : ""
            }
          </article>`;
      })
      .join("");
  }

  // Harmony C: Field Notes
  function renderFieldNotes(notes) {
    const el = $("#fieldNotesGrid");
    if (!el || !Array.isArray(notes)) return;
    el.innerHTML = notes
      .map(
        (n) => `
        <article class="note-card">
          <div class="note-meta">
            <span class="badge-editorial badge-sage">${escapeHtml(n.category)}</span>
            <span>${escapeHtml(n.date)}</span>
          </div>
          <h4 class="note-title">${formatText(n.title)}</h4>
          <p class="note-quote">${formatText(n.quote)}</p>
          <p class="note-body">${formatText(n.body)}</p>
          <div class="note-foot-links">
            ${
              n.courseId
                ? `<a class="text-link" style="font-size:0.84rem;" href="course.html?id=${encodeURIComponent(n.courseId)}">閱讀對應課程案例 →</a>`
                : ""
            }
            ${
              n.url
                ? `<a class="text-link" style="font-size:0.84rem;" href="${escapeHtml(n.url)}" target="_blank" rel="noopener noreferrer">查看 Facebook 原文 ↗</a>`
                : ""
            }
          </div>
        </article>`
      )
      .join("");
  }

  // Timbre A, B, C: Student Works, Open Lesson Videos, Teacher AI Videos
  function renderTimbre(data) {
    const stuEl = $("#studentShowcaseGrid");
    if (stuEl && Array.isArray(data.studentShowcaseCategories)) {
      stuEl.innerHTML = data.studentShowcaseCategories
        .map(
          (s) => `
          <article class="student-cat-card">
            <span class="badge-editorial">${escapeHtml(s.courseLabel)}</span>
            <h4>${escapeHtml(s.title)}</h4>
            <p><strong>創作任務：</strong>${escapeHtml(s.task)}</p>
            <p><strong>展現之音樂學習：</strong>${escapeHtml(s.learning)}</p>
            <div class="course-card-foot" style="margin-top:0.5rem;">
              <a class="text-link" style="font-size:0.84rem;" href="course.html?id=${encodeURIComponent(s.courseLink)}">檢視對應課程脈絡 →</a>
            </div>
          </article>`
        )
        .join("");
    }

    const renderVideoCards = (list) =>
      list
        .map(
          (v) => `
          <article class="video-card">
            <div class="video-thumb-wrap" data-play-video="${escapeHtml(v.id)}" data-video-title="${escapeHtml(v.title)}" data-video-url="${escapeHtml(v.url)}" role="button" tabindex="0">
              <img src="https://i.ytimg.com/vi/${escapeHtml(v.id)}/hqdefault.jpg" alt="${escapeHtml(v.title)}" loading="lazy" />
              <div class="play-badge" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M8 5.14v14l11-7-11-7Z"/></svg>
              </div>
              <span class="video-tag">${escapeHtml(v.tag)}</span>
            </div>
            <div class="video-body">
              <h4 class="video-title" data-play-video="${escapeHtml(v.id)}" data-video-title="${escapeHtml(v.title)}" data-video-url="${escapeHtml(v.url)}" style="cursor:pointer;">${formatText(v.title)}</h4>
              <p class="video-note">${formatText(v.note)}</p>
              ${
                v.courseId
                  ? `<div style="margin-top:0.55rem;"><a class="text-link" style="font-size:0.82rem;" href="course.html?id=${encodeURIComponent(v.courseId)}">閱讀對應課程案例 →</a></div>`
                  : ""
              }
            </div>
          </article>`
        )
        .join("");

    const allVids = data.showcaseVideos || [];
    if ($("#openLessonVideosGrid")) {
      $("#openLessonVideosGrid").innerHTML = renderVideoCards(allVids.filter((v) => v.videoGroup === "open-lesson"));
    }
    if ($("#teacherAiVideosGrid")) {
      $("#teacherAiVideosGrid").innerHTML = renderVideoCards(allVids.filter((v) => v.videoGroup !== "open-lesson"));
    }
  }

  function openResourceModal(res) {
    const isDoc = res._kind === "specialDoc";
    $("#modalEyebrow").textContent = isDoc
      ? `PRESENTATION · ${res.courseFunction || "全國成果發表"}`
      : `LESSON NO. ${res.number} · ${res.primaryCategory}`;
    $("#modalTitle").textContent = res.title;
    $("#modalMetaList").innerHTML = `
      <div><strong>發布日期：</strong>${escapeHtml(res.date)}</div>
      <div><strong>適用對象：</strong>${escapeHtml((res.grades || []).join("、"))}｜${escapeHtml(res.subject)}</div>
      <div><strong>資源類型：</strong>${escapeHtml(res.resourceType || res.type)}</div>
      <div><strong>個別授權：</strong>${escapeHtml(res.license)}</div>
      <div><strong>檔案大小：</strong>${formatSize(res.fileSizeKB)}</div>`;
    $("#modalSummary").textContent = res.summary;
    $("#modalTags").innerHTML = (res.keywords || []).map((k) => `<span class="tag-chip">#${escapeHtml(k)}</span>`).join("");

    $("#modalDownloadBtn").href = res.pdfPath;
    $("#modalDownloadBtn").setAttribute("download", res.downloadName || "resource.pdf");
    $("#modalOpenTabBtn").href = res.pdfPath;

    const courseBtn = $("#modalCourseBtn");
    if (courseBtn) {
      if (res.courseId) {
        courseBtn.href = `course.html?id=${encodeURIComponent(res.courseId)}`;
        courseBtn.hidden = false;
      } else {
        courseBtn.hidden = true;
      }
    }

    $("#modalSourceNote").innerHTML = res.note
      ? `<strong>備註：</strong>${formatText(res.note)}`
      : `來源：國教署公開教學資源平臺（已在地完整典藏）。`;
    $("#modalPdfFrame").src = `${res.pdfPath}#view=FitH`;
    $("#readerModal").hidden = false;
    document.body.style.overflow = "hidden";
  }

  function openVideoModal(videoId, title, url) {
    $("#videoModalTitle").textContent = title;
    $("#videoModalFrame").src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`;
    $("#videoModalYoutube").href = url || `https://www.youtube.com/watch?v=${videoId}`;
    $("#videoModal").hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeAllModals() {
    if (!$("#readerModal").hidden) {
      $("#readerModal").hidden = true;
      $("#modalPdfFrame").src = "about:blank";
    }
    if (!$("#videoModal").hidden) {
      $("#videoModal").hidden = true;
      $("#videoModalFrame").src = "about:blank";
    }
    document.body.style.overflow = "";
  }

  function bindInteractions() {
    // Resource quick category pills
    if ($("#lessonFilters")) {
      $("#lessonFilters").addEventListener("click", (e) => {
        const btn = e.target.closest("[data-cat]");
        if (!btn) return;
        state.lessonCategory = btn.dataset.cat;
        $$("#lessonFilters .pill").forEach((p) => p.classList.toggle("active", p === btn));
        renderResources();
      });
    }

    // Collapsible advanced multi-dimensional filter drawer
    const advBtn = $("#toggleAdvancedFiltersBtn");
    const advDrawer = $("#advancedFiltersDrawer");
    if (advBtn && advDrawer) {
      advBtn.addEventListener("click", () => {
        const willOpen = advDrawer.hidden;
        advDrawer.hidden = !willOpen;
        advBtn.setAttribute("aria-expanded", String(willOpen));
        advBtn.textContent = willOpen ? "收合進階篩選 ▴" : "進階多維度篩選 ▾";
      });
    }

    if ($("#resetAdvancedFiltersBtn")) {
      $("#resetAdvancedFiltersBtn").addEventListener("click", () => {
        Object.keys(state.advancedFacets).forEach((k) => {
          state.advancedFacets[k] = "";
        });
        $$("#advancedFacetsGrid select").forEach((s) => {
          s.value = "";
        });
        state.lessonCategory = "all";
        state.lessonQuery = "";
        if ($("#lessonSearch")) $("#lessonSearch").value = "";
        $$("#lessonFilters .pill").forEach((p) => p.classList.toggle("active", p.dataset.cat === "all"));
        renderResources();
      });
    }

    if ($("#lessonSearch")) {
      $("#lessonSearch").addEventListener("input", (e) => {
        state.lessonQuery = e.target.value;
        renderResources();
      });
    }

    if ($("#lessonSort")) {
      $("#lessonSort").addEventListener("change", (e) => {
        state.lessonSort = e.target.value;
        renderResources();
      });
    }

    // Delegated clicks for PDF resource preview & Video playback
    document.addEventListener("click", (e) => {
      const resBtn = e.target.closest("[data-open-resource]");
      if (resBtn) {
        const found = getAllResources().find((r) => r.id === resBtn.dataset.openResource);
        if (found) openResourceModal(found);
        return;
      }

      const videoTrigger = e.target.closest("[data-play-video]");
      if (videoTrigger) {
        openVideoModal(
          videoTrigger.dataset.playVideo,
          videoTrigger.dataset.videoTitle,
          videoTrigger.dataset.videoUrl
        );
      }
    });

    // Rhythm tab switcher
    $$(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.tab;
        $$(".tab-btn").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });
        if ($("#panelEvents")) $("#panelEvents").hidden = target !== "events";
        if ($("#panelLectures")) $("#panelLectures").hidden = target !== "lectures";
      });
    });

    // Event category & unified topic filters
    if ($("#eventFilters")) {
      $("#eventFilters").addEventListener("click", (e) => {
        const chip = e.target.closest("[data-ecat]");
        if (!chip) return;
        state.eventCategory = chip.dataset.ecat;
        $$("#eventFilters .chip").forEach((c) => c.classList.toggle("active", c === chip));
        renderEvents();
      });
    }

    if ($("#eventTopicFilters")) {
      $("#eventTopicFilters").addEventListener("click", (e) => {
        const chip = e.target.closest("[data-etopic]");
        if (!chip) return;
        state.eventTopic = chip.dataset.etopic;
        $$("#eventTopicFilters .topic-chip").forEach((c) => c.classList.toggle("active", c === chip));
        renderEvents();
      });
    }

    // Lecture year, topic & search filters
    if ($("#lectureYearFilters")) {
      $("#lectureYearFilters").addEventListener("click", (e) => {
        const chip = e.target.closest("[data-lyear]");
        if (!chip) return;
        state.lectureYear = chip.dataset.lyear;
        $$("#lectureYearFilters .chip").forEach((c) => c.classList.toggle("active", c === chip));
        renderLectures();
      });
    }

    if ($("#lectureTopicFilters")) {
      $("#lectureTopicFilters").addEventListener("click", (e) => {
        const chip = e.target.closest("[data-ltopic]");
        if (!chip) return;
        state.lectureTopic = chip.dataset.ltopic;
        $$("#lectureTopicFilters .topic-chip").forEach((c) => c.classList.toggle("active", c === chip));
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
    $("#modalClose")?.addEventListener("click", closeAllModals);
    $("#videoModalClose")?.addEventListener("click", closeAllModals);
    $("#readerModal")?.addEventListener("click", (e) => {
      if (e.target.id === "readerModal") closeAllModals();
    });
    $("#videoModal")?.addEventListener("click", (e) => {
      if (e.target.id === "videoModal") closeAllModals();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAllModals();
    });

    // Mobile nav menu
    const navToggle = $("#navToggle");
    const navMenu = $("#navMenu");
    if (navToggle && navMenu) {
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
    }

    // Scroll progress bar + sticky shadow + floating site-map button + active nav link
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
        if (progressEl) progressEl.style.width = max > 0 ? `${Math.min(100, (y / max) * 100)}%` : "0%";
        if (navBar) navBar.classList.toggle("scrolled", y > 40);
        if (floatingMapBtn) floatingMapBtn.classList.toggle("is-shown", y > 680);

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
  }

  async function init() {
    await loadData();
    if (!DATA) return;
    renderProfileAndStats(DATA);
    renderCourses(DATA.courses);
    renderInteractiveLabs(DATA.interactiveLabs);
    const allRes = getAllResources();
    updateResourceCounts(allRes);
    buildAdvancedFacets(allRes);
    renderResources();
    renderSelWorkshops(DATA.selWorkshops);
    renderEvents();
    renderLectures();
    renderPublications(DATA.publications);
    renderTeachingLab(DATA.teachingLabTopics);
    renderFieldNotes(DATA.fieldNotes);
    renderTimbre(DATA);
    bindInteractions();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
