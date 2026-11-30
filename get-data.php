<?php
require_once __DIR__ . '/classroom-data.php';

session_start();

function generateStudents(): array
{
    $students = [];

    foreach (DATA['classes'] as $className) {
        $studentCount = random_int(10, 15);

        for ($i = 0; $i < $studentCount; $i++) {
            $isMale = (bool) random_int(0, 1);
            $firstNames = $isMale
                ? DATA['firstnames']['men']
                : DATA['firstnames']['women'];

            $students[] = [
                'id' => bin2hex(random_bytes(8)),
                'firstName' => $firstNames[array_rand($firstNames)],
                'lastName' => DATA['lastnames'][array_rand(DATA['lastnames'])],
                'class' => $className,
                'isMale' => $isMale,
            ];
        }
    }

    return $students;
}

function getStudents(): array
{
    if (!isset($_SESSION['students']) || !is_array($_SESSION['students'])) {
        $_SESSION['students'] = generateStudents();
    }

    foreach ($_SESSION['students'] as &$student) {
        if (!isset($student['id'])) {
            $student['id'] = bin2hex(random_bytes(8));
        }
    }
    unset($student);

    return $_SESSION['students'];
}
