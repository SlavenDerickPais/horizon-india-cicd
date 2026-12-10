# Lab Exercise 7 — Step-by-Step Procedure Guide
**Objective:** Create CI/CD pipelines using **Jenkins** and **GitHub Actions** with automated build, test, container push, and Kubernetes (Helm) deployment stages for your **`horizon-app`** web application.

---

## Project Location & Structure
Your ready-to-use web app is located at:
`/Users/slaven/Desktop/MCA/V Sem/DeVops/lab07/horizon-app`

```text
horizon-app/
├── .github/workflows/ci-cd.yml   # GitHub Actions CI/CD pipeline
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── server.js                 # Node.js + Express REST API
│   └── test.js                   # Automated backend tests
├── frontend/
│   ├── Dockerfile                # Nginx serving UI + /api proxy
│   ├── nginx.conf
│   ├── index.html
│   ├── gallery.html
│   ├── contact.html
│   ├── css/style.css
│   ├── scripts/script.js
│   └── images/                   # Local SVG artwork
├── horizon-chart/                # Kubernetes Helm chart
│   ├── Chart.yaml
│   ├── values.yaml
│   └── templates/
├── jenkins/
│   └── Dockerfile                # Custom Jenkins image (Docker CLI, kubectl, Helm, Node)
├── Jenkinsfile                   # Jenkins Declarative CI/CD Pipeline
├── docker-compose.yml            # Optional local multi-container test
└── README.md
```

> **Note on Docker Hub Username:** `Jenkinsfile` and `horizon-chart/values.yaml` currently use `slavenderick` as `DOCKERHUB_NAMESPACE`. If your Docker Hub username is different, update it in both `Jenkinsfile` (line 8) and `horizon-chart/values.yaml` (lines 4 and 13).

---

## Optional Quick Local Test (Before GitHub / Jenkins)
Run the web app locally to preview it in your browser before starting the GitHub & CI/CD tasks:
```bash
cd "/Users/slaven/Desktop/MCA/V Sem/DeVops/lab07/horizon-app"
docker compose up --build
```
Open **http://localhost:8081** in your browser. Press `Ctrl + C` and run `docker compose down` when finished.

---

## PART A — GitHub Workflow (Tasks 1–8)

