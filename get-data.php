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

    return $_SESSION['students'];
}

