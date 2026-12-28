package com.fishrunner.auth;

import com.fishrunner.auth.AuthDtos.*;
import com.fishrunner.auth.GoogleTokenVerifier.GoogleProfile;
import com.fishrunner.security.JwtService;
import com.fishrunner.user.AuthProvider;
import com.fishrunner.user.User;
import com.fishrunner.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;

@Service
public class AuthService {

    private static final int MAX_DISPLAY_NAME_LENGTH = 80;

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final GoogleTokenVerifier googleVerifier;

    public AuthService(UserRepository users, PasswordEncoder passwordEncoder,
                       JwtService jwtService, GoogleTokenVerifier googleVerifier) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.googleVerifier = googleVerifier;
    }

    public AuthResponse register(RegisterRequest request) {
        String email = normalise(request.email());
        if (users.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
        }
        User user = users.save(new User(email, request.displayName().trim(),
                passwordEncoder.encode(request.password()), AuthProvider.LOCAL));
        return startSession(user);
    }

    public AuthResponse login(LoginRequest request) {
        User user = users.findByEmailIgnoreCase(normalise(request.email()))
                .filter(candidate -> candidate.getPasswordHash() != null
                        && passwordEncoder.matches(request.password(), candidate.getPasswordHash()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
        return startSession(user);
    }

    public AuthResponse loginWithGoogle(GoogleLoginRequest request) {
        GoogleProfile profile = googleVerifier.verify(request.accessToken());
        String email = normalise(profile.email());
        User user = users.findByEmailIgnoreCase(email).orElseGet(() ->
                users.save(new User(email, truncate(profile.name()), null, AuthProvider.GOOGLE)));
        return startSession(user);
    }

    public UserView currentUser(Long userId) {
        return users.findById(userId).map(AuthService::toView)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Session no longer valid"));
    }

    private AuthResponse startSession(User user) {
        return new AuthResponse(jwtService.issueToken(user), toView(user));
    }

    private static UserView toView(User user) {
        return new UserView(user.getId(), user.getDisplayName(), user.getEmail());
    }

    private static String normalise(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private static String truncate(String name) {
        return name.length() <= MAX_DISPLAY_NAME_LENGTH ? name : name.substring(0, MAX_DISPLAY_NAME_LENGTH);
    }
}
