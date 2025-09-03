<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\Enrollment;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CourseController extends Controller
{
    // GET /api/courses
    public function index(Request $request)
    {
        $q   = $request->query('q');
        $per = (int) $request->query('per_page', 10);

        $courses = Course::query()
            ->when($q, fn($x) => $x->where('course_code', 'like', "%{$q}%")
                                   ->orWhere('title', 'like', "%{$q}%"))
            ->orderBy('course_code')
            ->paginate($per);

        return response()->json($courses);
    }

    // POST /api/courses
    public function store(Request $request)
    {
        $data = $request->validate([
            'course_code' => ['required','string','max:50','unique:courses,course_code'],
            'title'       => ['required','string','max:255'],
            'credits'     => ['nullable','integer','min:1','max:6'],
        ]);
        $data['credits'] = $data['credits'] ?? 3;

        $course = Course::create($data);
        return response()->json($course, 201);
    }

    // PUT /api/courses/{course}
    public function update(Request $request, Course $course)
    {
        $hasEnrollments = Enrollment::where('course_code', $course->course_code)->exists();

        $data = $request->validate([
            'course_code' => [
                'required','string','max:50',
                Rule::unique('courses','course_code')->ignore($course->id),
                function ($attr, $value, $fail) use ($hasEnrollments, $course) {
                    if ($hasEnrollments && $value !== $course->course_code) {
                        $fail('Cannot change course_code because enrollments exist.');
                    }
                },
            ],
            'title'   => ['required','string','max:255'],
            'credits' => ['required','integer','min:1','max:6'],
        ]);

        $course->update($data);
        return response()->json($course);
    }

    // DELETE /api/courses/{course}
    public function destroy(Course $course)
    {
        $hasEnrollments = Enrollment::where('course_code', $course->course_code)->exists();
        if ($hasEnrollments) {
            return response()->json(['message' => 'Cannot delete course because enrollments exist.'], 409);
        }

        $course->delete();
        return response()->json(['message' => 'Deleted']);
    }
}
