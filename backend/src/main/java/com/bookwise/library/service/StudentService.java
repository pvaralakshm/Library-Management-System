package com.bookwise.library.service;

import com.bookwise.library.dto.StudentDto;
import com.bookwise.library.dto.StudentRequest;
import com.bookwise.library.entity.Student;
import com.bookwise.library.exception.ApiException;
import com.bookwise.library.repository.IssuedBookRepository;
import com.bookwise.library.repository.StudentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class StudentService {
    private final StudentRepository students;
    private final IssuedBookRepository issues;
    public StudentService(StudentRepository students, IssuedBookRepository issues) { this.students = students; this.issues = issues; }

    @Transactional(readOnly = true)
    public List<StudentDto> list() { return students.findAll().stream().map(StudentDto::from).toList(); }

    @Transactional
    public StudentDto create(StudentRequest request) {
        ensureUnique(request, null);
        return StudentDto.from(students.save(new Student(request.name(), request.studentCode(), request.email(), request.phone(), request.course())));
    }

    @Transactional
    public StudentDto update(Long id, StudentRequest request) {
        Student student = find(id);
        ensureUnique(request, id);
        student.update(request.name(), request.studentCode(), request.email(), request.phone(), request.course());
        return StudentDto.from(student);
    }

    @Transactional
    public void delete(Long id) {
        Student student = find(id);
        if (issues.countByStudent_Id(id) > 0) throw new ApiException(HttpStatus.CONFLICT, "This student has circulation history and cannot be deleted.");
        students.delete(student);
    }

    public Student find(Long id) {
        return students.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student not found."));
    }

    private void ensureUnique(StudentRequest request, Long excludedId) {
        students.findByStudentCode(request.studentCode()).filter(existing -> !existing.getId().equals(excludedId))
            .ifPresent(existing -> { throw new ApiException(HttpStatus.CONFLICT, "A student with this ID already exists."); });
        students.findByEmail(request.email()).filter(existing -> !existing.getId().equals(excludedId))
            .ifPresent(existing -> { throw new ApiException(HttpStatus.CONFLICT, "A student with this email already exists."); });
    }
}
