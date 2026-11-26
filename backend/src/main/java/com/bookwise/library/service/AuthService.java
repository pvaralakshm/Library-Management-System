package com.bookwise.library.service;

import com.bookwise.library.entity.User;
import com.bookwise.library.exception.ApiException;
import com.bookwise.library.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import java.time.Instant;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class AuthService {
    private static final long SESSION_SECONDS = 8 * 60 * 60;
    private final UserRepository users;
    private final BCryptPasswordEncoder encoder;
    private final ConcurrentHashMap<String, Session> sessions = new ConcurrentHashMap<>();

    public AuthService(UserRepository users, BCryptPasswordEncoder encoder) { this.users = users; this.encoder = encoder; }

    public String login(String username, String password) {
        User user = users.findByUsername(username)
            .filter(candidate -> encoder.matches(password, candidate.getPasswordHash()))
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid username or password."));
        String token = UUID.randomUUID().toString();
        sessions.put(token, new Session(user.getUsername(), Instant.now().plusSeconds(SESSION_SECONDS)));
        return token;
    }

    public boolean isValid(String token) {
        Session session = sessions.get(token);
        if (session == null) return false;
        if (session.expiresAt().isBefore(Instant.now())) { sessions.remove(token); return false; }
        return true;
    }

    public void logout(String token) { sessions.remove(token); }
    private record Session(String username, Instant expiresAt) {}
}
