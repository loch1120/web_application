<?php

namespace App\Http\Controllers;

use App\Models\Enrollment;
use App\Models\Student;
use App\Models\Course;
use Illuminate\Http\Request;

class EnrollmentController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate([
            'student_reg_no' => ['required','string','exists:students,student_reg_no'],
            'course_code'    => ['required','string','exists:courses,course_code'],
        ]);

        // Prevent duplicates even if DB unique not added
        $exists = Enrollment::where('student_reg_no', $data['student_reg_no'])
            ->where('course_code', $data['course_code'])
            ->exists();

        if ($exists) {
            return response()->json(['message' => 'Student already enrolled for this course'], 422);
        }

        $enrollment = Enrollment::create($data);
        return response()->json($enrollment->load('student','course'), 201);
    }

    // List students in a course (by Course model id, mapped to its course_code)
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

    // List courses for a student 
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

    public function destroy(Enrollment $enrollment)
    {
        $enrollment->delete();
        return response()->json(['message' => 'Unenrolled']);
    }


    public function roster(Course $course)
    {
        $rows = Enrollment::with(['student','result'])
            ->where('course_code', $course->course_code)
            ->orderBy('student_reg_no')
            ->get();

        return response()->json([
            'course' => $course,
            'roster' => $rows,
        ]);
    }
}
