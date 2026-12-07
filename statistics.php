<?php

function getStudentGrades(array $student, string $subject = ''): array
{
    $grades = $student['grades'] ?? [];

    if ($subject !== '') {
        return $grades[$subject] ?? [];
    }

    $allGrades = [];

    foreach ($grades as $subjectGrades) {
        $allGrades = array_merge($allGrades, $subjectGrades);
    }

    return $allGrades;
}

function calculateAverage(array $grades): ?float
{
    if (count($grades) === 0) {
        return null;
    }

    $sum = 0;

    foreach ($grades as $grade) {
        $sum += $grade;
    }

    return $sum / count($grades);
}

function getGroupGrades(array $students, string $subject): array
{
    $grades = [];

    foreach ($students as $student) {
        $grades = array_merge($grades, getStudentGrades($student, $subject));
    }

    return $grades;
}

function getSubjectAverages(array $students): array
{
    $averages = [];

    foreach (getSubjects() as $subject) {
        $grades = getGroupGrades($students, $subject);

        $averages[] = [
            'subject' => $subject,
            'average' => calculateAverage($grades),
            'gradeCount' => count($grades),
        ];
    }

    return $averages;
}

function getStudentRanking(array $students, string $subject = ''): array
{
    $ranking = [];

    foreach ($students as $student) {
        $grades = getStudentGrades($student, $subject);
        $average = calculateAverage($grades);

        if ($average !== null) {
            $ranking[] = [
                'name' => $student['lastName'] . ' ' . $student['firstName'],
                'class' => $student['class'],
                'average' => $average,
                'gradeCount' => count($grades),
            ];
        }
    }

    usort($ranking, function ($a, $b) {
        return $b['average'] <=> $a['average'];
    });

    $position = 0;
    $previousAverage = null;

    for ($i = 0; $i < count($ranking); $i++) {
        if ($previousAverage === null || $ranking[$i]['average'] != $previousAverage) {
            $position = $i + 1;
        }

        $ranking[$i]['position'] = $position;
        $previousAverage = $ranking[$i]['average'];
    }

    return $ranking;
}

function getStatisticsStudents(array $students, string $scope, string $className, string $studentId): array
{
    if ($scope === 'school') {
        return $students;
    }

    $students = getClassStudents($students, $className);

    if ($scope === 'student') {
        $students = array_values(array_filter($students, function ($student) use ($studentId) {
            return $student['id'] === $studentId;
        }));
    }

    return $students;
}

function getStatistics(array $students, string $type, string $subject): array
{
    switch ($type) {
        case 'ranking':
            return getStudentRanking($students);

        case 'averages':
            return getSubjectAverages($students);

        case 'subject-ranking':
            return getStudentRanking($students, $subject);

        default:
            return [];
    }
}
