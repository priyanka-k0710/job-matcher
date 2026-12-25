package com.jobmatcher.service;

import com.jobmatcher.model.MatchRequest;
import com.jobmatcher.model.MatchResult;
import com.jobmatcher.util.TfIdfUtil;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class MatcherService {

     // Tech-skill vocabulary — these receive a scoring boost when matched
     private static final Set<String> TECH_SKILLS = new HashSet<>(Arrays.asList(
               "java", "python", "javascript", "typescript", "nodejs", "node", "expressjs", "express",
               "react", "angular", "vue", "spring", "springboot", "hibernate", "maven", "gradle",
               "sql", "mysql", "postgresql", "mongodb", "redis", "elasticsearch", "firebase",
               "rest", "restapi", "graphql", "soap", "microservices", "kafka", "rabbitmq",
               "docker", "kubernetes", "aws", "azure", "gcp", "linux", "git", "github", "gitlab",
               "html", "css", "sass", "tailwind", "bootstrap", "webpack", "npm", "yarn",
               "android", "ios", "flutter", "reactnative", "swift", "kotlin",
               "machine", "learning", "deeplearning", "tensorflow", "pytorch", "scikit",
               "nlp", "gemini", "openai", "langchain", "rag", "llm", "generativeai", "genai",
               "jwt", "oauth", "security", "encryption", "api", "backend", "frontend", "fullstack",
               "devops", "cicd", "jenkins", "terraform", "ansible", "prometheus", "grafana",
               "agile", "scrum", "tdd", "dsa", "algorithms", "datastructures", "oop",
               "dbms", "operatingsystems", "networking", "cloud", "microservice", "serverless",
               "prisma", "orm", "postman", "copilot", "cursor", "tfidf", "semantic", "matching"));

     public MatchResult match(MatchRequest request) {

          // ── 1. Tokenise ────────────────────────────────────────────────────────
          List<String> resumeTokens = TfIdfUtil.tokenize(request.getResumeText());
          List<String> jobTokens = TfIdfUtil.tokenize(request.getJobDescription());

          // ── 2. TF ──────────────────────────────────────────────────────────────
          Map<String, Double> resumeTF = TfIdfUtil.computeTF(resumeTokens);
          Map<String, Double> jobTF = TfIdfUtil.computeTF(jobTokens);

          // ── 3. IDF over the mini corpus ────────────────────────────────────────
          Map<String, Double> idf = TfIdfUtil.computeIDF(
                    Arrays.asList(resumeTokens, jobTokens));

          // ── 4. TF-IDF vectors ─────────────────────────────────────────────────
          Map<String, Double> resumeTfIdf = TfIdfUtil.computeTfIdf(resumeTF, idf);
          Map<String, Double> jobTfIdf = TfIdfUtil.computeTfIdf(jobTF, idf);

          // ── 5. Top keywords ────────────────────────────────────────────────────
          List<String> resumeKeywords = new ArrayList<>(TfIdfUtil.topN(resumeTfIdf, 20).keySet());
          List<String> jobKeywords = new ArrayList<>(TfIdfUtil.topN(jobTfIdf, 20).keySet());

          // ── 6. Skill sets (intersect with TECH_SKILLS vocab) ──────────────────
          Set<String> resumeSkills = extractSkills(resumeTokens);
          Set<String> jobSkills = extractSkills(jobTokens);

          List<String> matched = resumeSkills.stream()
                    .filter(jobSkills::contains)
                    .sorted()
                    .collect(Collectors.toList());

          List<String> missing = jobSkills.stream()
                    .filter(s -> !resumeSkills.contains(s))
                    .sorted()
                    .collect(Collectors.toList());

          // ── 7. Score = cosine similarity (60%) + skill-overlap ratio (40%) ────
          double cosine = TfIdfUtil.cosineSimilarity(resumeTfIdf, jobTfIdf);
          double skillRatio = jobSkills.isEmpty() ? 0.0
                    : (double) matched.size() / jobSkills.size();

          double rawScore = (cosine * 0.60) + (skillRatio * 0.40);
          double matchPct = Math.min(100.0, Math.round(rawScore * 100 * 100.0) / 100.0);

          // ── 8. Build result ────────────────────────────────────────────────────
          MatchResult result = new MatchResult();
          result.setMatchPercentage(matchPct);
          result.setMatchedSkills(matched);
          result.setMissingSkills(missing);
          result.setResumeKeywords(resumeKeywords);
          result.setJobKeywords(jobKeywords);
          result.setTopJobTermsTfIdf(TfIdfUtil.topN(jobTfIdf, 15));
          result.setMatchLevel(getMatchLevel(matchPct));
          result.setSuggestion(buildSuggestion(matchPct, missing));
          // Explain the original score without changing its TF-IDF/skill weighting.
          result.setScoreBreakdown(new MatchResult.ScoreBreakdown(
                    roundTwo(cosine * 100), roundTwo(skillRatio * 100),
                    roundTwo(cosine * 60), roundTwo(skillRatio * 40), jobSkills.size(), matched.size()));
          Map<String, Integer> matchedEvidence = new LinkedHashMap<>();
          matched.forEach(skill -> matchedEvidence.put(skill, countSkill(resumeTokens, skill)));
          result.setMatchedSkillOccurrences(matchedEvidence);
          result.setSkillGapDetails(missing.stream()
                    .map(skill -> new MatchResult.SkillGap(skill, countSkill(jobTokens, skill), skillAction(skill)))
                    .sorted(Comparator.comparingInt(MatchResult.SkillGap::jobOccurrences).reversed()
                              .thenComparing(MatchResult.SkillGap::skill))
                    .toList());

          return result;
     }

     // ── Helpers ──────────────────────────────────────────────────────────────

     private double roundTwo(double value) { return Math.round(value * 100.0) / 100.0; }

     private int countSkill(List<String> tokens, String skill) {
          return (int) tokens.stream().map(t -> t.replaceAll("[^a-z]", ""))
                    .filter(skill::equals).count();
     }

     private String skillAction(String skill) {
          return switch (skill) {
               case "docker" -> "Containerize a small app and document its build and run commands.";
               case "kubernetes" -> "Deploy a sample container with a Deployment and Service; explain health and scaling.";
               case "git", "github", "gitlab" -> "Show a repository with clear commits, branches and a reviewed change.";
               case "sql", "postgresql", "mysql" -> "Build a small database-backed feature and document its queries and schema.";
               case "react", "angular", "vue" -> "Build an interactive component with state, API data and a tested user flow.";
               case "java", "spring", "springboot" -> "Build a small Java API with validation and endpoint tests.";
               case "python" -> "Build a reproducible Python feature with tests and usage documentation.";
               case "aws", "azure", "gcp", "cloud" -> "Deploy a small service and document hosting, configuration and cost controls.";
               case "rest", "restapi", "api", "backend" -> "Implement a small REST endpoint with input validation, errors and tests.";
               case "rag", "langchain", "llm", "nlp" -> "Build a small text-processing demo and evaluate its results on examples.";
               case "javascript", "typescript", "frontend" -> "Build and test an interface that handles loading, errors and empty data.";
               default -> "Create a small demonstrable project or exercise using this skill, then document your actual contribution.";
          };
     }

     private Set<String> extractSkills(List<String> tokens) {
          // Normalise compound tokens like "nodejs" → match "node"
          return tokens.stream()
                    .map(t -> t.replaceAll("[^a-z]", ""))
                    .filter(TECH_SKILLS::contains)
                    .collect(Collectors.toSet());
     }

     private String getMatchLevel(double pct) {
          if (pct >= 75)
               return "EXCELLENT";
          if (pct >= 55)
               return "GOOD";
          if (pct >= 35)
               return "FAIR";
          return "LOW";
     }

     private String buildSuggestion(double pct, List<String> missing) {
          if (pct >= 75) {
               return "Great match! Your profile aligns very well with this role. Tailor your resume bullet points to highlight these exact keywords.";
          }
          if (pct >= 55) {
               String top = missing.isEmpty() ? "role-specific projects"
                         : missing.subList(0, Math.min(3, missing.size()))
                                   .stream().collect(Collectors.joining(", "));
               return "Good match. Consider adding experience or projects around: " + top + ".";
          }
          if (pct >= 35) {
               return "Fair match. Focus on upskilling in: "
                         + (missing.isEmpty() ? "the key technologies mentioned"
                                   : String.join(", ", missing.subList(0, Math.min(5, missing.size()))))
                         + " to become a stronger candidate.";
          }
          return "Low match. The job requires skills not prominently reflected in your resume. Consider bridging the gap with targeted courses or projects.";
     }
}