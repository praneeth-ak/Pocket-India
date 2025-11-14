# Pocket India - State Travel Guide

> ⚠️ **IMPORTANT**: This frontend is now integrated with Django backend. The Node.js server (`server.js`) is deprecated and no longer used. See the main project README.md for setup instructions.

A lightweight website showcasing travel information for Indian states and territories, now integrated with Django backend for authentication and blog features.

## Features
- 35 state/territory pages with curated travel content
- Image galleries, attractions, and local culture insights
- Transportation and accommodation information
- Responsive design with dark mode support
- Accessible navigation and keyboard support
- Print-friendly styles

## Quick Start

### Option 1: Using VS Code
1. Install the "Live Server" extension for VS Code
2. Right-click `index.html` and select "Open with Live Server"

### Option 2: Using Python (PowerShell friendly)
From the project root you can start a simple static server:

```powershell
# Start server on port 8000 (runs in the current terminal)
python -m http.server 8000

# If you'd like to run it detached (background) in PowerShell:
Start-Process -NoNewWindow -FilePath python -ArgumentList '-m http.server 8000'
```

Then open http://127.0.0.1:8000 in your browser. Example pages to check:

- http://127.0.0.1:8000/index.html
- http://127.0.0.1:8000/states/west-bengal.html

### Option 3: Using Node.js
```bash
# First install a simple server
npm install -g serve
# Then run it from the project root
serve .
```

### Option 4: Direct File
Open `index.html` directly in a browser (some features like fonts might not load correctly)

## Project Structure
```
/
├── index.html          # Homepage with state grid
├── assets/
│   ├── style.css      # Global styles and theme
│   └── images/        # State gallery images
├── states/            # Individual state pages
│   ├── andhra-pradesh.html
│   ├── arunachal-pradesh.html
│   └── ...
└── tools/            # Helper scripts
        └── download_images.ps1  # Image downloader
```

## Backend (Django - Primary)

**The Node.js backend (`server.js`) is DEPRECATED.** This frontend now uses Django as the primary backend.

### Running the Application

1. Navigate to Django backend:
   ```bash
   cd .vscode/Python-Django-Blog-Website-main
   ```

2. Activate virtual environment:
   ```bash
   # Windows
   venv\Scripts\activate
   
   # Linux/Mac
   source venv/bin/activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Run migrations:
   ```bash
   python manage.py migrate
   ```

5. Start Django server:
   ```bash
   python manage.py runserver
   ```

6. Access the application at `http://localhost:8000/login.html`

### API Endpoints (Django)

All API endpoints are now served by Django:
- `POST /api/auth/register` — User registration
- `POST /api/auth/login` — User login
- `POST /api/auth/logout` — User logout
- `GET /api/auth/profile` — Get user profile
- `GET /api/states` — List all states
- `GET /api/state/:slug` — Get state HTML content
- `GET /api/state-json/:slug` — Get state structured data
- `GET /api/images/:slug` — List state images
- `GET /api/attractions/:slug` — Get state attractions
- `POST /api/contact` — Submit contact form
- `GET /api/contacts` — Get all contacts (admin only)

See the main project README.md for complete API documentation.

Deploying to Netlify (recommended)
1. Create a GitHub repo and push this project.
2. Sign in to Netlify and click "New site from Git". Connect your repo.
3. Netlify will detect the static site; set the build settings (if any) and deploy.
4. The `netlify.toml` in this repo rewrites `/api/*` to the serverless function implemented in `netlify/functions/api.js`.

Local testing with Netlify CLI (optional)
1. Install Netlify CLI: `npm install -g netlify-cli`
2. Run `netlify dev` from project root — this will serve the static site and local functions at `http://localhost:8888`.

Admin UI


## Setup Images
Run from PowerShell in project root:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\tools\download_images.ps1
```
This will download sample images into `assets/images/<state>/`.

## Technical Details
- Pure HTML/CSS, no JavaScript required
- Uses CSS Grid and Flexbox for layouts
- Supports dark mode via `prefers-color-scheme`
- Print styles strip navigation and optimize layouts
- Embedded Google Maps with lazy loading
- Semantic HTML5 markup for accessibility

## Browser Support
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers with modern CSS support

## Possible Improvements
- Add JavaScript search/filter on homepage
- Implement live hotel/transport data integration
- Add more gallery images per state
- Implement service worker for offline support
- Add interactive maps with custom markers
- Create print-optimized PDF versions

## Credits
- Initial template and structure
- State descriptions adapted from tourism resources
- Map embeds via Google Maps
- Gallery images via local assets (run downloader script)