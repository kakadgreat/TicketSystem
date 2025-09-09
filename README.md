
# Netlify + GitHub Ticketing System

A lightweight maintenance ticketing system that mimics the UI in your screenshot and runs on Netlify, storing data in your GitHub repository via Netlify Functions.

## Features
- Ticket form with fields: Title, Property, Unit, Category (A/C, Appliance, Electrical, Heat, Kitchen, Plumbing, Other), Description, Requested By, Notify Tenant, Urgent, file uploads (<=20MB each).
- Admin pages to manage **Locations/Properties** and **Requesters (name + email)**.
- Tickets saved as JSON files in `/tickets`, uploads in `/uploads/<ticketId>/` inside your GitHub repo (via GitHub Contents API).
- Simple auth for admin pages via `ADMIN_SECRET` (environment variable on Netlify).

## One‑time Setup
1. **Create a new GitHub repo** and upload this project OR drag‑and‑drop `netlify-ticketing-system.zip` into a new repo.
2. **Connect repo to Netlify** (New site from Git).
3. In Netlify, set environment variables (Site Settings → Build & Deploy → Environment):
   - `GITHUB_TOKEN` – a GitHub Personal Access Token with `repo` scope (fine‑grained token allowed; permit contents:read/write).
   - `GITHUB_OWNER` – your GitHub username or org.
   - `GITHUB_REPO` – the repository name.
   - `DEFAULT_BRANCH` – branch to write to (e.g., `main`).
   - `ADMIN_SECRET` – any strong string. You’ll enter this on the Admin page.
4. Deploy. (No build step needed – it’s a pure static frontend + serverless functions.)

## Pages
- `/` – Ticket submission (screenshot‑style UI).
- `/admin.html` – Manage Locations and Users (protected by `ADMIN_SECRET`).

## Notes
- Files are uploaded as base64 to Netlify Functions and then written to the repo under `/uploads/<ticketId>/`.
- Data files:
  - `/data/locations.json`
  - `/data/users.json`
  - `/tickets/<timestamp>_<slug>.json`

## Local dev
Install Netlify CLI and run:
```bash
npm i -g netlify-cli
netlify dev
```
Then visit http://localhost:8888

