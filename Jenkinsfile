pipeline {
    agent any

    options {
        timestamps()
    }

    environment {
        DOCKERHUB_NAMESPACE = 'slavenderick'
        BACKEND_IMAGE = "${DOCKERHUB_NAMESPACE}/horizon-backend"
        FRONTEND_IMAGE = "${DOCKERHUB_NAMESPACE}/horizon-frontend"
        HELM_RELEASE = 'horizon-india'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                script {
                    env.IMAGE_TAG = sh(
                        script: 'git rev-parse --short=12 HEAD',
                        returnStdout: true
                    ).trim()
                }
                echo "Building images with tag: ${env.IMAGE_TAG}"
            }
        }

        stage('Validate & Test') {
            steps {
                sh '''
                    set -eu
                    echo "Checking required project files..."
                    test -f backend/Dockerfile
                    test -f backend/server.js
                    test -f backend/package.json
                    test -f backend/test.js
                    test -f frontend/Dockerfile
                    test -f frontend/index.html
                    test -f frontend/gallery.html
                    test -f frontend/contact.html
                    test -f frontend/css/style.css
                    test -f frontend/scripts/script.js

                    echo "Running backend automated tests..."
                    cd backend
                    npm install
                    npm test
                    cd ..

                    echo "Validating Helm chart..."
                    helm lint ./horizon-chart
                '''
            }
        }

        stage('Build Docker Images') {
            steps {
                sh '''
                    set -eu
                    docker build -t "${BACKEND_IMAGE}:${IMAGE_TAG}" -t "${BACKEND_IMAGE}:latest" ./backend
                    docker build -t "${FRONTEND_IMAGE}:${IMAGE_TAG}" -t "${FRONTEND_IMAGE}:latest" ./frontend
                '''
            }
        }

        stage('Push to Docker Hub') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-credentials',
                    usernameVariable: 'DOCKER_USER',
                    passwordVariable: 'DOCKER_PASS'
                )]) {
                    sh '''
                        set -eu
                        echo "$DOCKER_PASS" | docker login -u "$DOCKER_USER" --password-stdin
                        docker push "${BACKEND_IMAGE}:${IMAGE_TAG}"
                        docker push "${BACKEND_IMAGE}:latest"
                        docker push "${FRONTEND_IMAGE}:${IMAGE_TAG}"
                        docker push "${FRONTEND_IMAGE}:latest"
                        docker logout
                    '''
                }
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                withCredentials([file(
                    credentialsId: 'docker-desktop-kubeconfig',
                    variable: 'KUBECONFIG'
                )]) {
                    sh '''
                        set -eu
                        helm upgrade --install "${HELM_RELEASE}" ./horizon-chart \
                            --set backend.image.repository="${BACKEND_IMAGE}" \
                            --set backend.image.tag="${IMAGE_TAG}" \
                            --set frontend.image.repository="${FRONTEND_IMAGE}" \
                            --set frontend.image.tag="${IMAGE_TAG}"
                    '''
                }
            }
        }

        stage('Verify Deployment') {
            steps {
                withCredentials([file(
                    credentialsId: 'docker-desktop-kubeconfig',
                    variable: 'KUBECONFIG'
                )]) {
                    sh '''
                        set -eu
                        kubectl rollout status deployment/backend --timeout=120s
                        kubectl rollout status deployment/frontend --timeout=120s
                        kubectl get deployments,pods,services
                    '''
                }
            }
        }
    }

    post {
        success {
            echo "CI/CD Pipeline succeeded! Deployed ${HELM_RELEASE} (${env.IMAGE_TAG})."
        }
        failure {
            echo "CI/CD Pipeline failed. Check stage logs above."
        }
    }
}
