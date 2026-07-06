(function(){
  "use strict";

  const CAT_COLORS = {
    CC:   getCss('--cat-CC'),
    AECC: getCss('--cat-AECC'),
    SEC:  getCss('--cat-SEC'),
    GE:   getCss('--cat-GE'),
    DSE:  getCss('--cat-DSE'),
  };

  function getCss(varName){
    return getComputedStyle(document.documentElement).getPropertyValue(varName).trim() || '#7a2331';
  }

  const data = window.SYLLABUS;
  let activeSemIndex = 0;
  let semChartInstance = null;

  // ---------- hero + mission + POs ----------
  function renderIntro(){
    document.getElementById('visionCopy').textContent = data.program.vision;
    document.getElementById('visionText').textContent = data.program.vision;
    document.getElementById('missionText').textContent = data.program.mission;

    const totalCredits = data.semesters.reduce((a,s)=>a+s.totals.credit,0);
    const totalCourses = data.semesters.reduce((a,s)=>a+s.courses.length,0);

    const specs = [
      { num: data.semesters.length, label: 'Collections (Semesters)' },
      { num: totalCourses, label: 'Courses' },
      { num: totalCredits, label: 'Total Credits' },
      { num: data.programOutcomes.length, label: 'Programme Outcomes' },
    ];
    const specWrap = document.getElementById('heroSpec');
    specWrap.innerHTML = specs.map(s => `
      <div class="spec-chip">
        <span class="spec-num">${s.num}</span>
        <span class="spec-label">${s.label}</span>
      </div>
    `).join('');
  }

  function renderOutcomes(){
    const grid = document.getElementById('poGrid');
    grid.innerHTML = data.programOutcomes.map(po => `
      <div class="po-card">
        <span class="po-code">${po.code}</span>
        <h3 class="po-title">${po.title}</h3>
        <p class="po-desc">${po.desc}</p>
      </div>
    `).join('');
  }

  // ---------- rack + semester panel ----------
  function renderRack(){
    const rack = document.getElementById('rack');
    rack.innerHTML = data.semesters.map((s, i) => `
      <button class="rack-tab ${i===activeSemIndex ? 'is-active':''}" data-idx="${i}" role="tab" aria-selected="${i===activeSemIndex}">
        Collection ${s.roman} <span class="yr">Y${s.year}</span>
      </button>
    `).join('');
    rack.querySelectorAll('.rack-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        activeSemIndex = parseInt(btn.dataset.idx, 10);
        renderRack();
        renderSemesterPanel();
      });
    });
  }

  function categoryBreakdown(sem){
    const totals = {};
    sem.courses.forEach(c => { totals[c.category] = (totals[c.category]||0) + c.credit; });
    return totals;
  }

  function renderSemesterPanel(){
    const sem = data.semesters[activeSemIndex];
    document.getElementById('semKicker').textContent = `Year ${sem.year} \u2014 ${sem.courses.length} courses`;
    document.getElementById('semTitle').textContent = `Collection ${sem.roman}`;

    document.getElementById('semStats').innerHTML = `
      <div class="stat"><b>${sem.totals.L}</b><span>Lecture hrs</span></div>
      <div class="stat"><b>${sem.totals.T}</b><span>Tutorial hrs</span></div>
      <div class="stat"><b>${sem.totals.P}</b><span>Practical hrs</span></div>
      <div class="stat"><b>${sem.totals.credit}</b><span>Credits</span></div>
    `;

    // course list
    const list = document.getElementById('courseList');
    list.innerHTML = sem.courses.map((c, ci) => `
      <li>
        <button class="course-card" data-sem="${activeSemIndex}" data-course="${ci}" style="border-left-color:${CAT_COLORS[c.category] || '#211d1a'}">
          <span class="course-code">${c.code}</span>
          <span class="course-name">${c.title}</span>
          <span class="course-tags">
            <span class="cat-pill" style="background:${CAT_COLORS[c.category] || '#211d1a'}">${c.category}</span>
            <span class="credit-pill">${c.credit} cr</span>
          </span>
        </button>
      </li>
    `).join('');
    list.querySelectorAll('.course-card').forEach(btn => {
      btn.addEventListener('click', () => openDrawer(sem, sem.courses[parseInt(btn.dataset.course,10)]));
    });

    renderSemChart(sem);
  }

  function renderSemChart(sem){
    const breakdown = categoryBreakdown(sem);
    const labels = Object.keys(breakdown);
    const values = labels.map(l => breakdown[l]);
    const colors = labels.map(l => CAT_COLORS[l] || '#999');

    const ctx = document.getElementById('semChart').getContext('2d');
    if (semChartInstance) semChartInstance.destroy();
    semChartInstance = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: labels.map(l => `${l} \u2014 ${data.categoryLegend[l] || ''}`),
        datasets: [{ data: values, backgroundColor: colors, borderColor: '#f8f3e7', borderWidth: 3 }]
      },
      options: {
        responsive: true,
        cutout: '62%',
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (item) => `${item.label}: ${item.parsed} credits`
            }
          }
        }
      }
    });

    const legend = document.getElementById('semLegend');
    legend.innerHTML = labels.map((l, i) => `
      <span class="legend-item">
        <span class="legend-dot" style="background:${colors[i]}"></span>
        ${l} (${data.categoryLegend[l] || ''}) &middot; ${values[i]} cr
      </span>
    `).join('');
  }

  // ---------- drawer ----------
  function openDrawer(sem, course){
    document.getElementById('drawerCode').textContent = `${course.code} \u00b7 Collection ${sem.roman}`;
    document.getElementById('drawerTitle').textContent = course.title;
    document.getElementById('drawerMeta').innerHTML = `
      <span class="cat-pill" style="background:${CAT_COLORS[course.category] || '#211d1a'}">${course.category}</span>
      <span class="credit-pill">${course.credit} credits</span>
      <span class="credit-pill">L-T-P ${course.L}-${course.T}-${course.P}</span>
    `;

    setBlock('drawerPrereqBlock', 'drawerPrereq', course.prerequisite);
    setBlock('drawerObjBlock', 'drawerObjectives', course.objectives);
    setBlock('drawerOutBlock', 'drawerOutcomes', course.outcomes);

    const unitsBlock = document.getElementById('drawerUnitsBlock');
    const unitsWrap = document.getElementById('drawerUnits');
    if (course.units && course.units.length){
      unitsBlock.style.display = '';
      unitsWrap.innerHTML = course.units.map((u, i) => {
        const parts = u.split('\n');
        const heading = parts[0];
        const body = parts.slice(1).join('\n').trim();
        return `
          <div class="unit-item">
            <button class="unit-head" data-i="${i}">${heading}</button>
            <div class="unit-body">${body || heading}</div>
          </div>
        `;
      }).join('');
      unitsWrap.querySelectorAll('.unit-head').forEach(h => {
        h.addEventListener('click', () => h.parentElement.classList.toggle('is-open'));
      });
    } else {
      unitsBlock.style.display = 'none';
    }

    document.getElementById('drawer').classList.add('is-open');
    document.getElementById('drawer').setAttribute('aria-hidden', 'false');
  }

  function setBlock(blockId, textId, value){
    const block = document.getElementById(blockId);
    const el = document.getElementById(textId);
    if (value && value.trim()){
      block.style.display = '';
      el.textContent = value;
    } else {
      block.style.display = 'none';
    }
  }

  function closeDrawer(){
    document.getElementById('drawer').classList.remove('is-open');
    document.getElementById('drawer').setAttribute('aria-hidden', 'true');
  }

  // ---------- dashboard ----------
  function renderDashboard(){
    const labels = data.semesters.map(s => `Sem ${s.roman}`);
    const credits = data.semesters.map(s => s.totals.credit);

    new Chart(document.getElementById('creditsBarChart').getContext('2d'), {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Credits',
          data: credits,
          backgroundColor: getCss('--wine'),
          borderRadius: 3,
          maxBarThickness: 46
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display:false } },
        scales: {
          y: { beginAtZero:true, grid: { color: 'rgba(33,29,26,0.08)' } },
          x: { grid: { display:false } }
        }
      }
    });

    const catTotals = {};
    data.semesters.forEach(s => s.courses.forEach(c => {
      catTotals[c.category] = (catTotals[c.category]||0) + c.credit;
    }));
    const catLabels = Object.keys(catTotals);

    new Chart(document.getElementById('categoryDonutChart').getContext('2d'), {
      type: 'doughnut',
      data: {
        labels: catLabels.map(l => `${l} (${data.categoryLegend[l]})`),
        datasets: [{
          data: catLabels.map(l => catTotals[l]),
          backgroundColor: catLabels.map(l => CAT_COLORS[l] || '#999'),
          borderColor: '#f8f3e7',
          borderWidth: 3
        }]
      },
      options: {
        responsive: true,
        cutout: '55%',
        plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } } }
      }
    });

    const lectureHours = data.semesters.map(s => s.totals.L + s.totals.T);
    const practicalHours = data.semesters.map(s => s.totals.P);

    new Chart(document.getElementById('hoursChart').getContext('2d'), {
      type: 'bar',
      data: {
        labels,
        datasets: [
          { label: 'Lecture + Tutorial', data: lectureHours, backgroundColor: getCss('--steel'), stack: 's', borderRadius: 3 },
          { label: 'Practical', data: practicalHours, backgroundColor: getCss('--gold'), stack: 's', borderRadius: 3 },
        ]
      },
      options: {
        responsive: true,
        plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } } },
        scales: {
          y: { beginAtZero:true, stacked:true, grid: { color: 'rgba(33,29,26,0.08)' } },
          x: { stacked:true, grid: { display:false } }
        }
      }
    });

    const totalCredits = data.semesters.reduce((a,s)=>a+s.totals.credit,0);
    const totalCourses = data.semesters.reduce((a,s)=>a+s.courses.length,0);
    document.getElementById('totalCreditsNumber').textContent = totalCredits;
    document.getElementById('totalCoursesNumber').textContent = totalCourses;
  }

  // ---------- tape measure scroll progress ----------
  function initScrollTape(){
    const fill = document.getElementById('tapeFill');
    function update(){
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
      fill.style.width = pct + '%';
    }
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  // ---------- init ----------
  document.addEventListener('DOMContentLoaded', () => {
    renderIntro();
    renderOutcomes();
    renderRack();
    renderSemesterPanel();
    renderDashboard();
    initScrollTape();

    document.getElementById('drawerClose').addEventListener('click', closeDrawer);
    document.getElementById('drawerBackdrop').addEventListener('click', closeDrawer);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });
  });
})();
