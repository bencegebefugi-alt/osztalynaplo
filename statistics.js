const statisticsType = document.querySelector('#statisticsType');
const statisticsScope = document.querySelector('#statisticsScope');
const statisticsClass = document.querySelector('#statisticsClass');
const statisticsStudent = document.querySelector('#statisticsStudent');
const statisticsSubject = document.querySelector('#statisticsSubject');
const statisticsClassControls = document.querySelector('#statisticsClassControls');
const statisticsStudentControls = document.querySelector('#statisticsStudentControls');
const statisticsSubjectControls = document.querySelector('#statisticsSubjectControls');
const statisticsResult = document.querySelector('#statisticsResult');
const studentScope = statisticsScope.querySelector('option[value="student"]');
let statisticsRequest = 0;

function fillStatisticsStudents() {
    const students = sortStudents(getClassStudents(window.initialStudents, statisticsClass.value));
    statisticsStudent.innerHTML = '';

    students.forEach((student) => {
        const option = document.createElement('option');
        option.value = studentKey(student);
        option.textContent = student.lastName + ' ' + student.firstName;
        statisticsStudent.appendChild(option);
    });
}

function getStatisticsTitle() {
    let title = statisticsType.options[statisticsType.selectedIndex].textContent;

    if (statisticsType.value === 'subject-ranking') {
        title += ' – ' + statisticsSubject.value;
    }

    if (statisticsScope.value === 'school') {
        return title + ' – Iskola';
    }

    title += ' – ' + statisticsClass.value;

    if (statisticsScope.value === 'student' && statisticsStudent.selectedIndex !== -1) {
        title += ' – ' + statisticsStudent.options[statisticsStudent.selectedIndex].textContent;
    }

    return title;
}

function renderStatisticsTable(headers, rows) {
    const header = headers.map((value) => `<th scope="col">${escapeHtml(value)}</th>`).join('');
    const body = rows.map((row) => {
        return '<tr>' + row.map((value) => `<td>${escapeHtml(value)}</td>`).join('') + '</tr>';
    }).join('');

    statisticsResult.innerHTML = `
        <h3>${escapeHtml(getStatisticsTitle())}</h3>
        <div class="grade-table-wrapper">
            <table class="grade-table">
                <thead><tr>${header}</tr></thead>
                <tbody>${body}</tbody>
            </table>
        </div>
    `;
}

function renderRanking(ranking) {
    if (ranking.length === 0) {
        statisticsResult.innerHTML = '<p class="empty">Nincs megjeleníthető tanuló.</p>';
        return;
    }

    const rows = ranking.map((student) => [
        student.position + '.',
        student.name,
        student.class,
        formatAverage(student.average),
        student.gradeCount
    ]);

    renderStatisticsTable(['Helyezés', 'Tanuló', 'Osztály', 'Átlag', 'Jegyek száma'], rows);
}

function renderSubjectAverages(averages) {
    const rows = averages.map((subject) => [
        subject.subject,
        formatAverage(subject.average),
        subject.gradeCount
    ]);

    renderStatisticsTable(['Tantárgy', 'Átlag', 'Jegyek száma'], rows);
}

function updateStatisticsControls() {
    const isAverage = statisticsType.value === 'averages';

    if (!isAverage && statisticsScope.value === 'student') {
        statisticsScope.value = 'class';
    }

    studentScope.hidden = !isAverage;
    studentScope.disabled = !isAverage;
    statisticsClassControls.hidden = statisticsScope.value === 'school';
    statisticsStudentControls.hidden = statisticsScope.value !== 'student';
    statisticsSubjectControls.hidden = statisticsType.value !== 'subject-ranking';
}

function getStatisticsUrl() {
    return 'ajax.php?action=statistics'
        + '&type=' + encodeURIComponent(statisticsType.value)
        + '&scope=' + encodeURIComponent(statisticsScope.value)
        + '&class=' + encodeURIComponent(statisticsClass.value)
        + '&student=' + encodeURIComponent(statisticsStudent.value)
        + '&subject=' + encodeURIComponent(statisticsSubject.value);
}

async function loadStatistics() {
    const request = ++statisticsRequest;
    statisticsResult.setAttribute('aria-busy', 'true');
    statisticsResult.innerHTML = '<p class="loading">Betöltés...</p>';

    try {
        const response = await fetch(getStatisticsUrl(), {
            headers: { 'Accept': 'application/json' }
        });

        if (!response.ok) {
            throw new Error('A statisztika lekérése sikertelen.');
        }

        const data = await response.json();

        if (request !== statisticsRequest) {
            return;
        }

        if (statisticsType.value === 'averages') {
            renderSubjectAverages(data);
        } else {
            renderRanking(data);
        }
    } catch (error) {
        if (request === statisticsRequest) {
            statisticsResult.innerHTML = `<p class="error">${escapeHtml(error.message)}</p>`;
        }
    } finally {
        if (request === statisticsRequest) {
            statisticsResult.setAttribute('aria-busy', 'false');
        }
    }
}

function updateStatistics() {
    updateStatisticsControls();
    loadStatistics();
}

function changeStatisticsClass() {
    fillStatisticsStudents();
    updateStatistics();
}

statisticsType.addEventListener('change', updateStatistics);
statisticsScope.addEventListener('change', updateStatistics);
statisticsClass.addEventListener('change', changeStatisticsClass);
statisticsStudent.addEventListener('change', updateStatistics);
statisticsSubject.addEventListener('change', updateStatistics);
fillStatisticsStudents();
