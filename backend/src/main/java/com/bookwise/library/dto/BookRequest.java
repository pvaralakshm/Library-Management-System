package com.bookwise.library.dto;

import jakarta.validation.constraints.*;

public record BookRequest(
    @NotBlank @Size(max = 200) String title,
    @NotBlank @Size(max = 160) String author,
    @NotBlank @Size(max = 32) String isbn,
    @NotBlank @Size(max = 80) String category,
    @Min(1) @Max(100000) int totalCopies
) {}
