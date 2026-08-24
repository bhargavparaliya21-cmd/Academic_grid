// Academic Assessment Modules Config
const MODULES = [
  { key: 'assignment', name: 'Assignment', max: 20 },
  { key: 'journal', name: 'Journal', max: 25 },
  { key: 'quiz1', name: 'Quiz-1', max: 10 },
  { key: 'quiz2', name: 'Quiz-2', max: 10 },
  { key: 'quiz3', name: 'Quiz-3', max: 10 },
  { key: 'mid', name: 'Mid Sem', max: 50 },
  { key: 'practical', name: 'Practical', max: 50 },
  { key: 'end', name: 'End Sem', max: 100 }
];

// Initial State / Storage Loading
let subjects = JSON.parse(localStorage.getItem('academic_data')) || [
  {
    id: 1,
    code: 'CS301',
    name: 'Database Management Systems',
    credits: 4,
    scores: {
      assignment: 18,
      journal: 22,
      quiz1: 9,
      quiz2: 8,
      quiz3: 9,
      mid: 42,
      practical: 45,
      end: 84
    }
  },
  {
    id: 2,
    code: 'CS302',
    name: 'Operating Systems & Linux',
    credits: 4,
    scores: {
      assignment: 16,
      journal: 20,
      quiz1: 7,
      quiz2: 8,
      quiz3: 6,
      mid: 35,
      practical: 38,
      end: 68
    }
  }
];

const container = document.getElementById('subjectContainer');
const modal = document.getElementById('subjectModal');
const modalForm = document.getElementById('modalForm');
const toast = document.getElementById('toast');

// Render the Application UI
function render() {
  container.innerHTML = '';

  let totalObtained = 0;
  let totalMax = 0;
  let passingCount = 0;

  subjects.forEach((sub, subIdx) => {
    let subTotal = 0;
    let subMax = 0;

    MODULES.forEach(m => {
      const val = sub.scores[m.key] !== undefined ? Number(sub.scores[m.key]) : 0;
      subTotal += val;
      subMax += m.max;
    });

    const subPct = subMax > 0 ? (subTotal / subMax) * 100 : 0;
    if (subPct >= 40) passingCount++;

    totalObtained += subTotal;
    totalMax += subMax;

    const card = document.createElement('div');
    card.className = 'subject-card';
    card.innerHTML = `
      <div class="subject-header">
        <div class="subject-info">
          <span class="badge badge-code">${sub.code}</span>
          <h2>${sub.name}</h2>
          <span class="badge badge-credit">${sub.credits} Credits</span>
        </div>
        <div class="subject-stats">
          <div class="stat-item">Total: <span>${subTotal}/${subMax}</span></div>
          <div class="stat-item">Aggregate: <span>${subPct.toFixed(1)}%</span></div>
          <button class="btn-delete" onclick="deleteSubject(${sub.id})">Delete</button>
        </div>
      </div>
      <div class="matrix-grid">
        ${MODULES.map((m, mIdx) => {
          const score = sub.scores[m.key] !== undefined ? sub.scores[m.key] : '';
          const percent = score !== '' ? (Number(score) / m.max) * 100 : null;
          
          let statusClass = 'status-empty';
          let statusText = 'Pending';

          if (percent !== null) {
            if (percent >= 75) {
              statusClass = 'status-good';
              statusText = 'High';
            } else if (percent >= 40) {
              statusClass = 'status-avg';
              statusText = 'Pass';
            } else {
              statusClass = 'status-risk';
              statusText = 'Risk';
            }
          }

          return `
            <div class="assessment-cell">
              <div class="cell-top">
                <span class="cell-title">${m.name}</span>
                <span class="cell-status ${statusClass}">${statusText}</span>
              </div>
              <div class="cell-inputs">
                <input 
                  type="number" 
                  class="cell-input grid-nav" 
                  min="0" 
                  max="${m.max}" 
                  value="${score}"
                  data-subidx="${subIdx}"
                  data-modkey="${m.key}"
                  data-max="${m.max}"
                  placeholder="0"
                />
                <span class="divider">/</span>
                <span class="cell-max">${m.max}</span>
              </div>
              <div class="cell-bar">
                <div class="cell-bar-fill" style="width: ${percent !== null ? percent : 0}%"></div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
    container.appendChild(card);
  });

  // Update Top Aggregates
  document.getElementById('totalSubjects').innerText = subjects.length;
  const overallAvg = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;
  document.getElementById('overallAverage').innerText = `${overallAvg.toFixed(1)}%`;
  const passRate = subjects.length > 0 ? (passingCount / subjects.length) * 100 : 100;
  document.getElementById('passingRate').innerText = `${passRate.toFixed(0)}%`;

  attachGridEvents();
}

// Enter and Tab Switching + Real-time Input Logic
function attachGridEvents() {
  const inputs = Array.from(document.querySelectorAll('.grid-nav'));

  inputs.forEach((input, index) => {
    // Value modification
    input.addEventListener('input', (e) => {
      const subIdx = e.target.dataset.subidx;
      const modKey = e.target.dataset.modkey;
      const max = Number(e.target.dataset.max);
      let val = e.target.value === '' ? '' : Number(e.target.value);

      if (val > max) {
        val = max;
        e.target.value = max;
      }
      subjects[subIdx].scores[modKey] = val;
      render();
      // Keep focus back on the active input after re-render
      const nextInputs = document.querySelectorAll('.grid-nav');
      if (nextInputs[index]) nextInputs[index].focus();
    });

    // Enter / Tab Navigation
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const nextInput = inputs[index + 1] || inputs[0];
        nextInput.focus();
        nextInput.select();
      }
    });
  });
}

// Modal & Subject Add Actions
document.getElementById('addSubjectBtn').addEventListener('click', () => modal.showModal());
document.getElementById('closeModalBtn').addEventListener('click', () => modal.close());
document.getElementById('cancelModalBtn').addEventListener('click', () => modal.close());

modalForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const newSub = {
    id: Date.now(),
    code: document.getElementById('subCode').value.toUpperCase(),
    name: document.getElementById('subName').value,
    credits: Number(document.getElementById('subCredits').value),
    scores: {}
  };
  subjects.push(newSub);
  saveData(false);
  render();
  modal.close();
  modalForm.reset();
});

// Delete Subject
window.deleteSubject = function(id) {
  subjects = subjects.filter(s => s.id !== id);
  saveData(false);
  render();
};

// Persistence (Local Storage)
function saveData(showToast = true) {
  localStorage.setItem('academic_data', JSON.stringify(subjects));
  if (showToast) {
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2000);
  }
}

document.getElementById('saveDataBtn').addEventListener('click', () => saveData(true));

// Export Data as JSON
document.getElementById('exportBtn').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(subjects, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `academic_report_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

// Initial boot
render();