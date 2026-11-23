<?php
$className = $_GET['class'] ?? null;

if ($className !== null) {
    $_GET['action'] = 'class';
} else {
    $_GET['action'] = 'all';
}

require __DIR__ . '/ajax.php';
