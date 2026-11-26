package com.bookwise.library.controller;

import com.bookwise.library.dto.StudentDto;
import com.bookwise.library.dto.StudentRequest;
import com.bookwise.library.service.StudentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/students")
public class StudentController {
    private final StudentService service;
    public StudentController(StudentService service) { this.service = service; }
    @GetMapping public List<StudentDto> list() { return service.list(); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED) public StudentDto create(@Valid @RequestBody StudentRequest request) { return service.create(request); }
    @PutMapping("/{id}") public StudentDto update(@PathVariable Long id, @Valid @RequestBody StudentRequest request) { return service.update(id, request); }
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void delete(@PathVariable Long id) { service.delete(id); }
}
