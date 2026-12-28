package com.fishrunner.game;

import com.fishrunner.user.User;
import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "scores", indexes = @Index(name = "idx_scores_score", columnList = "score"))
public class Score {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    private int score;
    private int distance;
    private int puzzlesSolved;

    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    protected Score() {
    }

    public Score(User user, int score, int distance, int puzzlesSolved) {
        this.user = user;
        this.score = score;
        this.distance = distance;
        this.puzzlesSolved = puzzlesSolved;
    }

    public User getUser() { return user; }
    public int getScore() { return score; }
    public int getDistance() { return distance; }
}
