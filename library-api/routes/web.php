<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

$router->get('/', function () use ($router) {
    return $router->app->version();
});

// 1. Login (Checks students by student_id OR staff by email)
$router->post('/api/login', function (Request $request) {
    $loginId = trim($request->input('id'));
    $password = $request->input('password');

    // Check students table first
    $student = DB::table('students')
        ->where('student_id', $loginId)
        ->where('password', $password)
        ->first();

    if ($student) {
        return response()->json([
            'id' => $student->student_id,
            'name' => $student->name,
            'course' => $student->course,
            'section' => $student->section,
            'role' => 'student'
        ]);
    }

    // Check staff table (librarian or admin)
    $staff = DB::table('staff')
        ->where('email', $loginId)
        ->where('password', $password)
        ->first();

    if ($staff) {
        return response()->json([
            'id' => $staff->email,
            'name' => $staff->name,
            'course' => 'Library Staff',
            'section' => '',
            'role' => $staff->role
        ]);
    }

    return response()->json(['message' => 'Invalid ID/Email or password'], 401);
});

// 2. Get all attendance logs (newest first)
$router->get('/api/logs', function () {
    $logs = DB::table('attendance_logs')->orderBy('id', 'desc')->get();
    return response()->json($logs);
});

// 3. Student Time In
$router->post('/api/time-in', function (Request $request) {
    $id = DB::table('attendance_logs')->insertGetId([
        'student_id' => $request->input('student_id'),
        'name'       => $request->input('name'),
        'course'     => $request->input('course'),
        'section'    => $request->input('section'),
        'date'       => date('M d, Y'),
        'time_in'    => date('h:i A'),
        'time_out'   => '--:--',
        'status'     => 'Inside Library'
    ]);

    return response()->json(['message' => 'Timed in', 'id' => $id]);
});

// 4. Student Time Out
$router->post('/api/time-out', function (Request $request) {
    $studentId = $request->input('student_id');

    DB::table('attendance_logs')
        ->where('student_id', $studentId)
        ->where('status', 'Inside Library')
        ->update([
            'time_out' => date('h:i A'),
            'status'   => 'Completed'
        ]);

    return response()->json(['message' => 'Timed out']);
});

// 5. Get students list (for Librarian section directory)
$router->get('/api/students', function () {
    $students = DB::table('students')
        ->select('student_id', 'name', 'course', 'section')
        ->orderBy('course')
        ->orderBy('section')
        ->get();

    return response()->json($students);
});
