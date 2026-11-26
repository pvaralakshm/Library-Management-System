package com.bookwise.library.controller;

import com.bookwise.library.dto.BookDto;
import com.bookwise.library.dto.BookRequest;
import com.bookwise.library.service.BookService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/books")
public class BookController {
    private final BookService service;
    public BookController(BookService service) { this.service = service; }
    @GetMapping public List<BookDto> list() { return service.list(); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED) public BookDto create(@Valid @RequestBody BookRequest request) { return service.create(request); }
    @PutMapping("/{id}") public BookDto update(@PathVariable Long id, @Valid @RequestBody BookRequest request) { return service.update(id, request); }
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void delete(@PathVariable Long id) { service.delete(id); }
}
