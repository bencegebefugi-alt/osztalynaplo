const listElement = document.querySelector('#studentList');
const listTitle = document.querySelector('#listTitle');
const classControls = document.querySelector('#classControls');
const classSelect = document.querySelector('#classSelect');
const menuButtons = document.querySelectorAll('.menu-button');
const section = document.querySelector('[aria-live="polite"]');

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
        <article class="student-card">
            <span class="student-number">${index + 1}.</span>
            <div>
                <strong>${escapeHtml(student.lastName)} ${escapeHtml(student.firstName)}</strong>
                <span class="student-meta">${escapeHtml(student.class)} · ${student.isMale ? 'fiú' : 'lány'}</span>
            </div>
        </article>
    `).join('');
}

function escapeHtml(value) {
    const element = document.createElement('div');
    element.textContent = value;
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

renderStudents(window.initialStudents);
