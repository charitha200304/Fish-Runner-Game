package com.fishrunner.game;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class GameDtos {
    private GameDtos() {}

    public record PuzzleView(String puzzleId, String imageUrl) {}

    public record AnswerRequest(@NotBlank String puzzleId, @NotBlank @Size(max = 10) String answer) {}

    public record AnswerResult(boolean correct) {}

    public record ScoreSubmission(
            @Min(0) @Max(1_000_000) int score,
            @Min(0) @Max(1_000_000) int distance,
            @Min(0) @Max(10_000) int puzzlesSolved) {}

    public record LeaderboardEntry(String displayName, int score, int distance) {}
}
