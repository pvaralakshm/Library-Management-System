package com.bookwise.library.dto;

import jakarta.validation.constraints.*;

public record StudentRequest(
    @NotBlank @Size(max = 140) String name,
    @NotBlank @Size(max = 40) String studentCode,
    @NotBlank @Email @Size(max = 180) String email,
    @Size(max = 40) String phone,
    @Size(max = 120) String course
) {}
