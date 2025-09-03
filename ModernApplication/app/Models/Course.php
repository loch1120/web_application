<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Course extends Model {
    protected $fillable = ['course_code','title','credits'];

    public function enrollments(): HasMany {
        return $this->hasMany(Enrollment::class, 'course_code', 'course_code');
    }
    public function students(): BelongsToMany {
        return $this->belongsToMany(
            Student::class, 'enrollments',
            'course_code', 'student_reg_no',
            'course_code', 'student_reg_no'
        )->withTimestamps();
    }
}