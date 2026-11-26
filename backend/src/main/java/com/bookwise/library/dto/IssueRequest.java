package com.bookwise.library.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record IssueRequest(@NotNull Long studentId, @NotNull Long bookId, @NotNull LocalDate issueDate, @NotNull LocalDate dueDate) {}
