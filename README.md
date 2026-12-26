# Job Matcher System

**Advanced portfolio version:** browser-side PDF/DOCX/TXT import, transparent scoring, skill evidence, ranked improvement plan, responsive UI and downloadable report. See [Advanced review guide](ADVANCED.md) for limits, testing, deployment and AI-assisted contribution details.

A full-stack web application that compares resume text with a job description and provides a match score, matched skills, missing skills, and keyword insights.

**[Live demo](https://job-matcher-mirai-demo.onrender.com/)** · [Original implementation before enhancements](https://github.com/priyanka-k0710/job-matcher/tree/6381e2fb416a7f54437fca064c71b93c13a642f2)

Try **Load sample data → Analyze match**. The free-hosted app may take about a minute to wake after inactivity. Use synthetic text rather than personal resumes.

## Overview

The Job Matcher System helps job seekers understand how closely their resume aligns with a target role. Users paste their resume text and a job description into the React interface. The Spring Boot backend processes both texts and returns an analysis.

The matching score combines:

- **TF-IDF cosine similarity (60%)** to compare the text vectors.
- **Skill overlap (40%)** to measure how many recognised job-related skills from the job description also appear in the resume.

The skill comparison uses a predefined technology and skill vocabulary in the backend. This is a keyword-based matching tool, not an AI/LLM-based semantic evaluator.

## Features

- Compare resume text with a job description.
- Calculate an overall match percentage.
- Classify the result as **EXCELLENT**, **GOOD**, **FAIR**, or **LOW**.
- Display matched skills and missing skills.
- Extract and display important resume and job-description keywords.
- Visualise top job-description terms by TF-IDF score.
- Provide a suggestion based on the match result.
- Load sample resume and job-description text to try the interface.
- Reset the inputs and results.
- Import PDF, DOCX or TXT resumes in the browser and review the extracted text.
- Explain the score contribution from text similarity and skill overlap.
- View prioritized skill gaps, evidence, learning suggestions and download a local report.

## Technology Stack

### Frontend
- React
- JavaScript
- Vite
- Axios
- HTML and CSS

### Backend
- Java 17
- Spring Boot 3.2.0
- Spring Boot Web (REST API)
- Apache OpenNLP dependency

### Text Processing
- Tokenisation and stop-word removal
- Term Frequency (TF)
- Inverse Document Frequency (IDF)
- TF-IDF vectors
- Cosine similarity
- Skill keyword matching

## How the Matching Works

1. The user enters resume text and a job description.
2. The backend converts the text to lowercase tokens and removes stop words and short tokens.
3. It calculates TF and smoothed IDF values for the two documents, then creates TF-IDF vectors.
4. It calculates cosine similarity between the resume and job-description vectors.
5. It identifies recognised skills using a predefined skill vocabulary and finds matched and missing skills.
6. It combines the scores: **60% cosine similarity + 40% skill-overlap ratio**.
7. The frontend displays the score, match level, skill gaps, keywords, and a suggestion.

**Note:** The score is a heuristic indicator based on the implemented text and skill matching logic. It should not be treated as a hiring decision or a measure of a candidate's complete ability.

## Project Structure

```text
job-matcher/
├── backend/
│   └── jobmatcher/
│       ├── pom.xml
│       └── src/
│           └── main/
│               ├── java/com/jobmatcher/
│               │   ├── controller/
│               │   ├── model/
│               │   ├── service/
│               │   └── util/
│               └── resources/
│                   └── application.properties
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Prerequisites

- Java Development Kit (JDK) 17
- Node.js and npm
- Git

## Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/priyanka-k0710/job-matcher.git
cd job-matcher
```

### 2. Start the backend

Open a terminal:

```bash
cd backend/jobmatcher
```

On Windows PowerShell:

```powershell
.\mvnw.cmd spring-boot:run
```

On macOS/Linux:

```bash
./mvnw spring-boot:run
```

The Spring Boot API runs on **http://localhost:8081**.

Health check:

```text
GET http://localhost:8081/api/health
```

### 3. Start the frontend

Open a second terminal from the repository root:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite development URL shown in the terminal. The project configures the frontend development server on **http://localhost:3000** and proxies `/api` requests to the backend on port `8081`.

## API

### Health check

```http
GET /api/health
```

### Match resume with job description

```http
POST /api/match
Content-Type: application/json
```

Request body:

```json
{
  "resumeText": "Java developer with Spring Boot and REST API experience.",
  "jobDescription": "Looking for a Java developer with Spring Boot and REST API skills."
}
```

The response includes:

- `matchPercentage`
- `matchedSkills`
- `missingSkills`
- `resumeKeywords`
- `jobKeywords`
- `topJobTermsTfIdf`
- `matchLevel`
- `suggestion`
- `scoreBreakdown`, `matchedSkillOccurrences`, and `skillGapDetails`

Both input fields are required. The API returns **400 Bad Request** if either field is blank or missing, and **413 Payload Too Large** if either text exceeds 30,000 characters.

## Current Scope

- The application accepts pasted text and supports browser-side PDF/DOCX/TXT extraction. No file is sent to the backend; the reviewed text is submitted on analysis.
- Skill detection is based on a predefined vocabulary.
- The matching approach uses TF-IDF, cosine similarity, and skill overlap; it does not use a trained machine-learning model or an LLM.

## Possible Future Improvements

- Explore OCR for scanned resumes, with clearly documented privacy and processing limits.
- Expand and maintain the skill vocabulary.
- Explore semantic similarity methods for matching related skills and experience.
- Add broader test cases and improve skill synonym handling.

## Author

**Priyanka Kaushal**

GitHub: [priyanka-k0710](https://github.com/priyanka-k0710)
