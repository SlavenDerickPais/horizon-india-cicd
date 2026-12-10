# Docker CLI stage
FROM docker:cli AS docker-cli

# Jenkins LTS with Java 21
FROM jenkins/jenkins:lts-jdk21

USER root

# Install Git, Node.js, and download utilities
RUN apt-get update && apt-get install -y --no-install-recommends \
    git \
    curl \
    ca-certificates \
    tar \
    gzip \
    nodejs \
    npm \
    && rm -rf /var/lib/apt/lists/*

# Copy Docker CLI from official Docker image
COPY --from=docker-cli /usr/local/bin/docker /usr/local/bin/docker

# Install kubectl matching local Kubernetes cluster (arm64)
RUN curl -fsSL \
    https://dl.k8s.io/release/v1.36.1/bin/linux/arm64/kubectl \
    -o /usr/local/bin/kubectl \
    && chmod +x /usr/local/bin/kubectl

# Install Helm v4.3.2 (arm64)
RUN curl -fsSL \
    https://get.helm.sh/helm-v4.3.2-linux-arm64.tar.gz \
    -o /tmp/helm.tar.gz \
    && tar -xzf /tmp/helm.tar.gz -C /tmp \
    && mv /tmp/linux-arm64/helm /usr/local/bin/helm \
    && rm -rf /tmp/helm.tar.gz /tmp/linux-arm64

# Verify installed tools
RUN docker --version && \
    kubectl version --client && \
    helm version --short && \
    git --version && \
    node --version

USER jenkins
