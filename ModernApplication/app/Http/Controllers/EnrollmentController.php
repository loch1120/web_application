<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Student;
use Illuminate\Http\Request;

class EnrollmentController extends Controller
{
    /**
     * Admin: enroll a student (by reg no) to a course (by code).
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'student_reg_no' => ['required', 'string', 'exists:students,student_reg_no'],
            'course_code'    => ['required', 'string', 'exists:courses,course_code'],
        ]);

        // Prevent duplicates even without a DB unique index.
        $exists = Enrollment::where('student_reg_no', $data['student_reg_no'])
            ->where('course_code', $data['course_code'])
            ->exists();

        if ($exists) {
            return response()->json(['message' => 'Student already enrolled for this course'], 422);
        }

        $enrollment = Enrollment::create($data);

        return response()->json(
            $enrollment->load('student', 'course'),
            201
        );
    }

    /**
     * Admin: delete an enrollment row.
     */
    public function destroy(Enrollment $enrollment)
    {
        $enrollment->delete();
        return response()->json(['message' => 'Unenrolled']);
    }

    /**
     * Admin: list students enrolled in a given course (course resolved by ID).
     */
    public function listByCourse(Course $course)
    {
        $enrollments = Enrollment::with('student')
            ->where('course_code', $course->course_code)
            ->orderBy('student_reg_no')
            ->get();

        return response()->json([
            'course'      => $course,
            'enrollments' => $enrollments,
            'students'    => $enrollments->pluck('student'),
        ]);
    }

    /**
     * Admin: list courses for a given student (student resolved by ID).
     */
    public function listByStudent(Student $student)
    {
        $enrollments = Enrollment::with('course')
            ->where('student_reg_no', $student->student_reg_no)
            ->orderBy('course_code')
            ->get();

        return response()->json([
            'student'     => $student,
            'enrollments' => $enrollments,
            'courses'     => $enrollments->pluck('course'),
        ]);
    }

    /**
     * Admin: course roster with results.
     */
    public function roster(Course $course)
    {
        $rows = Enrollment::with(['student', 'result'])
            ->where('course_code', $course->course_code)
            ->orderBy('student_reg_no')
            ->get();

        return response()->json([
            'course' => $course,
            'roster' => $rows,
        ]);
    }

    /**
     * Student: list my courses (and result if present).
     */
    public function myCourses(Request $request)
    {
        $user = $request->user();

        if ($user->role !== 'student' || !$user->student_id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $student = Student::findOrFail($user->student_id);

        $enrollments = Enrollment::with(['course', 'result'])
            ->where('student_reg_no', $student->student_reg_no)
            ->orderBy('id')
            ->get();

        return response()->json([
            'student' => $student,
            'records' => $enrollments,
        ]);
    }

    /**
     * Student: self-enroll into a course.
     */
    public function enrollSelf(Request $request)
    {
        $user = $request->user();
        if ($user->role !== 'student' || !$user->student_id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $student = Student::findOrFail($user->student_id);

        $data = $request->validate([
            'course_code' => ['required', 'string', 'exists:courses,course_code'],
        ]);

        $exists = Enrollment::where('student_reg_no', $student->student_reg_no)
            ->where('course_code', $data['course_code'])
            ->exists();

        if ($exists) {
            return response()->json(['message' => 'Already enrolled'], 409);
        }

        $enrollment = Enrollment::create([
            'student_reg_no' => $student->student_reg_no,
            'course_code'    => $data['course_code'],
        ]);

        return response()->json($enrollment->load('course'), 201);
    }

    /**
     * Student: self-unenroll from a course.
     */
    public function unenrollSelf(Request $request, string $course_code)
    {
        $user = $request->user();
        if ($user->role !== 'student' || !$user->student_id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $student = Student::findOrFail($user->student_id);

        Enrollment::where('student_reg_no', $student->student_reg_no)
            ->where('course_code', $course_code)
            ->delete();

        return response()->json(['message' => 'Unenrolled']);
    }
}
