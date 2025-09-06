<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Http\Request;
use App\Http\Controllers\{
    AuthController,
    CourseController,
    StudentController,
    EnrollmentController,
    ResultController
};

Route::post('/auth/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    // everyone signed-in
    Route::get('/courses', [CourseController::class, 'index']);
    Route::get('/courses/{course}', [CourseController::class, 'show']);
    Route::get('/me', fn (Request $r) => $r->user());

    // student self-service
    Route::get('/my/transcript', [ResultController::class, 'myTranscript']);
    Route::get('/my/courses',    [EnrollmentController::class, 'myCourses']);
    Route::post('/my/enroll',    [EnrollmentController::class, 'enrollSelf']);
    Route::delete('/my/enroll/{course_code}', [EnrollmentController::class, 'unenrollSelf']);

    // admin-only
    Route::middleware('admin')->group(function () {
        Route::apiResource('courses',  CourseController::class)->except(['index','show']);
        Route::apiResource('students', StudentController::class);

        Route::post('/enroll', [EnrollmentController::class, 'store']);
        Route::delete('/enrollments/{enrollment}', [EnrollmentController::class, 'destroy']);

        Route::post('/results', [ResultController::class, 'storeOrUpdate']);
        Route::get('/reports/student/{student}', [ResultController::class, 'transcript']);
        Route::get('/courses/{course}/students',  [EnrollmentController::class, 'listByCourse']);
        Route::get('/students/{student}/courses', [EnrollmentController::class, 'listByStudent']);
    });
});
