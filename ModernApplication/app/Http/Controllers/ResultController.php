<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\{Result, Enrollment, Student, Course};

class ResultController extends Controller
{
    /**
     * Create or update a result for an enrollment.
     * (In routes, keep this under admin middleware.)
     *
     * Body: { enrollment_id, marks?, grade? }
     */
    public function storeOrUpdate(Request $request)
    {
        $data = $request->validate([
            'enrollment_id' => ['required', 'exists:enrollments,id'],
            'marks'         => ['nullable', 'numeric', 'between:0,100'],
            'grade'         => ['nullable', 'string', 'max:2'],
        ]);

        // If grade not supplied but marks are, you can auto-derive (optional)
        if (!array_key_exists('grade', $data) || $data['grade'] === null) {
            if (isset($data['marks'])) {
                $data['grade'] = $this->gradeFromMarks($data['marks']);
            }
        }

        $result = Result::updateOrCreate(
            ['enrollment_id' => $data['enrollment_id']],
            ['marks' => $data['marks'] ?? null, 'grade' => $data['grade'] ?? null]
        );

        return response()->json(
            $result->load('enrollment.student', 'enrollment.course')
        );
    }

    /**
     * Admin view: full transcript for a specific student (by numeric Student model id).
     */
    public function transcript(Student $student)
    {
        $records = Enrollment::with(['course', 'result'])
            ->where('student_reg_no', $student->student_reg_no)
            ->orderBy('id')
            ->get();

        return response()->json([
            'student' => $student,
            'records' => $records,
        ]);
    }

    /**
     * Student view: the authenticated student's own transcript.
     * (Put route inside auth:sanctum group; no admin middleware.)
     */
    public function myTranscript(Request $request)
    {
        $user = $request->user();

        if ($user->role !== 'student' || !$user->student_id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $student = Student::findOrFail($user->student_id);

        $records = Enrollment::with(['course', 'result'])
            ->where('student_reg_no', $student->student_reg_no)
            ->orderBy('id')
            ->get();

        return response()->json([
            'student' => $student,
            'records' => $records,
        ]);
    }

    /**
     * Admin course report: roster + results for a course (by numeric Course model id).
     * Also returns simple summary stats.
     */
    public function courseReport(Course $course)
    {
        $rows = Enrollment::with(['student', 'result'])
            ->where('course_code', $course->course_code)
            ->orderBy('student_reg_no')
            ->get();

        // Simple summary (optional)
        $graded = $rows->filter(fn($r) => $r->result && $r->result->marks !== null);
        $avg = $graded->avg(fn($r) => (float) $r->result->marks);
        $gradeCounts = $graded->groupBy(fn($r) => $r->result->grade)
                              ->map->count()
                              ->sortKeys();

        return response()->json([
            'course'  => $course,
            'roster'  => $rows,
            'summary' => [
                'total'         => $rows->count(),
                'graded'        => $graded->count(),
                'avg_marks'     => $avg ? round($avg, 2) : null,
                'grade_counts'  => $gradeCounts,
            ],
        ]);
    }

    /**
     * Optional helper to derive letter grade from marks.
     */
    private function gradeFromMarks(float $m): ?string
    {
        if ($m >= 85) return 'A';
        if ($m >= 70) return 'B';
        if ($m >= 55) return 'C';
        if ($m >= 40) return 'D';
        if ($m >= 0)  return 'F';
        return null;
    }
}
