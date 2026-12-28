(() => {
  "use strict";

  let DATA = window.PORTFOLIO_DATA || null;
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

  async function loadData() {
    if (window.location.protocol !== "file:") {
      try {
        const res = await fetch("data/portfolio.json?v=20261228j", { cache: "no-cache" });
        if (res.ok) {
          DATA = await res.json();
          return DATA;
        }
      } catch (e) {
        // Fallback to window.PORTFOLIO_DATA
      }
    }
    return DATA;
  }

  function openLessonModal(lesson) {
    $("#modalEyebrow").textContent = `LESSON NO. ${lesson.number} · ${lesson.primaryCategory}`;
    $("#modalTitle").textContent = lesson.title;
    $("#modalMetaList").innerHTML = `
      <div><strong>發布日期：</strong>${escapeHtml(lesson.date)}</div>
      <div><strong>適用年段：</strong>${escapeHtml((lesson.grades || []).join("、"))}｜${escapeHtml(lesson.subject)}</div>
      <div><strong>資源類型：</strong>${escapeHtml(lesson.type)}（${escapeHtml(lesson.courseFunction || "課程")}）</div>
      <div><strong>授權方式：</strong>${escapeHtml(lesson.license || "依原檔案標示")}</div>
      <div><strong>檔案大小：</strong>${formatSize(lesson.fileSizeKB)}</div>`;
    $("#modalSummary").textContent = lesson.summary;
    $("#modalTags").innerHTML = (lesson.keywords || [])
      .map((k) => `<span class="tag-chip">#${escapeHtml(k)}</span>`)
      .join("");
    $("#modalDownloadBtn").href = lesson.pdfPath;
    $("#modalDownloadBtn").setAttribute("download", lesson.downloadName || "lesson.pdf");
    $("#modalOpenTabBtn").href = lesson.pdfPath;
    $("#modalPdfFrame").src = `${lesson.pdfPath}#view=FitH`;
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

  function renderCase(course) {
    document.title = `${course.title}｜慧玩音樂・PLAY BY HEART`;
    $("#crumbCurrent").textContent = course.title;

    const cs = course.caseStudy || {};
    const lab = course.interactiveLabId
      ? (DATA.interactiveLabs || []).find((l) => l.id === course.interactiveLabId)
      : null;
    const lesson = course.lessonId
      ? (DATA.lessons || []).find((l) => l.id === course.lessonId)
      : null;
    const video = course.videoId
      ? (DATA.showcaseVideos || []).find((v) => v.id === course.videoId)
      : null;
    const linkedEvents = (DATA.events || []).filter((e) => e.courseId === course.id);
    const linkedNotes = (DATA.fieldNotes || []).filter((n) => n.courseId === course.id);
    const linkedPubs = (DATA.publications || []).filter((p) => p.courseId === course.id);
    const relatedCourses = (course.relatedCourseIds || [])
      .map((rid) => (DATA.courses || []).find((c) => c.id === rid))
      .filter(Boolean);

    const blocks = [];

    // 1. Background & Design Motivation
    if (cs.background) {
      blocks.push(`
        <section class="case-block">
          <div class="case-block-head">
            <span class="case-sec-kicker">01 · CONTEXT &amp; MOTIVATION</span>
            <h2>課程背景與設計動機</h2>
          </div>
          <div class="case-two-col">
            <div class="case-panel">
              <h3>課程脈絡與授課對象</h3>
              <p>${formatText(cs.background.context)}</p>
            </div>
            <div class="case-panel">
              <h3>想回應的學習問題</h3>
              <p>${formatText(cs.background.motivation)}</p>
            </div>
          </div>
        </section>`);
    }

    // 2. Disciplinary Learning & Core Concepts
    if (cs.concepts) {
      blocks.push(`
        <section class="case-block">
          <div class="case-block-head">
            <span class="case-sec-kicker">02 · DISCIPLINARY CORE</span>
            <h2>學科學習與核心概念</h2>
          </div>
          <div class="case-concept-banner">
            <span class="mini-label" style="margin:0;">核心概念 · CORE CONCEPT</span>
            <p class="case-core-term">${formatText(cs.concepts.coreConcept)}</p>
            <p class="case-music-content"><strong>主要音樂／藝術學習內容：</strong>${formatText(cs.concepts.musicContent)}</p>
          </div>
          <div class="case-two-col" style="margin-top:1.1rem;">
            <div class="case-panel">
              <h3>核心探究問題</h3>
              <ul class="case-list">
                ${(cs.concepts.guidingQuestions || []).map((q) => `<li>${formatText(q)}</li>`).join("")}
              </ul>
            </div>
            <div class="case-panel">
              <h3>學習目標</h3>
              <ul class="case-list">
                ${(cs.concepts.objectives || []).map((o) => `<li>${formatText(o)}</li>`).join("")}
              </ul>
            </div>
          </div>
          ${
            cs.designHighlight
              ? `<div class="case-design-highlight">
                  <span class="mini-label" style="margin:0;">${escapeHtml(cs.designHighlight.kicker || "DESIGN INSIGHT")}</span>
                  <p class="case-highlight-quote">${formatText(cs.designHighlight.quote)}</p>
                  <p class="case-highlight-body">${formatText(cs.designHighlight.body)}</p>
                </div>`
              : ""
          }
        </section>`);
    }

    // 3. Teaching Flow Timeline
    if (Array.isArray(cs.flow) && cs.flow.length > 0) {
      blocks.push(`
        <section class="case-block">
          <div class="case-block-head">
            <span class="case-sec-kicker">03 · LEARNING FLOW</span>
            <h2>課程設計與教學流程</h2>
          </div>
          <ol class="case-flow-list">
            ${cs.flow
              .map(
                (f, idx) => `
              <li class="case-flow-step">
                <span class="case-flow-num">${String(idx + 1).padStart(2, "0")}</span>
                <div class="case-flow-body">
                  <h3>${formatText(f.step)}</h3>
                  <p>${formatText(f.detail)}</p>
                </div>
              </li>`
              )
              .join("")}
          </ol>
        </section>`);
    }

    // 4. Tech & AI Purpose
    if (cs.techAi) {
      blocks.push(`
        <section class="case-block">
          <div class="case-block-head">
            <span class="case-sec-kicker">04 · DIGITAL &amp; AI PEDAGOGY</span>
            <h2>數位科技與 AI 的教學運用</h2>
          </div>
          <div class="case-panel">
            <div class="keyword-tags" style="margin-bottom:0.85rem;">
              ${(cs.techAi.tools || []).map((t) => `<span class="badge-editorial badge-sage">${escapeHtml(t)}</span>`).join("")}
            </div>
            <p><strong>為什麼使用與如何支持學習：</strong>${formatText(cs.techAi.purpose)}</p>
            <p style="margin-top:0.65rem;"><strong>如何避免工具取代思考：</strong>${formatText(cs.techAi.safeguard)}</p>
          </div>
        </section>`);
    }

    // 5. Learning Evidence (preserve deep-sea-echoes original behavior untouched; render structured evidence & metrics for all others)
    if (cs.evidence) {
      if (course.id === "deep-sea-echoes") {
        blocks.push(`
          <section class="case-block">
            <div class="case-block-head">
              <span class="case-sec-kicker">05 · LEARNING EVIDENCE</span>
              <h2>學生學習證據與現有紀錄</h2>
            </div>
            <div class="case-panel">
              <ul class="case-list">
                ${(cs.evidence.verified || []).map((v) => `<li>${formatText(v)}</li>`).join("")}
              </ul>
              ${
                cs.evidence.pending
                  ? `<p class="case-pending-note">${formatText(cs.evidence.pending)}</p>`
                  : ""
              }
            </div>
          </section>`);
      } else {
        const ev = Array.isArray(cs.evidence) ? cs.evidence[0] || {} : cs.evidence;
        const assessmentItems = Array.isArray(ev.assessmentDesign) ? ev.assessmentDesign : [];
        const verifiedItems = Array.isArray(ev.verified) ? ev.verified : [];
        const mb = ev.metricsBlock || null;

        const metricsHtml = mb
          ? `<div class="case-evidence-metrics">
              <div class="ev-metrics-head">
                <div>
                  <span class="mini-label" style="margin:0;">STUDENT LEARNING EVIDENCE · 公開教案學習成果分析</span>
                  <h3 class="ev-metrics-title">${formatText(mb.heading)}</h3>
                </div>
                <span class="ev-sample-pill">${escapeHtml(mb.sampleLabel)}</span>
              </div>
              <div class="ev-bars-list">
                ${(mb.items || [])
                  .map(
                    (it, idx) => `
                  <div class="ev-bar-row">
                    <div class="ev-bar-meta">
                      <span class="ev-bar-label">${formatText(it.label)}</span>
                      <span class="ev-bar-pct">${escapeHtml(it.pct)}</span>
                    </div>
                    <div class="ev-bar-track" aria-hidden="true">
                      <div class="ev-bar-fill ev-bar-tone-${idx % 3}" style="width:${Number(it.width) || 0}%;"></div>
                    </div>
                  </div>`
                  )
                  .join("")}
              </div>
              ${mb.interpretation ? `<p class="ev-interpretation">${formatText(mb.interpretation)}</p>` : ""}
              ${mb.source ? `<p class="ev-source"><strong>資料來源：</strong>${formatText(mb.source)}</p>` : ""}
              ${
                Array.isArray(mb.caveats) && mb.caveats.length
                  ? `<div class="ev-caveats">
                      <span class="ev-caveats-title">資料解讀說明</span>
                      <ul>
                        ${mb.caveats.map((c) => `<li>${formatText(c)}</li>`).join("")}
                      </ul>
                    </div>`
                  : ""
              }
            </div>`
          : "";

        blocks.push(`
          <section class="case-block">
            <div class="case-block-head">
              <span class="case-sec-kicker">05 · ASSESSMENT &amp; EVIDENCE</span>
              <h2>學習評量設計與學習證據</h2>
            </div>
            ${metricsHtml}
            ${
              assessmentItems.length || verifiedItems.length
                ? `<div class="${assessmentItems.length && verifiedItems.length ? "case-two-col" : ""}" style="${mb ? "margin-top:1.1rem;" : ""}">
                    ${
                      assessmentItems.length
                        ? `<div class="case-panel">
                            <h3>學習評量與任務設計</h3>
                            <ul class="case-list">
                              ${assessmentItems.map((a) => `<li>${formatText(a)}</li>`).join("")}
                            </ul>
                          </div>`
                        : ""
                    }
                    ${
                      verifiedItems.length
                        ? `<div class="case-panel">
                            <h3>已公開之課程與教學紀錄</h3>
                            <ul class="case-list">
                              ${verifiedItems.map((v) => `<li>${formatText(v)}</li>`).join("")}
                            </ul>
                          </div>`
                        : ""
                    }
                  </div>`
                : ""
            }
          </section>`);
      }
    }

    // 6. Reflection (Plan vs Reality)
    if (cs.reflection) {
      blocks.push(`
        <section class="case-block">
          <div class="case-block-head">
            <span class="case-sec-kicker">06 · REFLECTION &amp; ITERATION</span>
            <h2>教學反思與後續調整</h2>
          </div>
          <div class="case-two-col">
            <div class="case-panel">
              <h3>實際實施觀察與設計對照</h3>
              <p>${formatText(cs.reflection.realityVsPlan)}</p>
            </div>
            <div class="case-panel">
              <h3>後續課程發展方向</h3>
              <p>${formatText(cs.reflection.nextStep)}</p>
            </div>
          </div>
        </section>`);
    }

    // 7. Related Teaching Resources (linked from SSOT)
    if (lesson || lab || video) {
      blocks.push(`
        <section class="case-block">
          <div class="case-block-head">
            <span class="case-sec-kicker">07 · TEACHING RESOURCES</span>
            <h2>相關教學資源</h2>
          </div>
          <div class="case-resources-grid">
            ${
              lesson
                ? `<div class="case-res-card">
                    <span class="badge-editorial">公開教案 PDF · NO. ${escapeHtml(lesson.number)}</span>
                    <h3>${formatText(lesson.title)}</h3>
                    ${
                      course.compactLessonResource
                        ? `<p class="case-res-meta">${escapeHtml((lesson.grades || []).join("、"))}｜${escapeHtml(lesson.subject)}｜${escapeHtml(lesson.resourceType || lesson.type)}｜發布日期 ${escapeHtml(lesson.date)}</p>`
                        : `<p>${formatText(lesson.summary)}</p>`
                    }
                    <p class="case-res-license">授權：${escapeHtml(lesson.license)}</p>
                    <div class="case-res-actions">
                      <button type="button" class="btn btn-primary btn-sm" id="openLinkedLessonBtn">站內預覽全文</button>
                      <a class="btn btn-outline btn-sm" href="${escapeHtml(lesson.pdfPath)}" download="${escapeHtml(lesson.downloadName)}">下載 PDF（${formatSize(lesson.fileSizeKB)}）</a>
                    </div>
                  </div>`
                : ""
            }
            ${
              lab
                ? `<div class="case-res-card">
                    <span class="badge-editorial badge-sage">互動數位教材實驗室</span>
                    <h3>${formatText(lab.title)}</h3>
                    <p><strong>適用學習內容：</strong>${formatText(lab.learningFocus)}</p>
                    <p>${formatText(lab.studentTask)}</p>
                    <div class="case-res-actions">
                      <a class="btn btn-primary btn-sm" href="${escapeHtml(lab.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(lab.cta || "開啟教材")} ↗</a>
                    </div>
                  </div>`
                : ""
            }
            ${
              video
                ? `<div class="case-res-card">
                    <span class="badge-editorial badge-ochre">課堂實錄影音</span>
                    <h3>${formatText(video.title)}</h3>
                    <p>${formatText(video.note)}</p>
                    <div class="case-res-actions">
                      <button type="button" class="btn btn-primary btn-sm" id="openLinkedVideoBtn">站內觀看影片</button>
                      <a class="btn btn-outline btn-sm" href="${escapeHtml(video.url)}" target="_blank" rel="noopener noreferrer">前往 YouTube ↗</a>
                    </div>
                  </div>`
                : ""
            }
          </div>
        </section>`);
    }

    // 8. Public Records & Cross-section Links (Rhythm / Harmony)
    const hasPublicRecords =
      (cs.publicRecords && cs.publicRecords.length > 0) ||
      linkedEvents.length > 0 ||
      linkedNotes.length > 0 ||
      linkedPubs.length > 0;

    if (hasPublicRecords) {
      blocks.push(`
        <section class="case-block">
          <div class="case-block-head">
            <span class="case-sec-kicker">08 · PUBLIC RECORDS &amp; EXTENSIONS</span>
            <h2>公開觀課、報導與延伸紀錄</h2>
          </div>
          <div class="case-panel">
            ${
              cs.publicRecords && cs.publicRecords.length > 0
                ? `<div class="event-links" style="margin-bottom:1rem;">
                    ${cs.publicRecords
                      .map(
                        (r) =>
                          `<a class="event-link-pill" href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(r.label)} ↗</a>`
                      )
                      .join("")}
                  </div>`
                : ""
            }
            <div class="case-crosslinks">
              ${linkedEvents
                .map((ev) => {
                  const seenUrls = new Set(
                    [
                      video && video.url,
                      lesson && lesson.pdfPath,
                      ...(cs.publicRecords || []).map((r) => r.url)
                    ].filter(Boolean)
                  );
                  const extraEventLinks =
                    course.id === "deep-sea-echoes"
                      ? []
                      : (ev.links || []).filter((lk) => lk && lk.url && !seenUrls.has(lk.url));
                  return `
                    <div class="case-crosslink-row">
                      <a class="case-crosslink-item" href="index.html#rhythm"><span class="badge-editorial badge-sage">節奏・${escapeHtml(ev.category || "推廣紀錄")}</span><span>${escapeHtml(ev.date)}｜${formatText(ev.title)}</span></a>
                      ${
                        extraEventLinks.length
                          ? `<div class="case-crosslink-ext">
                              ${extraEventLinks
                                .map(
                                  (lk) =>
                                    `<a class="event-link-pill" href="${escapeHtml(lk.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(lk.label)} ↗</a>`
                                )
                                .join("")}
                            </div>`
                          : ""
                      }
                    </div>`;
                })
                .join("")}
              ${linkedPubs
                .map(
                  (p) =>
                    `<a class="case-crosslink-item" href="index.html#harmony"><span class="badge-editorial badge-ochre">和聲・正式著作</span><span>${escapeHtml(p.year)}｜${formatText(p.venue)} ${formatText(p.title)}</span></a>`
                )
                .join("")}
              ${linkedNotes
                .map(
                  (n) =>
                    `<a class="case-crosslink-item" href="index.html#harmony"><span class="badge-editorial">和聲・教學隨筆</span><span>${escapeHtml(n.date)}｜${formatText(n.title)}</span></a>`
                )
                .join("")}
            </div>
          </div>
        </section>`);
    }

    // Related Courses Callout
    const relatedHtml = relatedCourses.length
      ? `
      <section class="case-related-box">
        <p class="mini-label" style="margin:0 0 0.45rem;">RELATED COURSES · 課程關聯與延續脈絡</p>
        ${course.relatedNote ? `<p class="case-related-note">${formatText(course.relatedNote)}</p>` : ""}
        <div class="case-related-links">
          ${relatedCourses
            .map(
              (rc) =>
                `<a class="btn btn-outline btn-sm" href="course.html?id=${encodeURIComponent(rc.id)}">延伸閱讀：${formatText(rc.title)} →</a>`
            )
            .join("")}
        </div>
      </section>`
      : "";

    $("#caseRoot").innerHTML = `
      <header class="case-hero">
        <div class="case-hero-meta">
          <span class="badge-editorial">${escapeHtml(course.focusType)}</span>
          <span class="case-hero-date">${escapeHtml(course.date)}</span>
        </div>
        <h1 class="case-hero-title">${formatText(course.title)}</h1>
        <p class="case-hero-sub">${formatText(course.subtitle)}</p>
        <p class="case-hero-audience"><strong>授課對象與脈絡：</strong>${formatText(course.audience)}</p>
        <div class="keyword-tags" style="margin-top:0.85rem;">
          ${(course.tags || []).map((t) => `<span class="tag-chip">#${escapeHtml(t)}</span>`).join("")}
        </div>
      </header>
      <div class="case-sections-stack">
        ${blocks.join("")}
      </div>
      ${relatedHtml}
    `;

    if (lesson && $("#openLinkedLessonBtn")) {
      $("#openLinkedLessonBtn").addEventListener("click", () => openLessonModal(lesson));
    }
    if (video && $("#openLinkedVideoBtn")) {
      $("#openLinkedVideoBtn").addEventListener("click", () =>
        openVideoModal(video.id, video.title, video.url)
      );
    }

    // Switcher grid for all courses
    $("#caseSwitcherGrid").innerHTML = (DATA.courses || [])
      .map(
        (c) => `
        <a class="case-switch-card ${c.id === course.id ? "is-current" : ""}" href="course.html?id=${encodeURIComponent(c.id)}">
          <span class="case-switch-type">${escapeHtml(c.focusType)}</span>
          <strong>${formatText(c.title)}</strong>
          <span class="case-switch-date">${escapeHtml(c.date)}</span>
        </a>`
      )
      .join("");
  }

  function bindUi() {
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

    const navToggle = $("#navToggle");
    const navMenu = $("#navMenu");
    if (navToggle && navMenu) {
      navToggle.addEventListener("click", () => {
        const isOpen = navMenu.classList.toggle("open");
        navToggle.setAttribute("aria-expanded", String(isOpen));
      });
    }

    const progressEl = $("#readingProgress");
    const navBar = $(".site-nav");
    window.addEventListener(
      "scroll",
      () => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (progressEl) progressEl.style.width = max > 0 ? `${Math.min(100, (y / max) * 100)}%` : "0%";
        if (navBar) navBar.classList.toggle("scrolled", y > 40);
      },
      { passive: true }
    );
  }

  async function init() {
    await loadData();
    bindUi();
    if (!DATA || !Array.isArray(DATA.courses) || !DATA.courses.length) {
      $("#caseRoot").innerHTML = `<div class="empty-state">找不到課程資料，請返回 <a href="index.html#form">曲式｜不務正樂</a>。</div>`;
      return;
    }
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    const course = DATA.courses.find((c) => c.id === id) || DATA.courses[0];
    renderCase(course);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
