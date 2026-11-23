<?php

require_once __DIR__ . '/get-data.php';

$classes = DATA['classes'];
$students = getStudents();
?>
<!doctype html>
<html lang="hu">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Iskolanévsor</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <main class="container">
        <header>
            <h1>Iskolanévsor</h1>
        </header>

        <nav class="menu" aria-label="Névsor menü">
            <button type="button" class="menu-button active" data-view="all">Teljes iskolanévsor</button>
            <button type="button" class="menu-button" data-view="class">Kiválasztott osztály</button>
        </nav>

        <section class="controls" id="classControls" hidden>
            <label for="classSelect">Osztály:</label>
            <select id="classSelect">
                <?php foreach ($classes as $className): ?>
                    <option value="<?= htmlspecialchars($className, ENT_QUOTES, 'UTF-8') ?>">
                        <?= htmlspecialchars($className, ENT_QUOTES, 'UTF-8') ?>
                    </option>
                <?php endforeach; ?>
            </select>
        </section>

        <section aria-live="polite" aria-busy="false">
            <h2 id="listTitle">Teljes iskolanévsor</h2>
            <div id="studentList" class="student-list"></div>
        </section>
    </main>

    <script>
        window.initialStudents = <?= json_encode($students, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) ?>;
    </script>
    <script src="script.js"></script>
</body>
</html>