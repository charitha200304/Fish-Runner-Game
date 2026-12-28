package com.fishrunner.game;

import com.fishrunner.game.GameDtos.LeaderboardEntry;
import com.fishrunner.game.GameDtos.ScoreSubmission;
import com.fishrunner.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ScoreService {

    private final ScoreRepository scores;
    private final UserRepository users;

    public ScoreService(ScoreRepository scores, UserRepository users) {
        this.scores = scores;
        this.users = users;
    }

    @Transactional
    public void record(Long userId, ScoreSubmission submission) {
        scores.save(new Score(users.getReferenceById(userId),
                submission.score(), submission.distance(), submission.puzzlesSolved()));
    }

    @Transactional(readOnly = true)
    public List<LeaderboardEntry> topRuns() {
        return scores.findTop10ByOrderByScoreDesc().stream()
                .map(run -> new LeaderboardEntry(run.getUser().getDisplayName(), run.getScore(), run.getDistance()))
                .toList();
    }
}
