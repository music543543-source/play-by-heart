(() => {
  "use strict";

  let DATA = window.PORTFOLIO_DATA || null;
  const $ = (sel, root = document) => root.querySelector(sel);

  function escapeHtml(str = "") {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  const EN_COURSE_SUMMARIES = {
    "beyond-the-staff": {
      badge: "Grade 10 · Concept-Based Inquiry · Music and Culture",
      title: "Beyond the Staff: Exploring Negotiation and Standards through Nine Musical Notation Systems",
      meta: "Grade 10 Arts & Life (Music Application) · Open Lesson Oct 2025 / Public Lesson Plan Jul 2026",
      desc: "Students compare nine musical notation systems, establish shared criteria through Diamond Ranking, and negotiate their decisions using evidence. Speaking tokens and process observers make group dynamics visible, allowing students to explore how cultural standards are constructed while practising social and emotional competencies."
    },
    "deep-sea-echoes": {
      badge: "Interdisciplinary · Musical Analysis · AI Creation",
      title: "Echoes of the Deep (Interdisciplinary Marine Sustainability & AI Music Module)",
      meta: "Grade 10 · 8 Subjects / 11 Teachers Co-Design · Observed by Principals from Singapore, Australia & Malaysia (Dec 2026)",
      desc: "Centered on the concept of Transformation, students analyze whale vocalizations through five musical elements using a custom web inquiry lab before translating findings into Suno AI prompts and aesthetic critiques."
    },
    "sound-lab-20th": {
      badge: "CLIL Bilingual · Concept-Based Inquiry",
      title: "The 20th-Century Sound Laboratory (CLIL Bilingual Open Lesson)",
      meta: "Grade 11 · 100-Min Co-Taught CLIL Module (CEFR B1) · Music 90% / Individual English Writing 10%",
      desc: "Exploring eight 20th-century musical islands across five innovation dimensions, students combine expert groups, Jigsaw inquiry, bilingual classification with musical evidence, and a group sound performance inspired by John Cage."
    },
    "pop-music-traces": {
      badge: "CBCI · Conceptual Transfer · Aesthetic Decisions · AI Co-Creation",
      title: "Tracing Pop: From Sound Experiments to Single Production",
      meta: "Grade 11 · 4-Lesson Chinese-Medium Music Unit (Extending 20th-Century Sound Concepts)",
      desc: "Centered on the concept of Relationship, students trace 20th-century musique concrète, electronic, and minimalist techniques into contemporary pop, complete an A&R simulation for a virtual artist, and translate musical evidence into Suno production drafts."
    },
    "texture-relationships": {
      badge: "CBCI · IB MYP · Semester-Long Inquiry · SEL Integration",
      title: "Playing Relationships: From Musical Texture to Human Connection",
      meta: "Grade 10 Semester-Long Concept Course (~14 Weeks, including Apr 2026 Open Lesson)",
      desc: "Progressing from visual texture mapping and historical Jigsaw inquiry to student-negotiated arrangements and live acoustic ensemble performance, students experience listening, collaboration, and reflection as integral parts of musical learning."
    },
    "heartstrings-resonance": {
      badge: "Interdisciplinary · Differentiation · DOK / Cognitive Rigor · SEL",
      title: "When Heartstrings Resonate (Domestic Open Lesson & Taiwan–Philippines Extension)",
      meta: "High School Music & Arts-and-Life · Domestic Open Lesson (Apr 2025) & Full-English Exchange Extension (May 2025)",
      desc: "Connecting seismic wave sonification with Mood Meter reflection and a Think-Tac-Toe Cognitive Rigor (Bloom × DOK 1–4) differentiated grid; later adapted into a full-English Taiwan–Philippines exchange version incorporating Suno AI and NFC keepsake cards."
    }
  };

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

  function render() {
    if (!DATA || !DATA.profile || !DATA.profile.englishProfile) return;
    const ep = DATA.profile.englishProfile;

    $("#enName").textContent = ep.name;
    $("#enRoles").innerHTML = (ep.roles || []).map((r) => `<li>${escapeHtml(r)}</li>`).join("");
    $("#enSummary").textContent = ep.summary;
    $("#enEducation").innerHTML = (ep.education || []).map((e) => `<li>${escapeHtml(e)}</li>`).join("");

    // Live SSOT metrics synchronized with Chinese site
    $("#enMetrics").innerHTML = `
      <div class="metric-item"><dt>Public Lesson PDFs</dt><dd><span class="metric-num">${(DATA.lessons || []).length}</span></dd></div>
      <div class="metric-item"><dt>Invited Talks (2024–2026)</dt><dd><span class="metric-num">${(DATA.lectures || []).length}</span></dd></div>
      <div class="metric-item"><dt>Case Studies &amp; Web Labs</dt><dd><span class="metric-num">${(DATA.courses || []).length}</span><span class="metric-unit"> / ${(DATA.interactiveLabs || []).length}</span></dd></div>
    `;

    $("#enPhilosophyList").innerHTML = (ep.philosophy || []).map((p) => `<li>${escapeHtml(p)}</li>`).join("");
    $("#enExpertiseList").innerHTML = (ep.expertise || []).map((x) => `<li>${escapeHtml(x)}</li>`).join("");
    $("#enHonorsList").innerHTML = (ep.honors || []).map((h) => `<li>${escapeHtml(h)}</li>`).join("");

    // Render featured courses referencing live SSOT courses
    const ids = ep.featuredCourseIds || [];
    $("#enCoursesGrid").innerHTML = ids
      .map((cid) => {
        const course = (DATA.courses || []).find((c) => c.id === cid);
        const enCopy = EN_COURSE_SUMMARIES[cid];
        if (!course || !enCopy) return "";
        const lab = course.interactiveLabId
          ? (DATA.interactiveLabs || []).find((l) => l.id === course.interactiveLabId)
          : null;
        return `
          <article class="case-panel en-course-card">
            <span class="badge-editorial">${escapeHtml(enCopy.badge)}</span>
            <h3>${escapeHtml(enCopy.title)}</h3>
            <p class="en-course-meta">${escapeHtml(enCopy.meta)}</p>
            <p>${escapeHtml(enCopy.desc)}</p>
            <div class="case-res-actions" style="margin-top:0.85rem;">
              <a class="btn btn-outline btn-sm" href="course.html?id=${encodeURIComponent(course.id)}">Case Study (ZH) →</a>
              ${lab ? `<a class="btn btn-primary btn-sm" href="${escapeHtml(lab.url)}" target="_blank" rel="noopener noreferrer">Open Web Lab ↗</a>` : ""}
            </div>
          </article>`;
      })
      .join("");

    // Publications synced from SSOT
    $("#enPubsList").innerHTML = (DATA.publications || [])
      .map(
        (p) =>
          `<li><strong>${escapeHtml(p.year)}</strong> — ${escapeHtml(p.venue)}：${escapeHtml(p.title)} <span style="color:var(--ink-muted);">(${escapeHtml(p.pubStatus || "")})</span></li>`
      )
      .join("");

    if (DATA.profile.email) {
      $("#enEmailLink").href = `mailto:${DATA.profile.email}`;
      $("#enEmailLink").textContent = DATA.profile.email;
    }
  }

  async function init() {
    await loadData();
    render();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
