package com.bookwise.library.controller;

import com.bookwise.library.dto.AuthResponse;
import com.bookwise.library.dto.LoginRequest;
import com.bookwise.library.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService auth;
    public AuthController(AuthService auth) { this.auth = auth; }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return new AuthResponse(auth.login(request.username(), request.password()), request.username());
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(@RequestHeader(value = "Authorization", required = false) String authorization) {
        if (authorization != null && authorization.startsWith("Bearer ")) auth.logout(authorization.substring(7));
        return ResponseEntity.noContent().build();
    }
}
