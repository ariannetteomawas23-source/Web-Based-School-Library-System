
<?php

$pdo = new PDO(
    'mysql:host=127.0.0.1;dbname=library_db;charset=utf8mb4',
    'root',
    '',
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
);

$stmt = $pdo->prepare(
    'SELECT password FROM students WHERE student_id = ?'
);

$stmt->execute(['2026-00123']);

$account = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$account) {
    echo "Student account not found.";
} elseif (password_verify('pass123', $account['password'])) {
    echo "SUCCESS: Student password matches the stored hash.";
} else {
    echo "FAILED: Student password does not match the stored hash.";
}
