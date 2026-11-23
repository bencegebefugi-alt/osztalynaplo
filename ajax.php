<?php
require_once __DIR__ . '/get-data.php';

header('Content-Type: application/json; charset=utf-8');

$action = $_GET['action'] ?? 'all';
$students = getStudents();

switch ($action) {
    case 'class':
        $className = $_GET['class'] ?? '';

        if (!in_array($className, DATA['classes'], true)) {
            echo json_encode(
                ['error' => 'Ismeretlen osztály.'],
                JSON_UNESCAPED_UNICODE
            );
            http_response_code(404);
            exit;
        }

        $students = array_values(array_filter(
            $students,
            static fn(array $student): bool => $student['class'] === $className
        ));
        break;

    case 'all':
        break;

    default:
        echo json_encode(
            ['error' => 'Ismeretlen művelet.'],
            JSON_UNESCAPED_UNICODE
        );
        http_response_code(400);
        exit;
}

usort($students, static function (array $a, array $b): int {
    $lastNameComparison = strcoll($a['lastName'], $b['lastName']);

    return $lastNameComparison !== 0
        ? $lastNameComparison
        : strcoll($a['firstName'], $b['firstName']);
});

echo json_encode(
    $students,
    JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
);
