package com.jobmatcher;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class MatcherEndpointTests {
    @Autowired MockMvc mvc;

    @Test
    void healthEndpointResponds() throws Exception {
        mvc.perform(get("/api/health")).andExpect(status().isOk());
    }

    @Test
    void identifiesMissingSkillInSyntheticJob() throws Exception {
        mvc.perform(post("/api/match")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"resumeText\":\"Java Spring React\",\"jobDescription\":\"Java Spring React Docker\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.matchedSkills", hasItem("java")))
            .andExpect(jsonPath("$.missingSkills", hasItem("docker")))
            .andExpect(jsonPath("$.matchPercentage").isNumber());
    }

    @Test
    void exactMatchScoresOneHundred() throws Exception {
        mvc.perform(post("/api/match")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"resumeText\":\"Java Spring React\",\"jobDescription\":\"Java Spring React\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.matchPercentage").value(100.0))
            .andExpect(jsonPath("$.missingSkills").isEmpty());
    }

    @Test
    void rejectsBlankInput() throws Exception {
        mvc.perform(post("/api/match")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"resumeText\":\"  \",\"jobDescription\":\"Java\"}"))
            .andExpect(status().isBadRequest());
    }

    @Test
    void explainsOriginalScoreAndEvidence() throws Exception {
        mvc.perform(post("/api/match")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"resumeText\":\"Java Spring React\",\"jobDescription\":\"Java Spring React Docker\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.matchPercentage").value(76.59))
            .andExpect(jsonPath("$.scoreBreakdown.skillCoveragePercent").value(75.0))
            .andExpect(jsonPath("$.scoreBreakdown.textSimilarityPercent").isNumber())
            .andExpect(jsonPath("$.scoreBreakdown.textContribution").value(46.59))
            .andExpect(jsonPath("$.scoreBreakdown.skillContribution").value(30.0))
            .andExpect(jsonPath("$.scoreBreakdown.recognizedJobSkills").value(4))
            .andExpect(jsonPath("$.matchedSkillOccurrences.java").value(1))
            .andExpect(jsonPath("$.skillGapDetails[0].skill").value("docker"))
            .andExpect(jsonPath("$.skillGapDetails[0].jobOccurrences").value(1));
    }

    @Test
    void ranksMissingSkillsByJobMentions() throws Exception {
        mvc.perform(post("/api/match")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"resumeText\":\"Java Java React\",\"jobDescription\":\"Java Docker Docker Docker Kubernetes\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.skillGapDetails[0].skill").value("docker"))
            .andExpect(jsonPath("$.skillGapDetails[0].jobOccurrences").value(3))
            .andExpect(jsonPath("$.skillGapDetails[1].skill").value("kubernetes"))
            .andExpect(jsonPath("$.matchedSkillOccurrences.java").value(2));
    }

    @Test
    void handlesNoRecognizedJobSkills() throws Exception {
        mvc.perform(post("/api/match")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"resumeText\":\"creative story\",\"jobDescription\":\"creative story\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.matchPercentage").value(60.0))
            .andExpect(jsonPath("$.scoreBreakdown.recognizedJobSkills").value(0))
            .andExpect(jsonPath("$.scoreBreakdown.skillContribution").value(0.0));
    }

    @Test
    void rejectsOversizedInputs() throws Exception {
        mvc.perform(post("/api/match")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"resumeText\":\"" + "a".repeat(30001) + "\",\"jobDescription\":\"Java\"}"))
            .andExpect(status().isPayloadTooLarge());
    }
}
