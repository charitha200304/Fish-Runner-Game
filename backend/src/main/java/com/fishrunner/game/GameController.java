package com.fishrunner.game;

import com.fishrunner.game.GameDtos.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class GameController {

    private final FishPuzzleService puzzleService;
    private final ScoreService scoreService;

    public GameController(FishPuzzleService puzzleService, ScoreService scoreService) {
        this.puzzleService = puzzleService;
        this.scoreService = scoreService;
    }

    @GetMapping("/game/puzzle")
    public PuzzleView newPuzzle() {
        return puzzleService.createPuzzle();
    }

    @PostMapping("/game/puzzle/answer")
    public AnswerResult checkAnswer(@Valid @RequestBody AnswerRequest request) {
        return new AnswerResult(puzzleService.checkAnswer(request.puzzleId(), request.answer()));
    }

    @PostMapping("/scores")
    @ResponseStatus(HttpStatus.CREATED)
    public void submitScore(@AuthenticationPrincipal Long userId, @Valid @RequestBody ScoreSubmission submission) {
        scoreService.record(userId, submission);
    }

    @GetMapping("/scores/leaderboard")
    public List<LeaderboardEntry> leaderboard() {
        return scoreService.topRuns();
    }
}
