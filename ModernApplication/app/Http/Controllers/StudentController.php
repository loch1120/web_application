<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\Enrollment;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class StudentController extends Controller
{
    // GET /api/students
    public function index(Request $request)
    {
        $q   = $request->query('q');
        $per = (int) $request->query('per_page', 10);

        $students = Student::query()
            ->when($q, fn($x) => $x->where('student_reg_no','like',"%{$q}%")
                                   ->orWhere('name','like',"%{$q}%")
                                   ->orWhere('email','like',"%{$q}%"))
            ->orderBy('id')
            ->paginate($per);

        return response()->json($students);
    }

    // POST /api/students
    public function store(Request $request)
    {
        $data = $request->validate([
            'student_reg_no' => ['required','string','max:50','unique:students,student_reg_no'],
            'name'           => ['required','string','max:255'],
            'email'          => ['required','email','max:255','unique:students,email'],
        ]);

        $student = Student::create($data);
        return response()->json($student, 201);
    }

    // PUT /api/students/{student}
    public function update(Request $request, Student $student)
    {
        $hasEnrollments = Enrollment::where('student_reg_no', $student->student_reg_no)->exists();

        $data = $request->validate([
            'student_reg_no' => [
                'required','string','max:50',
                Rule::unique('students','student_reg_no')->ignore($student->id),
                function ($attr, $val, $fail) use ($hasEnrollments, $student) {
                    if ($hasEnrollments && $val !== $student->student_reg_no) {
                        $fail('Cannot change student_reg_no because enrollments exist.');
                    }
                }
            ],
            'name'  => ['required','string','max:255'],
            'email' => ['required','email','max:255', Rule::unique('students','email')->ignore($student->id)],
        ]);

        $student->update($data);
        return response()->json($student);
    }

    // DELETE /api/students/{student}
    public function destroy(Student $student)
    {
        $hasEnrollments = Enrollment::where('student_reg_no', $student->student_reg_no)->exists();
        if ($hasEnrollments) {
            return response()->json(['message' => 'Cannot delete student because enrollments exist.'], 409);
        }

        $student->delete();
        return response()->json(['message' => 'Deleted']);
    }
}























