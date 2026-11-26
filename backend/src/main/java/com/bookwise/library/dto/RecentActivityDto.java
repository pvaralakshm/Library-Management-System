package com.bookwise.library.dto;

import java.time.LocalDate;

public record RecentActivityDto(Long id, String bookTitle, String studentName, LocalDate issueDate, String status, String action) {}
