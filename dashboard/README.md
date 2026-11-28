# DevBuildz Dashboard

> **A modern visual project catalogue and management interface for the DevBuildz repository.**

DevBuildz Dashboard provides an organized, dark-themed visual interface to view, search, filter, create, and edit projects across the entire DevBuildz repository.

---

## Features

- **Project Catalogue Grid:** Responsive cards displaying project number, title, category, description, ecosystem badge, tags, and directory path.
- **Project Detail View:** Complete project overview, metadata, repository location, and rendered `README.md` markdown viewer.
- **Search & Filtering:** Combined real-time search across project numbers (`#42`), names, descriptions, categories, tags, and parent ecosystems (VIBHU, Zenoska, CodeAtlas).
- **Create New Projects:** Form to register new projects with automated next-number assignment, directory name slugification (`{num:02d}-{slug}`), standard README generation, and repository persistence.
- **Edit Projects:** Direct in-place editing of project names, categories, tags, parent relationships, summaries, and full README documentation.
- **In-Memory GitHub Integration:** Authenticated repository write operations using GitHub Contents API. Tokens are kept **strictly in memory** during the active session—never stored in `localStorage`, cookies, or committed to source.
- **GitHub Pages Hosted:** Static client-side architecture with zero runtime servers, deployed via automated GitHub Actions.

---

## Tech Stack

- **Framework:** React 18 with TypeScript
- **Bundler:** Vite
- **Icons:** Lucide React
- **Markdown Rendering:** Marked (GFM compatible)
- **Deployment:** GitHub Pages (Automated via GitHub Actions)

---

## Getting Started

### 1. Install Dependencies
```bash
cd dashboard
npm install
```

### 2. Synchronize Project Data
Discovers all numbered folders in the repository and updates metadata:
```bash
npm run sync-data
```

### 3. Configure GitHub OAuth (Primary) or PAT (Optional)
Create a `.env.local` in the repository root (see `.env.example`):
```bash
GITHUB_CLIENT_ID=your_oauth_app_client_id
GITHUB_CLIENT_SECRET=your_oauth_app_client_secret
# Optional custom callback URL (defaults to <origin>/api/auth/github/callback)
OAUTH_REDIRECT_URI=http://localhost:5173/api/auth/github/callback
```
Register your GitHub OAuth App at **GitHub Settings → Developer settings → OAuth Apps** with callback URLs:
- Local Vite dev: `http://localhost:5173/api/auth/github/callback`
- Local Node server (`npm start`): `http://localhost:4173/api/auth/github/callback`
- Netlify production: `https://devbuildz.netlify.app/api/auth/github/callback`

### 4. Start Development Server
```bash
npm run dev
```

### 4. Build for Production
```bash
npm run build
```

---

## GitHub Pages Deployment

The dashboard is configured for automatic deployment via GitHub Actions:
- **Workflow File:** `.github/workflows/deploy-pages.yml`
- **Trigger:** Pushes to `main` modifying `dashboard/**` or `data/**`.
- **Expected URL:** `https://inkesk-dozing.github.io/DevBuildz/`
