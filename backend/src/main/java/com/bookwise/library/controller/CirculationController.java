package com.bookwise.library.controller;

import com.bookwise.library.dto.*;
import com.bookwise.library.service.CirculationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
public class CirculationController {
    private final CirculationService service;
    public CirculationController(CirculationService service) { this.service = service; }

    @GetMapping("/api/issues") public List<IssueDto> issues() { return service.activeIssues(); }
    @PostMapping("/api/issues") @ResponseStatus(HttpStatus.CREATED) public IssueDto issue(@Valid @RequestBody IssueRequest request) { return service.issue(request); }
    @GetMapping("/api/returns") public List<ReturnDto> returns() { return service.returnHistory(); }
    @PostMapping("/api/returns") @ResponseStatus(HttpStatus.CREATED) public ReturnDto returnBook(@Valid @RequestBody ReturnRequest request) { return service.returnBook(request); }
}
