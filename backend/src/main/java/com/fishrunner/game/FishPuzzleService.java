package com.fishrunner.game;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fishrunner.game.GameDtos.PuzzleView;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class FishPuzzleService {

    private record PendingPuzzle(String solution, Instant expiresAt) {}

    private static final Duration PUZZLE_LIFETIME = Duration.ofMinutes(5);

    private final Map<String, PendingPuzzle> pendingPuzzles = new ConcurrentHashMap<>();
    private final RestClient http = RestClient.create();
    private final ObjectMapper objectMapper;
    private final String fishApiUrl;

    public FishPuzzleService(ObjectMapper objectMapper, @Value("${app.fish-api.url}") String fishApiUrl) {
        this.objectMapper = objectMapper;
        this.fishApiUrl = fishApiUrl;
    }

    public PuzzleView createPuzzle() {
        evictExpired();
        JsonNode payload = fetchFromFishApi();

        String imageUrl = payload.path("question").asText();
        String solution = payload.hasNonNull("solution") ? payload.path("solution").asText()
                : payload.hasNonNull("fish") ? payload.path("fish").asText()
                : payload.hasNonNull("chest") ? payload.path("chest").asText()
                : "";

        if (imageUrl.isBlank() || solution.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Fish API returned an unexpected response");
        }

        String puzzleId = UUID.randomUUID().toString();
        pendingPuzzles.put(puzzleId, new PendingPuzzle(solution, Instant.now().plus(PUZZLE_LIFETIME)));
        return new PuzzleView(puzzleId, imageUrl);
    }

    public boolean checkAnswer(String puzzleId, String answer) {
        PendingPuzzle puzzle = pendingPuzzles.remove(puzzleId);
        return puzzle != null
                && puzzle.expiresAt().isAfter(Instant.now())
                && puzzle.solution().equals(answer.trim());
    }

    private JsonNode fetchFromFishApi() {
        try {
            String body = http.get().uri(fishApiUrl).retrieve().body(String.class);
            return objectMapper.readTree(body);
        } catch (RestClientException | IOException | IllegalArgumentException failure) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "The fish puzzle service is unavailable");
        }
    }

    private void evictExpired() {
        Instant now = Instant.now();
        pendingPuzzles.values().removeIf(puzzle -> puzzle.expiresAt().isBefore(now));
    }
}
