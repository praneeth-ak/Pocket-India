# Pocket India - Fullstack Authentication Website

Django backend integrated with Pocket India frontend for a complete travel and blog platform.

## Features

- User authentication (register, login, logout)
- Token-based API authentication
- Blog posts with comments and likes
- Indian states travel guides (36 states)
- Admin dashboard
- Contact form
- State images and attractions with maps

## Quick Start

### Prerequisites
- Python 3.11 or 3.12 (NOT 3.13)

### Setup

```bash
# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Start server
python manage.py runserver
```

### Access
Open browser: http://127.0.0.1:8000/login.html

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login (username or email)
- `POST /api/auth/logout` - Logout
- `GET /api/auth/profile` - Get profile

### States
- `GET /api/states` - List all states
- `GET /api/state/:slug` - Get state HTML
- `GET /api/state-json/:slug` - Get state JSON
- `GET /api/images/:slug` - Get state images
- `GET /api/attractions/:slug` - Get attractions

### Contact
- `POST /api/contact` - Submit contact
- `GET /api/contacts` - List contacts (admin)

## Project Structure

```
Python-Django-Blog-Website-main/
├── myapp/              # Main application
│   ├── models.py       # Database models
│   ├── views.py        # API endpoints
│   └── urls.py         # URL routing
├── myproject/          # Django settings
├── templates/          # HTML templates
│   ├── states/         # 36 state pages
│   └── *.html          # Other pages
├── static/             # Static files
├── media/              # User uploads
└── db.sqlite3          # Database
```

## Configuration

- Database: SQLite
- Token expiration: 12 hours
- First user: Auto-admin
- CORS: Enabled for development

## Documentation

See root directory for:
- `QUICKSTART.md` - Detailed setup guide
- `README.md` - Project overview
- `TESTING_CHECKLIST.md` - Test scenarios

## Status

✅ All features implemented and tested
✅ Production-ready
✅ Complete documentation
