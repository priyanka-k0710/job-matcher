# Job Matcher: portfolio demo

This portfolio version preserves the existing React UI and Java/Spring Boot matching algorithm. The UI is now served from the same Java service as `/api/match`, avoiding cross-origin and development-proxy issues. No API keys or database are needed. The advanced application is on `main`; the [original implementation](https://github.com/priyanka-k0710/job-matcher/tree/6381e2fb416a7f54437fca064c71b93c13a642f2) remains in the Git history. Hosting setup and demo copy are deployment preparation, not additions to the original algorithm.

**[Open the live demo](https://job-matcher-mirai-demo.onrender.com/)**.

## Deploy without separate frontend/backend hosting

[Deploy the mirai-demo branch on Render](https://render.com/deploy?repo=https%3A%2F%2Fgithub.com%2Fpriyanka-k0710%2Fjob-matcher%2Ftree%2Fmirai-demo).

Sign into Render, review the Blueprint, check that the service plan says **Free** and there are no added paid services or billing requirements, and deploy. Wait for the health check and open the new `onrender.com` URL. Do not share the Deploy button itself with the reviewer; share the service URL after testing it. Free services can sleep after 15 minutes idle; a cold opening may take a minute. If a signed-in account or paid verification is required, stop rather than spending money.

## Quick review

1. Click **Load sample data** (synthetic data).
2. Click **Analyze match**. The result is computed in the original Java service, not faked in the frontend.
3. See the match score breakdown, matched and missing skills, prioritized recommendations, keyword evidence and report download.
4. Reset and try two short examples, e.g. `Java Spring Boot REST API` and `Java Spring Boot REST API Docker`, to see the score and missing Docker skill change.

The score combines 60% TF-IDF cosine similarity and 40% recognised skill overlap. It is a heuristic, not a trained LLM or hiring decision.

## Run locally using Docker

```
docker build -t job-matcher-demo .
docker run --rm -p 8081:10000 job-matcher-demo
```

Open http://localhost:8081 and http://localhost:8081/api/health. Standard two-process development described in the original README also works (Vite proxies to port 8081).
