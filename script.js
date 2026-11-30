const listElement = document.querySelector('#studentList');
const listTitle = document.querySelector('#listTitle');
const classControls = document.querySelector('#classControls');
const classSelect = document.querySelector('#classSelect');
const menuButtons = document.querySelectorAll('.menu-button');
const section = document.querySelector('[aria-live="polite"]');
const subjects = ['Töri', 'Matek', 'Fizika', 'Angol', 'Info', 'Magyar', 'Tesi'];
const gradebooks = new Map();
const gradeFormatter = new Intl.NumberFormat('hu-HU', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
});

function studentKey(student) {
    return student.id ?? `${student.class}-${student.lastName}-${student.firstName}-${student.isMale}`;
}

function generateGradebook(students) {
    const classMembers = new Map();

    students.forEach((student) => {
        if (!classMembers.has(student.class)) {
            classMembers.set(student.class, []);
        }
        classMembers.get(student.class).push(student);
    });

    classMembers.forEach((members) => {
        members.forEach((student) => {
            const shuffledSubjects = [...subjects].sort(() => Math.random() - 0.5);
            const subjectCount = randomInteger(2, subjects.length);
            const studentSubjects = new Map();

            shuffledSubjects.slice(0, subjectCount).forEach((subject) => {
                const gradeCount = randomInteger(1, 5);
                const grades = Array.from({ length: gradeCount }, () => randomInteger(1, 5));
                studentSubjects.set(subject, grades);
            });

            gradebooks.set(studentKey(student), studentSubjects);
        });
    });
}

function randomInteger(minimum, maximum) {
    return Math.floor(Math.random() * (maximum - minimum + 1)) + minimum;
}

function average(values) {
    return values.length ? values.reduce((total, value) => total + value, 0) / values.length : null;
}

function formatAverage(value) {
    return value === null ? '—' : gradeFormatter.format(value);
}

function renderStudentDetails(student, classStudents) {
    const studentGrades = gradebooks.get(studentKey(student));
    const allGrades = [...studentGrades.values()].flat();
    const overallAverage = average(allGrades);
    const subjectRows = [...studentGrades.entries()].map(([subject, grades]) => {
        const classGrades = classStudents
            .flatMap((classmate) => gradebooks.get(studentKey(classmate))?.get(subject) ?? []);
        const classAverage = average(classGrades);

        return `
            <tr>
                <th scope="row">${escapeHtml(subject)}</th>
                <td>${grades.join(', ')}</td>
                <td>${formatAverage(average(grades))}</td>
                <td>${formatAverage(classAverage)}</td>
            </tr>
        `;
    }).join('');

    return `
        <div class="student-details">
            <h3>${escapeHtml(student.lastName)} ${escapeHtml(student.firstName)} jegyei</h3>
            <div class="average-summary">
                <span>Saját összesített átlag</span>
                <strong>${formatAverage(overallAverage)}</strong>
            </div>
            <div class="grade-table-wrapper">
                <table class="grade-table">
                    <thead>
                        <tr>
                            <th>Tantárgy</th>
                            <th>Jegyek</th>
                            <th>Saját tantárgyi átlag</th>
                            <th>Osztályátlag</th>
                        </tr>
                    </thead>
                    <tbody>${subjectRows}</tbody>
                </table>
            </div>
        </div>
    `;
}

function renderStudents(students) {
    if (students.length === 0) {
        listElement.innerHTML = '<p class="empty">Ebben az osztályban nincs diák.</p>';
        return;
    }

    const sortedStudents = [...students].sort((a, b) => {
        const lastNameComparison = a.lastName.localeCompare(b.lastName, 'hu');
        return lastNameComparison !== 0
            ? lastNameComparison
            : a.firstName.localeCompare(b.firstName, 'hu');
    });

    listElement.innerHTML = sortedStudents.map((student, index) => `
        <article class="student-card" data-student-id="${escapeHtml(studentKey(student))}">
            <span class="student-number">${index + 1}.</span>
            <button type="button" class="student-button" aria-expanded="false">
                <strong>${escapeHtml(student.lastName)} ${escapeHtml(student.firstName)}</strong>
                <span class="student-meta">${escapeHtml(student.class)} · ${student.isMale ? 'fiú' : 'lány'}</span>
            </button>
            <div class="student-details-container" hidden></div>
        </article>
    `).join('');

    listElement.querySelectorAll('.student-card').forEach((card) => {
        const student = sortedStudents.find((item) => studentKey(item) === card.dataset.studentId);
        const button = card.querySelector('.student-button');
        const detailsContainer = card.querySelector('.student-details-container');

        button.addEventListener('click', () => {
            const isExpanded = button.getAttribute('aria-expanded') === 'true';
            listElement.querySelectorAll('.student-button[aria-expanded="true"]').forEach((openButton) => {
                if (openButton !== button) {
                    openButton.setAttribute('aria-expanded', 'false');
                    openButton.closest('.student-card').querySelector('.student-details-container').hidden = true;
                }
            });

            button.setAttribute('aria-expanded', String(!isExpanded));
            detailsContainer.hidden = isExpanded;

            if (!isExpanded) {
                const classStudents = students.filter((classmate) => classmate.class === student.class);
                detailsContainer.innerHTML = renderStudentDetails(student, classStudents);
            }
        });
    });
}

function escapeHtml(value) {
    const element = document.createElement('div');
    element.textContent = String(value);
    return element.innerHTML;
}

async function loadStudents(className = null) {
    section.setAttribute('aria-busy', 'true');
    listElement.innerHTML = '<p class="loading">Betöltés...</p>';

    try {
        const url = className
            ? `ajax.php?action=class&class=${encodeURIComponent(className)}`
            : 'ajax.php?action=all';
        const response = await fetch(url, {
            headers: { 'Accept': 'application/json' }
        });

        if (!response.ok) {
            throw new Error('A névsor lekérése sikertelen.');
        }

        const students = await response.json();
        renderStudents(students);
    } catch (error) {
        listElement.innerHTML = `<p class="error">${escapeHtml(error.message)}</p>`;
    } finally {
        section.setAttribute('aria-busy', 'false');
    }
}

menuButtons.forEach((button) => {
    button.addEventListener('click', () => {
        menuButtons.forEach((item) => item.classList.remove('active'));
        button.classList.add('active');

        if (button.dataset.view === 'all') {
            classControls.hidden = true;
            listTitle.textContent = 'Teljes iskolanévsor';
            loadStudents();
        } else {
            classControls.hidden = false;
            listTitle.textContent = `${classSelect.value} osztály névsora`;
            loadStudents(classSelect.value);
        }
    });
});

classSelect.addEventListener('change', () => {
    listTitle.textContent = `${classSelect.value} osztály névsora`;
    loadStudents(classSelect.value);
});

generateGradebook(window.initialStudents);
renderStudents(window.initialStudents);
