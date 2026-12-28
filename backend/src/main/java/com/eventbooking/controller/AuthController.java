
package com.eventbooking.controller;

import com.eventbooking.dto.RegisterRequest;
import com.eventbooking.dto.LoginRequest;
import com.eventbooking.model.User;
import com.eventbooking.repository.UserRepository;
import com.eventbooking.security.JwtService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    // TEST API
    @GetMapping("/test")
    public ResponseEntity<?> test() {
        return ResponseEntity.ok(
            Map.of("message", "Auth Controller is working!")
        );
    }

    // REGISTER API
    @PostMapping("/register")
    public ResponseEntity<?> register(
            @RequestBody RegisterRequest request) {

        if (request.getName() == null ||
            request.getName().isBlank() ||
            request.getEmail() == null ||
            request.getEmail().isBlank() ||
            request.getPassword() == null ||
            request.getPassword().length() < 6) {

            return ResponseEntity.badRequest().body(
                Map.of("message", "Invalid registration details.")
            );
        }

        String email = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(email)) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(
                Map.of("message", "Email is already registered.")
            );
        }

        User user = new User();
        user.setName(request.getName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole("USER");

        userRepository.save(user);

        return ResponseEntity.status(HttpStatus.CREATED).body(
            Map.of(
                "message", "Registration successful!",
                "name", user.getName(),
                "email", user.getEmail()
            )
        );
    }

    // LOGIN API
    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest request) {

        if (request.getEmail() == null ||
            request.getPassword() == null) {

            return ResponseEntity.badRequest().body(
                Map.of("message", "Email and password are required.")
            );
        }

        String email = request.getEmail().trim().toLowerCase();

        var userOptional = userRepository.findByEmail(email);

        if (userOptional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                Map.of("message", "Invalid email or password.")
            );
        }

        User user = userOptional.get();

        if (!passwordEncoder.matches(
                request.getPassword(), user.getPassword())) {

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                Map.of("message", "Invalid email or password.")
            );
        }

        String token = jwtService.generateToken(user);

        return ResponseEntity.ok(
            Map.of(
                "message", "Login successful!",
                "token", token,
                "name", user.getName(),
                "email", user.getEmail(),
                "role", user.getRole()
            )
        );
    }

    // JWT PROTECTED PROFILE API
    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(
            Authentication authentication) {

        if (authentication == null ||
            !authentication.isAuthenticated()) {

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                Map.of("message", "Unauthorized")
            );
        }

        User user = (User) authentication.getPrincipal();

        return ResponseEntity.ok(
            Map.of(
                "message", "Profile accessed successfully!",
                "name", user.getName(),
                "email", user.getEmail(),
                "role", user.getRole()
            )
        );
    }
}
