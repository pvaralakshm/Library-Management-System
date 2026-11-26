package com.bookwise.library.dto;

import com.bookwise.library.entity.Student;

public record StudentDto(Long id, String name, String studentCode, String email, String phone, String course) {
    public static StudentDto from(Student student) {
        return new StudentDto(student.getId(), student.getName(), student.getStudentCode(), student.getEmail(), student.getPhone(), student.getCourse());
    }
}
