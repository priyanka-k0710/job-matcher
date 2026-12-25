package com.jobmatcher.model;

import java.util.List;
import java.util.Map;

public class MatchResult {
     private double matchPercentage;
     private List<String> matchedSkills;
     private List<String> missingSkills;
     private List<String> resumeKeywords;
     private List<String> jobKeywords;
     private Map<String, Double> topJobTermsTfIdf;
     private String matchLevel; // EXCELLENT / GOOD / FAIR / LOW
     private String suggestion;
     private ScoreBreakdown scoreBreakdown;
     private List<SkillGap> skillGapDetails;
     private Map<String, Integer> matchedSkillOccurrences;

     public record ScoreBreakdown(double textSimilarityPercent, double skillCoveragePercent,
                                  double textContribution, double skillContribution,
                                  int recognizedJobSkills, int matchedJobSkills) {}
     public record SkillGap(String skill, int jobOccurrences, String action) {}

     public MatchResult() {
     }

     // ── Getters & Setters ──────────────────────────────────────────────────────

     public double getMatchPercentage() {
          return matchPercentage;
     }

     public void setMatchPercentage(double matchPercentage) {
          this.matchPercentage = matchPercentage;
     }

     public List<String> getMatchedSkills() {
          return matchedSkills;
     }

     public void setMatchedSkills(List<String> matchedSkills) {
          this.matchedSkills = matchedSkills;
     }

     public List<String> getMissingSkills() {
          return missingSkills;
     }

     public void setMissingSkills(List<String> missingSkills) {
          this.missingSkills = missingSkills;
     }

     public List<String> getResumeKeywords() {
          return resumeKeywords;
     }

     public void setResumeKeywords(List<String> resumeKeywords) {
          this.resumeKeywords = resumeKeywords;
     }

     public List<String> getJobKeywords() {
          return jobKeywords;
     }

     public void setJobKeywords(List<String> jobKeywords) {
          this.jobKeywords = jobKeywords;
     }

     public Map<String, Double> getTopJobTermsTfIdf() {
          return topJobTermsTfIdf;
     }

     public void setTopJobTermsTfIdf(Map<String, Double> topJobTermsTfIdf) {
          this.topJobTermsTfIdf = topJobTermsTfIdf;
     }

     public String getMatchLevel() {
          return matchLevel;
     }

     public void setMatchLevel(String matchLevel) {
          this.matchLevel = matchLevel;
     }

     public ScoreBreakdown getScoreBreakdown() { return scoreBreakdown; }
     public void setScoreBreakdown(ScoreBreakdown scoreBreakdown) { this.scoreBreakdown = scoreBreakdown; }
     public List<SkillGap> getSkillGapDetails() { return skillGapDetails; }
     public void setSkillGapDetails(List<SkillGap> skillGapDetails) { this.skillGapDetails = skillGapDetails; }
     public Map<String, Integer> getMatchedSkillOccurrences() { return matchedSkillOccurrences; }
     public void setMatchedSkillOccurrences(Map<String, Integer> matchedSkillOccurrences) { this.matchedSkillOccurrences = matchedSkillOccurrences; }

     public String getSuggestion() {
          return suggestion;
     }

     public void setSuggestion(String suggestion) {
          this.suggestion = suggestion;
     }
}