# Horizon India Explorer — CI/CD Lab 7

Full-stack web application built to demonstrate GitHub workflows, GitHub Actions CI/CD, and Jenkins + Docker + Kubernetes (Helm) automated build & deployment pipelines.

## Project Structure
- `frontend/` — Static HTML/CSS/JS + Nginx reverse proxy (`Dockerfile`)
- `backend/` — Node.js + Express REST API + automated tests (`Dockerfile`)
- `horizon-chart/` — Kubernetes Helm chart (Deployments, Services, ConfigMap, Secret)
- `jenkins/Dockerfile` — Custom Jenkins LTS image with Docker CLI, kubectl, Helm, Git, Node.js
- `Jenkinsfile` — Jenkins Declarative CI/CD Pipeline
- `.github/workflows/ci-cd.yml` — GitHub Actions CI/CD Pipeline
