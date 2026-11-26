package com.bookwise.library.controller;

import com.bookwise.library.dto.DashboardDto;
import com.bookwise.library.service.DashboardService;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class DashboardController {
    private final DashboardService service;
    public DashboardController(DashboardService service) { this.service = service; }
    @GetMapping("/dashboard") public DashboardDto dashboard() { return service.getDashboard(); }
    @GetMapping("/reports") public Map<String, Long> reports() { return service.getReport(); }
}
