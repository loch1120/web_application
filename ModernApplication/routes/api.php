<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\{
    AuthController,
    CourseController,
    StudentController,
    EnrollmentController,
    ResultController
};

use App\Http\Controllers\Auth\PasswordResetLinkController;
use App\Http\Controllers\Auth\NewPasswordController;
/*
|--------------------------------------------------------------------------
| Public Auth
|--------------------------------------------------------------------------
*/
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login',    [AuthController::class, 'login']);

/*
|--------------------------------------------------------------------------
| Protected API (Sanctum)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {
    // Auth
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/me', function (Request $request) {
        return $request->user();
    });

    // Courses & Students CRUD
    // (index, show, store, update, destroy)
    Route::apiResource('courses', CourseController::class);
    Route::apiResource('students', StudentController::class);

    // Enrollments
    Route::post('/enroll', [EnrollmentController::class, 'store']);
    Route::delete('/enrollments/{enrollment}', [EnrollmentController::class, 'destroy']);
    Route::get('/courses/{course}/students',  [EnrollmentController::class, 'listByCourse']);
    Route::get('/students/{student}/courses', [EnrollmentController::class, 'listByStudent']);

    // Results (upsert by enrollment_id)
    Route::post('/results', [ResultController::class, 'storeOrUpdate']);

    // Reports
    Route::get('/reports/student/{student}', [ResultController::class, 'transcript']);
    Route::get('/reports/course/{course}',   [ResultController::class, 'courseReport']);

    //passwords
    Route::post('/auth/forgot-password', [PasswordResetLinkController::class, 'store']); // send email
    Route::post('/auth/reset-password',  [NewPasswordController::class, 'store']);
});
