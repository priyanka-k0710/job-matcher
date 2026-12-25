# Build the actual React UI, then include it in the original Spring Boot application.
FROM node:24-bookworm-slim AS frontend-build
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

FROM maven:3.9-eclipse-temurin-21 AS backend-build
WORKDIR /app
COPY backend/jobmatcher/pom.xml ./
RUN mvn -B dependency:go-offline
COPY backend/jobmatcher/src ./src
COPY --from=frontend-build /app/dist/ ./src/main/resources/static/
RUN mvn -B clean package

FROM eclipse-temurin:21-jre-jammy AS runtime
WORKDIR /app
COPY --from=backend-build /app/target/job-matcher-backend-1.0.0.jar ./job-matcher.jar
RUN addgroup --system app && adduser --system --ingroup app app
USER app
EXPOSE 10000
ENV PORT=10000
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=55", "-jar", "/app/job-matcher.jar"]
