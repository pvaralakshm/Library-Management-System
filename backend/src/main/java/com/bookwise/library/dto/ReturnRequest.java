package com.bookwise.library.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record ReturnRequest(@NotNull Long issueId, @NotNull LocalDate returnDate) {}
