<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Student extends Model {
    protected $fillable = ['student_reg_no','name','email'];

    public function enrollments(): HasMany {
        return $this->hasMany(Enrollment::class, 'student_reg_no', 'student_reg_no');
    }
    public function courses(): BelongsToMany {
        return $this->belongsToMany(
            Course::class, 'enrollments',
            'student_reg_no',  // pivot -> student key
            'course_code',     // pivot -> course key
            'student_reg_no',  // this model key
            'course_code'      // related model key
        )->withTimestamps();
    }
}
