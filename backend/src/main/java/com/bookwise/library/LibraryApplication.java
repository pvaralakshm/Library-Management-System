package com.bookwise.library;

import com.bookwise.library.entity.User;
import com.bookwise.library.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@SpringBootApplication
public class LibraryApplication {
    public static void main(String[] args) {
        SpringApplication.run(LibraryApplication.class, args);
    }

    @Bean
    CommandLineRunner createInitialAdmin(UserRepository users, BCryptPasswordEncoder encoder,
                                         @Value("${library.admin.username}") String username,
                                         @Value("${library.admin.password}") String password) {
        return args -> {
            if (users.findByUsername(username).isEmpty()) {
                users.save(new User(username, encoder.encode(password)));
            }
        };
    }

    @Bean
    BCryptPasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
