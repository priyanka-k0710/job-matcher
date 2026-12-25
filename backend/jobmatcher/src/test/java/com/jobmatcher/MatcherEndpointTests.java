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
}
