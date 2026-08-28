package com.jobmatcher.util;

import java.util.*;
import java.util.stream.Collectors;

/**
 * TF-IDF inspired keyword extractor.
 *
 * TF = term frequency within the document
 * IDF = log( (N+1) / (df+1) ) + 1 — smoothed so rare terms score higher
 *
 * We treat the resume + job description as our mini "corpus" (N=2).
 */
public class TfIdfUtil {

     // Common English stop-words to ignore
     private static final Set<String> STOP_WORDS = new HashSet<>(Arrays.asList(
               "a", "an", "the", "and", "or", "but", "in", "on", "at", "to", "for", "of", "with",
               "by", "from", "up", "about", "into", "through", "is", "are", "was", "were", "be",
               "been", "being", "have", "has", "had", "do", "does", "did", "will", "would", "could",
               "should", "may", "might", "must", "shall", "can", "need", "dare", "used", "ought",
               "i", "me", "my", "myself", "we", "our", "ours", "you", "your", "he", "she", "it", "its",
               "they", "them", "their", "what", "which", "who", "whom", "this", "that", "these",
               "those", "am", "if", "as", "not", "no", "nor", "so", "yet", "both", "either", "neither",
               "than", "then", "since", "while", "although", "though", "because", "however",
               "therefore", "thus", "hence", "also", "too", "just", "only", "more", "most", "very",
               "such", "same", "any", "all", "each", "every", "other", "another", "own", "few",
               "over", "under", "again", "further", "once", "here", "there", "when", "where", "why",
               "how", "during", "before", "after", "above", "below", "between", "out", "off",
               "within", "without", "along", "following", "across", "behind", "beyond", "plus",
               "except", "up", "down", "use", "using", "used", "make", "made", "work", "worked",
               "working", "new", "well", "get", "got", "set", "put", "etc", "per", "via", "ie", "eg"));

     /**
      * Tokenise text → lower-case alphabetic tokens, drop stop-words & short tokens.
      */
     public static List<String> tokenize(String text) {
          if (text == null || text.isBlank())
               return Collections.emptyList();
          return Arrays.stream(text.toLowerCase().split("[^a-z]+"))
                    .filter(t -> t.length() > 2 && !STOP_WORDS.contains(t))
                    .collect(Collectors.toList());
     }

     /**
      * Term-frequency map: count of each token / total tokens.
      */
     public static Map<String, Double> computeTF(List<String> tokens) {
          Map<String, Double> tf = new HashMap<>();
          if (tokens.isEmpty())
               return tf;
          for (String token : tokens) {
               tf.merge(token, 1.0, Double::sum);
          }
          int total = tokens.size();
          tf.replaceAll((k, v) -> v / total);
          return tf;
     }

     /**
      * Smoothed IDF over a tiny corpus of two documents.
      * idf(t) = log( (N+1)/(df+1) ) + 1
      */
     public static Map<String, Double> computeIDF(List<List<String>> corpus) {
          int N = corpus.size();
          Map<String, Integer> df = new HashMap<>();
          for (List<String> doc : corpus) {
               Set<String> unique = new HashSet<>(doc);
               for (String term : unique) {
                    df.merge(term, 1, Integer::sum);
               }
          }
          Map<String, Double> idf = new HashMap<>();
          for (Map.Entry<String, Integer> e : df.entrySet()) {
               idf.put(e.getKey(), Math.log((double) (N + 1) / (e.getValue() + 1)) + 1.0);
          }
          return idf;
     }

     /**
      * TF-IDF scores for one document given pre-computed IDF.
      */
     public static Map<String, Double> computeTfIdf(Map<String, Double> tf, Map<String, Double> idf) {
          Map<String, Double> tfidf = new HashMap<>();
          for (Map.Entry<String, Double> e : tf.entrySet()) {
               double idfVal = idf.getOrDefault(e.getKey(), 1.0);
               tfidf.put(e.getKey(), e.getValue() * idfVal);
          }
          return tfidf;
     }

     /**
      * Returns top-N terms by TF-IDF score, sorted descending.
      */
     public static Map<String, Double> topN(Map<String, Double> tfidf, int n) {
          return tfidf.entrySet().stream()
                    .sorted(Map.Entry.<String, Double>comparingByValue().reversed())
                    .limit(n)
                    .collect(Collectors.toMap(
                              Map.Entry::getKey,
                              e -> Math.round(e.getValue() * 10000.0) / 10000.0,
                              (a, b) -> a,
                              LinkedHashMap::new));
     }

     /**
      * Compute cosine similarity between two TF-IDF vectors.
      */
     public static double cosineSimilarity(Map<String, Double> vecA, Map<String, Double> vecB) {
          Set<String> allTerms = new HashSet<>();
          allTerms.addAll(vecA.keySet());
          allTerms.addAll(vecB.keySet());

          double dot = 0, normA = 0, normB = 0;
          for (String term : allTerms) {
               double a = vecA.getOrDefault(term, 0.0);
               double b = vecB.getOrDefault(term, 0.0);
               dot += a * b;
               normA += a * a;
               normB += b * b;
          }
          if (normA == 0 || normB == 0)
               return 0.0;
          return dot / (Math.sqrt(normA) * Math.sqrt(normB));
     }
}