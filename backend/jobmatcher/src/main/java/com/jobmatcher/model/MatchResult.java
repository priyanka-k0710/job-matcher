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

     public String getSuggestion() {
          return suggestion;
     }

     public void setSuggestion(String suggestion) {
          this.suggestion = suggestion;
     }
}