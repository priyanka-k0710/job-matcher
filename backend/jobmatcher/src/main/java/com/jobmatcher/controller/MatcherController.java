package com.jobmatcher.controller;

import com.jobmatcher.model.MatchRequest;
import com.jobmatcher.model.MatchResult;
import com.jobmatcher.service.MatcherService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*") // Allow React dev server on port 3000/5173
public class MatcherController {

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
          MatchResult result = matcherService.match(request);
          return ResponseEntity.ok(result);
     }
}