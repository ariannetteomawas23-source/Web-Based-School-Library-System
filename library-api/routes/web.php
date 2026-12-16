<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;


// HOME ROUTE
$router->get('/', function () use ($router) {
    return $router->app->version();
});


// 1. LOGIN
$router->post('/api/login', function (Request $request) {

    $loginId = trim((string) $request->input('id', ''));
    $password = (string) $request->input('password', '');

    if ($loginId === '' || $password === '') {
        return response()->json([
            'message' => 'ID/Email and password are required.'
        ], 422);
    }

    DB::table('api_tokens')
        ->where('expires_at', '<=', date('Y-m-d H:i:s'))
        ->delete();

    $createToken = function ($accountId, $role) {

        $token = bin2hex(random_bytes(32));

        $expiresAt = date(
            'Y-m-d H:i:s',
            strtotime('+8 hours')
        );

        DB::table('api_tokens')->insert([
            'account_id' => $accountId,
            'role' => $role,
            'token_hash' => hash('sha256', $token),
            'expires_at' => $expiresAt
        ]);

        return $token;
    };

    // STUDENT LOGIN
    $student = DB::table('students as s')
        ->join('sections as sec', 's.section_id', '=', 'sec.id')
        ->join('year_levels as yl', 'sec.year_level_id', '=', 'yl.id')
        ->where('s.student_id', $loginId)
        ->select(
            's.student_id',
            's.password',
            's.name',
            's.course',
            'sec.section_name',
            'yl.year_name'
        )
        ->first();

    if ($student && password_verify($password, $student->password)) {

        $token = $createToken($student->student_id, 'student');

        return response()->json([
            'id' => $student->student_id,
            'name' => $student->name,
            'course' => $student->course,
            'section' => $student->section_name,
            'year_level' => $student->year_name,
            'role' => 'student',
            'token' => $token
        ]);
    }

    // STAFF LOGIN
    $staff = DB::table('staff')
        ->where('email', $loginId)
        ->first();

    if ($staff && password_verify($password, $staff->password)) {

        $token = $createToken($staff->email, $staff->role);

        return response()->json([
            'id' => $staff->email,
            'name' => $staff->name,
            'course' => 'Library Staff',
            'section' => '',
            'role' => $staff->role,
            'token' => $token
        ]);
    }

    return response()->json([
        'message' => 'Invalid ID/Email or password'
    ], 401);
});


// STUDENT REGISTRATION: GET AVAILABLE YEAR LEVELS AND SECTIONS
$router->get('/api/registration-options', function () {

    $yearLevels = DB::table('year_levels')
        ->orderBy('id', 'asc')
        ->get();

    $sections = DB::table('sections')
        ->where('status', 'active')
        ->orderBy('section_name', 'asc')
        ->get();

    $groups = $yearLevels->map(function ($year) use ($sections) {

        return [
            'id' => $year->id,
            'year_name' => $year->year_name,
            'sections' => $sections
                ->where('year_level_id', $year->id)
                ->values()
        ];

    });

    return response()->json([
        'year_levels' => $groups
    ]);
});


// STUDENT REGISTRATION: CREATE ACCOUNT
$router->post('/api/register', function (Request $request) {

    $studentId = trim((string) $request->input('student_id', ''));
    $name = trim((string) $request->input('name', ''));
    $course = trim((string) $request->input('course', ''));
    $yearLevelId = (int) $request->input('year_level_id', 0);
    $sectionId = (int) $request->input('section_id', 0);
    $password = (string) $request->input('password', '');

    if (
        $studentId === '' ||
        $name === '' ||
        $course === '' ||
        $yearLevelId <= 0 ||
        $sectionId <= 0 ||
        $password === ''
    ) {
        return response()->json([
            'message' => 'Please complete all required fields.'
        ], 422);
    }

    if (strlen($password) < 8) {
        return response()->json([
            'message' => 'Password must be at least 8 characters.'
        ], 422);
    }

    if (DB::table('students')
        ->where('student_id', $studentId)
        ->exists()) {

        return response()->json([
            'message' => 'Student ID is already registered.'
        ], 409);
    }

    $section = DB::table('sections')
        ->where('id', $sectionId)
        ->where('year_level_id', $yearLevelId)
        ->where('status', 'active')
        ->first();

    if (!$section) {
        return response()->json([
            'message' => 'Please select a valid active section.'
        ], 422);
    }

    DB::table('students')->insert([
        'student_id' => $studentId,
        'password' => password_hash($password, PASSWORD_BCRYPT),
        'name' => $name,
        'course' => $course,
        'section' => $section->section_name,
        'section_id' => $sectionId
    ]);

    return response()->json([
        'message' => 'Student account created successfully.'
    ], 201);
});