### Task 1: Create a GitHub Repository
1. Go to [github.com](https://github.com) and click **New repository**.
2. Name it **`horizon-india-cicd`** (Public or Private; **do not** initialize with README since your local folder already has one).
3. Copy your repository HTTPS URL, e.g.:
   `https://github.com/<your-github-username>/horizon-india-cicd.git`

### Task 2: Initialize Git Locally & Push Project Files
```bash
cd "/Users/slaven/Desktop/MCA/V Sem/DeVops/lab07/horizon-app"
git init -b main
git add .
git commit -m "Initial commit: Horizon India web app, Helm chart, and CI/CD pipelines"
git remote add origin https://github.com/<your-github-username>/horizon-india-cicd.git
git push -u origin main
```
*(Take a screenshot of your GitHub repository page showing all files.)*

### Task 3: Create Branches (`development` and `production`)
Create both branches from `main` and push them to GitHub:
```bash
git checkout -b development
git push -u origin development

git checkout main
git checkout -b production
git push -u origin production

git checkout development
```
On GitHub, open **Branches** (`Code` → `Branches`) and take a screenshot showing `main`, `development`, and `production`.

### Task 4: Make a Change on `development` and Open a Pull Request
1. Edit a visible feature (for example, update the hero badge text in `frontend/index.html` from `2026` to `2026 Edition`).
2. Commit and push to `development`:
   ```bash
   git add frontend/index.html
   git commit -m "Update hero edition label in development"
   git push origin development
   ```
3. On GitHub, click **Compare & pull request**:
   - **base:** `main` ← **compare:** `development`
   - Title: `Added Hero Edition Update`
   - Click **Create pull request** → verify **Able to merge** → click **Merge pull request** → **Confirm merge**.
*(Take screenshots of Compare changes, Open PR, and Merged PR.)*

### Task 5: Update `production` Branch from `main`
Sync `production` with the merged `main` branch:
```bash
git checkout main
git pull origin main
git checkout production
git merge main
git push origin production
```
*(Take a screenshot of the `production` branch on GitHub showing it is up to date with `main`.)*

### Task 6: Simulate a Merge Conflict
1. Switch to `development` and pull latest:
   ```bash
   git checkout development
   git pull origin development
   ```
2. **On GitHub (remote):** Open `frontend/index.html` on the `development` branch, click the **Edit (pencil)** icon, change the `<h1>` heading line to:
   `<h1>Discover the Timeless Soul of <em>India</em></h1>`
   Commit directly to `development`.
3. **Locally in VS Code:** Edit the exact same `<h1>` line in `frontend/index.html` to:
   `<h1>Explore the Vibrant Soul of <em>India</em></h1>`
   Commit and try to push:
   ```bash
   git add frontend/index.html
   git commit -m "Local heading update on development"
   git push origin development
   ```
4. Git will reject the push (`[rejected] development -> development (fetch first)`). Run:
   ```bash
   git pull origin development
   ```
   You will see: `CONFLICT (content): Merge conflict in frontend/index.html`.
*(Take a screenshot of the terminal conflict output and VS Code conflict markers.)*

### Task 7: Resolve the Conflict Locally
1. Open `frontend/index.html` in VS Code (or click **Resolve in Merge Editor**).
2. Choose **Accept Current Change**, **Accept Incoming Change**, or keep one clean `<h1>` line, removing `<<<<<<<`, `=======`, and `>>>>>>>`.
3. Stage, commit, and push the resolved merge:
   ```bash
   git add frontend/index.html
   git commit -m "Resolve merge conflict in index.html"
   git push origin development
   ```
*(Take a screenshot of the Merge Editor / resolved file and VS Code Source Control Graph.)*

### Task 8: Inspect Git History
On GitHub, open **Commits** on `main` and `development` (and open VS Code Source Control Graph) to view the full commit and merge history.
*(Take screenshots of the commit history.)*

---

## PART B — GitHub Actions CI/CD Pipeline

Your repository already includes `.github/workflows/ci-cd.yml` with 3 automated stages:
1. **Build, Test & Lint** (`build-and-test`) — Runs `npm test` on the Node.js backend, verifies frontend files, runs `helm lint ./horizon-chart`, and uploads rendered Kubernetes manifests.
2. **Build & Push Docker Images** (`docker-build-and-push`) — Builds both `backend` and `frontend` Docker images and pushes them to Docker Hub when secrets are configured.
3. **Automated Deployment** (`deploy-production`) — Runs on `main` and `production` branches after Docker build succeeds.

### Setup Steps for GitHub Actions:
1. Create a Docker Hub Personal Access Token (PAT):
   - Log in to [hub.docker.com](https://hub.docker.com) → **Account Settings** → **Personal access tokens** → **Generate new token** (`Read & Write`).
2. Add GitHub Repository Secrets:
   - In your GitHub repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**:
     - `DOCKERHUB_USERNAME`: your Docker Hub username (e.g., `slavenderick`)
     - `DOCKERHUB_TOKEN`: the Docker Hub PAT you copied
3. Push a commit to `main` (or open **Actions** tab → click **Re-run all jobs**).
4. Open the **Actions** tab on GitHub and screenshot the passing workflow graph showing **Build, Test & Lint → Build & Push Docker Images → Automated Deployment**.

---

## PART C — Jenkins + Docker + Kubernetes (Helm) CI/CD Pipeline

### Step 1: Prepare `jenkins-kubeconfig` for Docker Desktop Kubernetes
Your local Kubernetes API server is currently listening on port **`57030`** (you can re-check anytime with `kubectl config view --minify --output 'jsonpath={.clusters[0].cluster.server}'`).

Create a container-friendly kubeconfig file so Jenkins inside Docker can talk to Docker Desktop Kubernetes:
```bash
kubectl config view --minify --raw > ~/jenkins-kubeconfig
chmod 600 ~/jenkins-kubeconfig

API_PORT=$(kubectl config view --minify --output 'jsonpath={.clusters[0].cluster.server}' | sed 's/.*://')
kubectl --kubeconfig=~/jenkins-kubeconfig config set-cluster docker-desktop \
  --server="https://host.docker.internal:${API_PORT}" \
  --tls-server-name=desktop-control-plane
```

### Step 2: Build the Custom Jenkins Docker Image (`arm64`)
```bash
cd "/Users/slaven/Desktop/MCA/V Sem/DeVops/lab07/horizon-app"
docker build -t horizon-jenkins:latest -f jenkins/Dockerfile jenkins
```

### Step 3: Create Jenkins Volume & Start the Jenkins Container
Check the Docker socket GID inside a container first (on Docker Desktop for Mac it is usually `0`):
```bash
docker volume create jenkins_home

SOCK_GID=$(docker run --rm -v /var/run/docker.sock:/var/run/docker.sock horizon-jenkins:latest stat -c '%g' /var/run/docker.sock)
echo "Docker socket GID: $SOCK_GID"

docker run -d \
  --name horizon-jenkins \
  -p 8080:8080 \
  -p 50000:50000 \
  --group-add "${SOCK_GID}" \
  -v jenkins_home:/var/jenkins_home \
  -v /var/run/docker.sock:/var/run/docker.sock \
  horizon-jenkins:latest
```
Verify Jenkins can access Docker:
```bash
docker exec horizon-jenkins docker version --format '{{.Server.Version}}'
```

### Step 4: Unlock & Initialize Jenkins
1. Get the initial admin password:
   ```bash
   docker exec horizon-jenkins cat /var/jenkins_home/secrets/initialAdminPassword
   ```
2. Open **http://localhost:8080** in your browser.
3. Paste the password → click **Continue** → choose **Install suggested plugins**.
4. Create your Admin user (or click **Continue as admin**) and reach the Jenkins Dashboard.

### Step 5: Add Credentials in Jenkins
Go to **Manage Jenkins** → **Credentials** → **System** → **Global credentials (unrestricted)** → **+ Add Credentials**:

1. **Kubernetes Kubeconfig Credential:**
   - **Kind:** `Secret file`
   - **File:** Upload `~/jenkins-kubeconfig`
   - **ID:** `docker-desktop-kubeconfig`
   - **Description:** `Docker Desktop Kubernetes cluster access`
   - Click **Create**.

2. **Docker Hub Credential:**
   - **Kind:** `Username with password`
   - **Username:** `<your-dockerhub-username>` (e.g. `slavenderick`)
   - **Password:** `<your-dockerhub-PAT>`
   - **ID:** `dockerhub-credentials`
   - **Description:** `Docker Hub access for Jenkins`
   - Click **Create**.

### Step 6: Create & Run the Jenkins CI/CD Pipeline Job
1. On the Jenkins Dashboard, click **+ New Item**.
2. Enter name: **`Horizon-India-CI-CD`**, select **Pipeline**, click **OK**.
3. Scroll to **Pipeline**:
   - **Definition:** `Pipeline script from SCM`
   - **SCM:** `Git`
   - **Repository URL:** `https://github.com/<your-github-username>/horizon-india-cicd.git`
   - **Branch Specifier:** `*/main`
   - **Script Path:** `Jenkinsfile`
4. Click **Save**.
5. Click **Build Now**.
6. Click the build number (e.g., `#1`) → **Console Output** and **Stages** to verify all 6 stages pass:
   - `Checkout`
   - `Validate & Test`
   - `Build Docker Images`
   - `Push to Docker Hub`
   - `Deploy to Kubernetes`
   - `Verify Deployment`

### Step 7: Verify Kubernetes Deployment & Access the App
In your terminal, confirm the pods and services are running:
```bash
kubectl get deployments,pods,services
```
Forward the frontend service port to access the deployed Kubernetes app:
```bash
kubectl port-forward service/frontend 8082:80
```
Open **http://localhost:8082** (or **http://localhost:30090** via NodePort) in your browser. You should see `API: OK (kubernetes)` in the navbar!
*(Take screenshots of Jenkins Stages, Console Output, `kubectl get deployments,pods,services`, and the live web app in your browser.)*
