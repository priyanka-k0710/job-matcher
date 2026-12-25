package com.jobmatcher.controller;

import com.jobmatcher.model.MatchRequest;
import com.jobmatcher.model.MatchResult;
import com.jobmatcher.service.MatcherService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class MatcherController {
     private static final int MAX_TEXT_CHARS = 30_000;

     private final MatcherService matcherService;

     public MatcherController(MatcherService matcherService) {
          this.matcherService = matcherService;
     }

     /** Health-check endpoint */
     @GetMapping("/health")
     public ResponseEntity<String> health() {
          return ResponseEntity.ok("Job Matcher API is running ✓");
     }

     /**
      * POST /api/match
      * Body: { "resumeText": "...", "jobDescription": "..." }
      */
     @PostMapping("/match")
     public ResponseEntity<MatchResult> match(@RequestBody MatchRequest request) {
          if (request.getResumeText() == null || request.getResumeText().isBlank() ||
                    request.getJobDescription() == null || request.getJobDescription().isBlank()) {
               return ResponseEntity.badRequest().build();
          }
          if (request.getResumeText().length() > MAX_TEXT_CHARS ||
                    request.getJobDescription().length() > MAX_TEXT_CHARS) {
               return ResponseEntity.status(413).build();
          }
          MatchResult result = matcherService.match(request);
          return ResponseEntity.ok(result);
     }
}