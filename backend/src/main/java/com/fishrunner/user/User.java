package com.fishrunner.user;

import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false, length = 80)
    private String displayName;

    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AuthProvider provider;

    protected User() {
    }

    public User(String email, String displayName, String passwordHash, AuthProvider provider) {
        this.email = email;
        this.displayName = displayName;
        this.passwordHash = passwordHash;
        this.provider = provider;
    }

    public Long getId() { return id; }
    public String getEmail() { return email; }
    public String getDisplayName() { return displayName; }
    public String getPasswordHash() { return passwordHash; }
    public AuthProvider getProvider() { return provider; }
}
