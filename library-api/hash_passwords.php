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

var_dump(password_get_info($account['password']));
