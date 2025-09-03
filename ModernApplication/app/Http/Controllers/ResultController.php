<?php

namespace App\Http\Controllers;

use App\Models\Result;
use App\Models\Student;
use App\Models\Course;
use App\Models\Enrollment;
use Illuminate\Http\Request;

class ResultController extends Controller
{
    // POST /api/results
    public function storeOrUpdate(Request $request)
    {
        $request->validate([
            'enrollment_id' => ['required','exists:enrollments,id'],
            'marks'         => ['nullable','numeric','between:0,100'],
            'grade'         => ['nullable','string','max:2'],
        ]);

        $result = Result::updateOrCreate(
            ['enrollment_id' => $request->enrollment_id],
            ['marks' => $request->marks, 'grade' => $request->grade]
        );

        return response()->json(
            $result->load('enrollment.student','enrollment.course')
        );
    }

    // GET /api/reports/student/{student}  -> transcript
    public function transcript(Student $student)
    {
        $rows = Enrollment::with(['course','result'])
            ->where('student_reg_no', $student->student_reg_no)
            ->orderBy('course_code')
            ->get();

      
        // $gpa = ...

        return response()->json([
            'student' => $student,
            'records' => $rows,
            // 'gpa'   => $gpa,
        ]);
    }

    // GET /api/reports/course/{course} -> roster + results
    public function courseReport(Course $course)
    {
        $rows = Enrollment::with(['student','result'])
            ->where('course_code', $course->course_code)
            ->orderBy('student_reg_no')
            ->get();

        return response()->json([
            'course' => $course,
            'records'=> $rows,
        ]);
    }
}