// PROTECTED ROUTES
$router->group(['middleware' => ['auth.token']], function () use ($router) {

    // 2. LOGOUT
    $router->post('/api/logout', function (Request $request) {

        $user = $request->attributes->get('auth_user');

        DB::table('api_tokens')
            ->where('token_hash', $user->token_hash)
            ->delete();

        return response()->json([
            'message' => 'Logged out successfully.'
        ]);
    });


    // 3. GET ATTENDANCE LOGS
    $router->get('/api/logs', function (Request $request) {

        $user = $request->attributes->get('auth_user');

        if (!in_array($user->role, ['student', 'librarian', 'admin'])) {
            return response()->json([
                'message' => 'Forbidden.'
            ], 403);
        }

        $query = DB::table('attendance_logs');

        if ($user->role === 'student') {

            $query->where('student_id', $user->account_id);

            return response()->json(
                $query->orderBy('id', 'desc')->get()
            );
        }

        $perPage = (int) $request->input('per_page', 10);
        $perPage = max(1, min($perPage, 50));

        return response()->json(
            $query->orderBy('id', 'desc')->paginate($perPage)
        );
    });


    // 4. ADMIN: GET STUDENTS WITH FILTERS
    $router->get('/api/students', function (Request $request) {

        $user = $request->attributes->get('auth_user');

        if ($user->role !== 'admin') {
            return response()->json([
                'message' => 'Unauthorized. Admin access required.'
            ], 403);
        }

        $query = DB::table('students as s')
            ->join('sections as sec', 's.section_id', '=', 'sec.id')
            ->join('year_levels as yl', 'sec.year_level_id', '=', 'yl.id')
            ->select(
                's.student_id',
                's.name',
                's.course',
                'sec.section_name as section',
                'yl.year_name as year_level'
            );

        $yearLevel = $request->query('year_level');

        if ($yearLevel !== null && $yearLevel !== '') {
            $query->where('sec.year_level_id', (int) $yearLevel);
        }

        $section = $request->query('section');

        if ($section !== null && $section !== '') {
            $query->where('sec.section_name', $section);
        }

        $perPage = (int) $request->input('per_page', 10);
        $perPage = max(1, min($perPage, 50));

        return response()->json(
            $query->orderBy('s.name', 'asc')->paginate($perPage)
        );
    });


    // 5. ADMIN: GET YEAR LEVELS AND SECTIONS
    $router->get('/api/student-groups', function (Request $request) {

        $user = $request->attributes->get('auth_user');

        if ($user->role !== 'admin') {
            return response()->json([
                'message' => 'Unauthorized. Admin access required.'
            ], 403);
        }

        $yearLevels = DB::table('year_levels')
            ->orderBy('id', 'asc')
            ->get();

        $sections = DB::table('sections')
            ->select('id', 'section_name', 'year_level_id', 'status')
            ->orderBy('section_name', 'asc')
            ->get();

        $groups = $yearLevels->map(function ($year) use ($sections) {

            return [
                'id' => $year->id,
                'year_name' => $year->year_name,
                'sections' => $sections
                    ->where('year_level_id', $year->id)
                    ->values()
            ];

        });

        return response()->json([
            'year_levels' => $groups
        ]);
    });


    // 6. STUDENT TIME IN
    $router->post('/api/time-in', function (Request $request) {

        $user = $request->attributes->get('auth_user');

        if ($user->role !== 'student') {
            return response()->json([
                'message' => 'Only students can time in.'
            ], 403);
        }

        $student = DB::table('students as s')
            ->join('sections as sec', 's.section_id', '=', 'sec.id')
            ->where('s.student_id', $user->account_id)
            ->select(
                's.student_id',
                's.name',
                's.course',
                'sec.section_name'
            )
            ->first();

        if (!$student) {
            return response()->json([
                'message' => 'Student account not found.'
            ], 404);
        }

        $activeLog = DB::table('attendance_logs')
            ->where('student_id', $student->student_id)
            ->where('status', 'Inside Library')
            ->exists();

        if ($activeLog) {
            return response()->json([
                'message' => 'You already have an active library visit.'
            ], 409);
        }

        $id = DB::table('attendance_logs')->insertGetId([
            'student_id' => $student->student_id,
            'name' => $student->name,
            'course' => $student->course,
            'section' => $student->section_name,
            'date' => date('Y-m-d'),
            'time_in' => date('H:i:s'),
            'time_out' => null,
            'status' => 'Inside Library'
        ]);

        return response()->json([
            'message' => 'Timed in',
            'id' => $id
        ]);
    });


    // 7. STUDENT TIME OUT
    $router->post('/api/time-out', function (Request $request) {

        $user = $request->attributes->get('auth_user');

        if ($user->role !== 'student') {
            return response()->json([
                'message' => 'Only students can time out.'
            ], 403);
        }

        $updated = DB::table('attendance_logs')
            ->where('student_id', $user->account_id)
            ->where('status', 'Inside Library')
            ->update([
                'time_out' => date('H:i:s'),
                'status' => 'Completed'
            ]);

        if ($updated === 0) {
            return response()->json([
                'message' => 'No active library visit was found.'
            ], 404);
        }

        return response()->json([
            'message' => 'Timed out'
        ]);
    });


    // 8. ADMIN: GET ALL SECTIONS
    $router->get('/api/sections', function (Request $request) {

        $user = $request->attributes->get('auth_user');

        if ($user->role !== 'admin') {
            return response()->json([
                'message' => 'Admin access required.'
            ], 403);
        }

        $sections = DB::table('sections as s')
            ->join('year_levels as yl', 's.year_level_id', '=', 'yl.id')
            ->select(
                's.id',
                's.section_name',
                's.year_level_id',
                'yl.year_name',
                's.status'
            )
            ->orderBy('yl.id')
            ->orderBy('s.section_name')
            ->get();

        return response()->json($sections);
    });


    // 9. ADMIN: ADD SECTION
    $router->post('/api/sections', function (Request $request) {

        $user = $request->attributes->get('auth_user');

        if ($user->role !== 'admin') {
            return response()->json([
                'message' => 'Admin access required.'
            ], 403);
        }

        $sectionName = trim((string) $request->input('section_name', ''));
        $yearLevelId = (int) $request->input('year_level_id', 0);

        if ($sectionName === '' || $yearLevelId <= 0) {
            return response()->json([
                'message' => 'Section name and year level are required.'
            ], 422);
        }

        if (!DB::table('year_levels')->where('id', $yearLevelId)->exists()) {
            return response()->json([
                'message' => 'Invalid year level.'
            ], 422);
        }

        if (DB::table('sections')
            ->where('year_level_id', $yearLevelId)
            ->where('section_name', $sectionName)
            ->exists()) {

            return response()->json([
                'message' => 'This section already exists under that year level.'
            ], 409);
        }

        $id = DB::table('sections')->insertGetId([
            'section_name' => $sectionName,
            'year_level_id' => $yearLevelId,
            'status' => 'active'
        ]);

        return response()->json([
            'message' => 'Section added successfully.',
            'id' => $id
        ], 201);
    });


    // 10. ADMIN: UPDATE SECTION
    $router->put('/api/sections/{id}', function (Request $request, $id) {

        $user = $request->attributes->get('auth_user');

        if ($user->role !== 'admin') {
            return response()->json([
                'message' => 'Admin access required.'
            ], 403);
        }

        $section = DB::table('sections')->where('id', $id)->first();

        if (!$section) {
            return response()->json([
                'message' => 'Section not found.'
            ], 404);
        }

        $sectionName = trim((string) $request->input(
            'section_name',
            $section->section_name
        ));

        $status = (string) $request->input('status', $section->status);

        if ($sectionName === '') {
            return response()->json([
                'message' => 'Section name is required.'
            ], 422);
        }

        if (!in_array($status, ['active', 'inactive'])) {
            return response()->json([
                'message' => 'Invalid section status.'
            ], 422);
        }

        if (DB::table('sections')
            ->where('year_level_id', $section->year_level_id)
            ->where('section_name', $sectionName)
            ->where('id', '!=', $id)
            ->exists()) {

            return response()->json([
                'message' => 'This section name already exists under that year level.'
            ], 409);
        }

        DB::table('sections')
            ->where('id', $id)
            ->update([
                'section_name' => $sectionName,
                'status' => $status
            ]);

        return response()->json([
            'message' => 'Section updated successfully.'
        ]);
    });


    // 11. ADMIN: GET STAFF
    $router->get('/api/staff', function (Request $request) {

        $user = $request->attributes->get('auth_user');

        if ($user->role !== 'admin') {
            return response()->json([
                'message' => 'Admin access required.'
            ], 403);
        }

        $staff = DB::table('staff')
            ->select('email', 'name', 'role')
            ->orderBy('name')
            ->get();

        return response()->json($staff);
    });


    // 12. ADMIN: ADD LIBRARIAN
    $router->post('/api/staff', function (Request $request) {

        $user = $request->attributes->get('auth_user');

        if ($user->role !== 'admin') {
            return response()->json([
                'message' => 'Admin access required.'
            ], 403);
        }

        $name = trim((string) $request->input('name', ''));
        $email = trim((string) $request->input('email', ''));
        $password = (string) $request->input('password', '');

        if ($name === '' || $email === '' || $password === '') {
            return response()->json([
                'message' => 'All fields are required.'
            ], 422);
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return response()->json([
                'message' => 'Invalid email address.'
            ], 422);
        }

        if (strlen($password) < 8) {
            return response()->json([
                'message' => 'Password must be at least 8 characters.'
            ], 422);
        }

        if (DB::table('staff')->where('email', $email)->exists()) {
            return response()->json([
                'message' => 'Email already exists.'
            ], 409);
        }

        DB::table('staff')->insert([
            'email' => $email,
            'name' => $name,
            'password' => password_hash($password, PASSWORD_BCRYPT),
            'role' => 'librarian'
        ]);

        return response()->json([
            'message' => 'Librarian added successfully.'
        ], 201);
    });


    // 13. ADMIN: UPDATE LIBRARIAN

    // 13. ADMIN: UPDATE LIBRARIAN
    $router->put('/api/staff/{email}', function (Request $request, $email) {

        // Decode the email URL parameter (%40 becomes @)
        $email = urldecode($email);

        $user = $request->attributes->get('auth_user');

        if ($user->role !== 'admin') {
            return response()->json([
                'message' => 'Admin access required.'
            ], 403);
        }

        $staff = DB::table('staff')
            ->where('email', $email)
            ->first();

        if (!$staff || $staff->role !== 'librarian') {
            return response()->json([
                'message' => 'Librarian not found.'
            ], 404);
        }

        $name = trim((string) $request->input('name', ''));
        $newEmail = trim((string) $request->input('email', ''));

        if ($name === '' || $newEmail === '') {
            return response()->json([
                'message' => 'Name and email are required.'
            ], 422);
        }

        if (!filter_var($newEmail, FILTER_VALIDATE_EMAIL)) {
            return response()->json([
                'message' => 'Invalid email address.'
            ], 422);
        }

        if (
            $newEmail !== $email &&
            DB::table('staff')->where('email', $newEmail)->exists()
        ) {
            return response()->json([
                'message' => 'Email already exists.'
            ], 409);
        }

        $updates = [
            'name' => $name,
            'email' => $newEmail
        ];

        $password = (string) $request->input('password', '');

        if ($password !== '') {

            if (strlen($password) < 8) {
                return response()->json([
                    'message' => 'Password must be at least 8 characters.'
                ], 422);
            }

            $updates['password'] = password_hash(
                $password,
                PASSWORD_BCRYPT
            );
        }

        DB::table('staff')
            ->where('email', $email)
            ->update($updates);

        DB::table('api_tokens')
            ->where('account_id', $email)
            ->where('role', 'librarian')
            ->delete();

        return response()->json([
            'message' => 'Librarian updated successfully.'
        ]);
    });



   // 14. ADMIN: DELETE LIBRARIAN
$router->delete('/api/staff/{email}', function (Request $request, $email) {

    // Decode the email URL parameter (%40 becomes @)
    $email = urldecode($email);

    $user = $request->attributes->get('auth_user');

    if ($user->role !== 'admin') {
        return response()->json([
            'message' => 'Admin access required.'
        ], 403);
    }

    $staff = DB::table('staff')
        ->where('email', $email)
        ->first();

    if (!$staff || $staff->role !== 'librarian') {
        return response()->json([
            'message' => 'Librarian not found.'
        ], 404);
    }

    // Delete the librarian's active tokens
    DB::table('api_tokens')
        ->where('account_id', $email)
        ->where('role', 'librarian')
        ->delete();

    // Delete the librarian account
    DB::table('staff')
        ->where('email', $email)
        ->delete();

    return response()->json([
        'message' => 'Librarian deleted successfully.'
    ]);

});

    // ADMIN: UPDATE STUDENT INFORMATION
    $router->put('/api/students/{studentId}', function (Request $request, $studentId) {

        $user = $request->attributes->get('auth_user');

        if ($user->role !== 'admin') {
            return response()->json([
                'message' => 'Admin access required.'
            ], 403);
        }

        $student = DB::table('students')
            ->where('student_id', $studentId)
            ->first();

        if (!$student) {
            return response()->json([
                'message' => 'Student not found.'
            ], 404);
        }

        $name = trim((string) $request->input('name', ''));
        $course = trim((string) $request->input('course', ''));
        $sectionId = (int) $request->input('section_id', 0);

        if ($name === '' || $course === '' || $sectionId <= 0) {
            return response()->json([
                'message' => 'Name, course, and section are required.'
            ], 422);
        }

        $section = DB::table('sections')
            ->where('id', $sectionId)
            ->where('status', 'active')
            ->first();

        if (!$section) {
            return response()->json([
                'message' => 'Please select a valid active section.'
            ], 422);
        }

        DB::table('students')
            ->where('student_id', $studentId)
            ->update([
                'name' => $name,
                'course' => $course,
                'section' => $section->section_name,
                'section_id' => $sectionId
            ]);

        return response()->json([
            'message' => 'Student information updated successfully.'
        ]);
    });

});
