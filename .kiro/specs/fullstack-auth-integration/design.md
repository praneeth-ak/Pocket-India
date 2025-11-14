# Design Document

## Overview

This design document outlines the architecture for integrating the Django backend blog application with the Pocket India frontend into a unified full-stack application with consolidated authentication. The solution eliminates the redundant Node.js authentication server and establishes Django as the single backend serving both API endpoints and static frontend files.

The integration maintains all existing functionality from both applications while providing a seamless single sign-on experience. Users authenticate once through the Pocket India frontend interface, and Django manages all authentication, authorization, and data operations.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Browser Client                        │
│  ┌──────────────────────────────────────────────────┐  │
│  │     Pocket India Frontend (HTML/CSS/JS)          │  │
│  │  - Login/Signup Pages                            │  │
│  │  - Travel Content Display                        │  │
│  │  - Blog Interface                                │  │
│  │  - Auth Token Management (localStorage)          │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                          │
                          │ HTTP/HTTPS
                          │ (API Calls + Static Files)
                          ▼
┌─────────────────────────────────────────────────────────┐
│              Django Backend Server                       │
│  ┌──────────────────────────────────────────────────┐  │
│  │           URL Router & Middleware                │  │
│  │  - CORS Configuration                            │  │
│  │  - Static File Serving                           │  │
│  │  - CSRF Exemption for API                        │  │
│  └──────────────────────────────────────────────────┘  │
│                          │                               │
│         ┌────────────────┴────────────────┐             │
│         ▼                                  ▼             │
│  ┌─────────────┐                  ┌──────────────┐     │
│  │   API Views │                  │ Static Views │     │
│  │             │                  │              │     │
│  │ - Auth      │                  │ - Pocket     │     │
│  │ - States    │                  │   Frontend   │     │
│  │ - Blog      │                  │ - Assets     │     │
│  │ - Contact   │                  │ - States     │     │
│  └─────────────┘                  └──────────────┘     │
│         │                                                │
│         ▼                                                │
│  ┌──────────────────────────────────────────────────┐  │
│  │              Models & Database                   │  │
│  │  - User (Django Auth)                            │  │
│  │  - AuthToken                                     │  │
│  │  - Post                                          │  │
│  │  - Comment                                       │  │
│  │  - Contact                                       │  │
│  └──────────────────────────────────────────────────┘  │
│                          │                               │
│                          ▼                               │
│                   SQLite Database                        │
└─────────────────────────────────────────────────────────┘
```

### Component Responsibilities

**Frontend (Pocket India)**
- Renders all user interfaces (login, signup, travel content, blog)
- Manages authentication tokens in localStorage
- Makes API calls to Django backend with Bearer token authentication
- Handles client-side routing and navigation
- Displays error messages and user feedback

**Django Backend**
- Serves as the single source of truth for authentication
- Provides RESTful API endpoints for all operations
- Serves static frontend files from Pocket-India directory
- Manages database operations and data persistence
- Handles token generation, validation, and expiration
- Enforces authorization rules for protected resources

## Components and Interfaces

### Authentication Flow

#### Registration Flow
```
User → Frontend Form → POST /api/auth/register
                              ↓
                        Django validates:
                        - Username unique
                        - Email unique
                        - Password length ≥ 6
                              ↓
                        Create User in DB
                        First user → is_staff=True
                              ↓
                        Return: {ok, user}
                              ↓
                        Frontend → Redirect to login
```

#### Login Flow
```
User → Frontend Form → POST /api/auth/login
                              ↓
                        Django authenticates:
                        - Username or email match
                        - Password verification
                              ↓
                        Generate AuthToken
                        - 64-char hex key
                        - 12-hour expiration
                              ↓
                        Return: {access_token, user, expires_at}
                              ↓
                        Frontend stores token
                        Redirect based on is_admin flag
```

#### Protected Request Flow
```
Frontend → API Request + Authorization: Bearer <token>
                              ↓
                        Django validates token:
                        - Token exists in DB
                        - Not expired
                        - User still active
                              ↓
                        Process request
                        Return data
```

#### Logout Flow
```
User → Logout Button → POST /api/auth/logout
                              ↓
                        Django deletes token from DB
                              ↓
                        Frontend clears localStorage
                        Redirect to login page
```

### API Endpoints

#### Authentication Endpoints

**POST /api/auth/register**
- Request: `{username, email, password}`
- Response: `{ok: true, user: {id, username, email, is_admin}}`
- Errors: 400 (validation), 409 (conflict)

**POST /api/auth/login**
- Request: `{username, password}` (username can be email)
- Response: `{access_token, expires_at, user: {id, username, email, is_admin}}`
- Errors: 400 (validation), 401 (invalid credentials)

**POST /api/auth/logout**
- Headers: `Authorization: Bearer <token>`
- Response: `{ok: true}`
- Errors: None (graceful failure)

**GET /api/auth/profile**
- Headers: `Authorization: Bearer <token>`
- Response: `{id, username, email, first_name, last_name, is_admin}`
- Errors: 401 (unauthorized)

#### Content Endpoints (Existing)

**GET /api/states**
- Returns list of Indian states with slugs and titles
- No authentication required

**GET /api/state/:slug**
- Returns HTML content for a specific state
- No authentication required

**GET /api/state-json/:slug**
- Returns structured JSON with sections, images, figures
- No authentication required

**GET /api/images/:slug**
- Returns list of images for a state
- No authentication required

**GET /api/attractions/:slug**
- Returns attractions with OSRM map links
- No authentication required

**POST /api/contact**
- Request: `{name, email, subject, message}`
- Response: `{ok: true, entry: {...}}`
- No authentication required

**GET /api/contacts**
- Returns all contact submissions
- Authentication required (admin only - future enhancement)

### Frontend Pages

**login.html**
- Login form with username/email and password
- Links to signup page
- Error message display
- Redirects to index.html or admin.html based on user role

**signup.html** (to be created)
- Registration form with username, email, password, confirm password
- Links to login page
- Error message display
- Redirects to login.html on success

**index.html**
- Main application interface
- Displays travel content and blog posts
- Navigation to different sections
- Logout button for authenticated users

**admin.html** (to be created)
- Admin dashboard for managing content
- Access to contact submissions
- User management interface
- Blog post moderation

### Static File Serving

Django will serve Pocket India frontend files through configured URL patterns:

- `/` → Redirects to index.html
- `/login.html` → Serves Pocket-India/login.html
- `/signup.html` → Serves Pocket-India/signup.html
- `/admin.html` → Serves Pocket-India/admin.html
- `/index.html` → Redirects to /
- `/assets/*` → Serves from Pocket-India/assets/
- `/states/*.html` → Serves from Pocket-India/states/

## Data Models

### User (Django Built-in)
```python
- id: AutoField (primary key)
- username: CharField (unique, max 150)
- email: EmailField (unique)
- password: CharField (hashed)
- first_name: CharField (optional)
- last_name: CharField (optional)
- is_staff: BooleanField (admin flag)
- is_active: BooleanField
- date_joined: DateTimeField
```

### AuthToken (Custom)
```python
- id: AutoField (primary key)
- key: CharField (64 chars, unique, indexed)
- user: ForeignKey(User, on_delete=CASCADE)
- created_at: DateTimeField (auto_now_add)
- expires_at: DateTimeField
```

**Token Management:**
- Tokens expire after 12 hours
- One active token per user (new login invalidates old token)
- Expired tokens cleaned up on authentication attempts
- Token format: 64-character hexadecimal string

### Post (Existing)
```python
- id: AutoField
- postname: CharField (max 600)
- category: CharField (max 600)
- image: ImageField (optional)
- content: CharField (max 100000)
- time: CharField (default current date)
- likes: IntegerField (default 0)
- user: ForeignKey(User, on_delete=CASCADE)
```

### Comment (Existing)
```python
- id: AutoField
- content: CharField (max 200)
- time: CharField (default current date)
- post: ForeignKey(Post, on_delete=CASCADE)
- user: ForeignKey(User, on_delete=CASCADE)
```

### Contact (Existing)
```python
- id: AutoField
- name: CharField (max 600)
- email: EmailField (max 600)
- subject: CharField (max 1000)
- message: CharField (max 10000)
- created_at: DateTimeField (auto_now_add)
```

## Error Handling

### Backend Error Responses

All API errors follow a consistent JSON format:
```json
{
  "error": "Human-readable error message"
}
```

**HTTP Status Codes:**
- 200: Success
- 201: Created (registration, contact submission)
- 400: Bad Request (validation errors, malformed JSON)
- 401: Unauthorized (invalid token, expired token)
- 404: Not Found (resource doesn't exist)
- 409: Conflict (username/email already exists)
- 500: Internal Server Error

### Frontend Error Handling

**Network Errors:**
- Catch fetch failures
- Display "Connection error. Please try again."
- Log error to console for debugging

**Authentication Errors:**
- 401 responses trigger automatic redirect to login
- Clear stored tokens on authentication failure
- Display specific error messages from backend

**Validation Errors:**
- Display field-specific error messages
- Highlight invalid form fields
- Prevent form submission until valid

**Token Expiration:**
- Detect 401 responses on any API call
- Clear localStorage
- Redirect to login with message "Session expired. Please log in again."

### Token Cleanup Strategy

**Automatic Cleanup:**
- Run on every authentication attempt
- Delete all tokens where `expires_at < now()`
- Prevents database bloat

**Manual Cleanup:**
- Admin command for maintenance
- Scheduled task (optional future enhancement)

## Testing Strategy

### Unit Tests

**Authentication Tests:**
- Test user registration with valid data
- Test registration with duplicate username
- Test registration with duplicate email
- Test registration with short password
- Test login with valid credentials
- Test login with invalid credentials
- Test login with email instead of username
- Test token generation and expiration
- Test token validation
- Test logout token deletion

**API Tests:**
- Test all endpoints with valid authentication
- Test protected endpoints without authentication
- Test CORS headers on all responses
- Test JSON parsing errors
- Test malformed requests

**Model Tests:**
- Test AuthToken creation and expiration
- Test user-token relationship
- Test cascade deletion
- Test first user admin assignment

### Integration Tests

**End-to-End Authentication Flow:**
1. Register new user
2. Verify user created in database
3. Login with credentials
4. Verify token stored in frontend
5. Make authenticated API request
6. Verify request succeeds
7. Logout
8. Verify token deleted
9. Attempt authenticated request
10. Verify request fails with 401

**Frontend-Backend Integration:**
- Test static file serving
- Test API endpoint accessibility
- Test CORS configuration
- Test token passing in headers
- Test redirect behavior

### Manual Testing Checklist

**Registration:**
- [ ] Register with valid data succeeds
- [ ] Duplicate username shows error
- [ ] Duplicate email shows error
- [ ] Short password shows error
- [ ] First user becomes admin

**Login:**
- [ ] Login with username succeeds
- [ ] Login with email succeeds
- [ ] Invalid credentials show error
- [ ] Admin redirects to admin.html
- [ ] Regular user redirects to index.html

**Session Persistence:**
- [ ] Refresh page maintains login
- [ ] Token stored in localStorage
- [ ] Expired token prompts re-login

**Logout:**
- [ ] Logout clears token
- [ ] Logout redirects to login
- [ ] Subsequent requests require re-authentication

**Content Access:**
- [ ] Authenticated users can view blog posts
- [ ] Authenticated users can view travel content
- [ ] Unauthenticated users redirected to login for protected content

## Security Considerations

### Password Security
- Passwords hashed using Django's PBKDF2 algorithm
- Minimum password length: 6 characters
- No password stored in plain text
- Password validation on registration

### Token Security
- Tokens generated using cryptographically secure random bytes
- 64-character hex tokens provide 256 bits of entropy
- Tokens expire after 12 hours
- One token per user (prevents token accumulation)
- Tokens transmitted via Authorization header (not URL)

### CORS Configuration
- Allow all origins during development (`Access-Control-Allow-Origin: *`)
- Restrict to specific domains in production
- Allow credentials for authenticated requests
- Whitelist specific headers and methods

### CSRF Protection
- API endpoints exempt from CSRF (use token authentication)
- Traditional Django views maintain CSRF protection
- SameSite cookie policy for session cookies

### Input Validation
- All user inputs sanitized and validated
- Email format validation
- Username uniqueness enforced at database level
- SQL injection prevented by Django ORM
- XSS prevention through template escaping

### Future Security Enhancements
- HTTPS enforcement in production
- Rate limiting on authentication endpoints
- Account lockout after failed login attempts
- Password complexity requirements
- Two-factor authentication
- Refresh token mechanism
- Token rotation on sensitive operations

## Configuration Changes

### Django Settings Updates

**ALLOWED_HOSTS:**
```python
ALLOWED_HOSTS = ['*']  # Development
# Production: ['yourdomain.com', 'www.yourdomain.com']
```

**STATICFILES_DIRS:**
```python
STATICFILES_DIRS = [
    STATIC_DIR,
    str(POCKET_ASSETS_DIR)
]
```

**POCKET_DIR:**
```python
POCKET_DIR = (WORKSPACE_DIR / "Pocket-India").resolve()
POCKET_ASSETS_DIR = POCKET_DIR / "assets"
```

**CORS Settings (if using django-cors-headers):**
```python
CORS_ALLOW_ALL_ORIGINS = True  # Development
CORS_ALLOW_CREDENTIALS = True
CORS_ALLOW_HEADERS = ['content-type', 'authorization']
```

### URL Configuration

All routes consolidated in `myapp/urls.py`:
- API routes prefixed with `/api/`
- Static Pocket pages served at root level
- Assets served from `/assets/` path
- State pages served from `/states/` path

### Environment Variables

**Development:**
- `DEBUG = True`
- `SECRET_KEY` = development key (already set)
- `DATABASE` = SQLite (already configured)

**Production (Future):**
- `DEBUG = False`
- `SECRET_KEY` = environment variable
- `DATABASE` = PostgreSQL or MySQL
- `ALLOWED_HOSTS` = specific domains
- `STATIC_ROOT` = collected static files directory

## Migration Path

### Phase 1: Backend Preparation
1. Verify AuthToken model exists and is migrated
2. Ensure all API endpoints are functional
3. Configure static file serving for Pocket-India
4. Test CORS configuration

### Phase 2: Frontend Updates
1. Create signup.html page
2. Create admin.html page
3. Update auth.js to use Django endpoints
4. Test authentication flow end-to-end

### Phase 3: Integration
1. Move Pocket-India to correct location relative to Django
2. Update Django settings with POCKET_DIR path
3. Test all static file serving
4. Verify API endpoints accessible from frontend

### Phase 4: Cleanup
1. Mark server.js as deprecated
2. Remove Node.js authentication logic
3. Update documentation
4. Remove unused dependencies

### Phase 5: Testing & Deployment
1. Run all unit tests
2. Perform integration testing
3. Manual testing of all flows
4. Deploy to development environment
5. User acceptance testing
6. Production deployment

## Performance Considerations

### Database Optimization
- Index on AuthToken.key for fast lookups
- Index on User.username and User.email
- Regular cleanup of expired tokens
- Connection pooling for production

### Static File Serving
- Use Django's static file serving in development
- Use nginx or CDN for production static files
- Enable gzip compression
- Set appropriate cache headers

### API Response Times
- Keep API responses under 200ms
- Use select_related for foreign key queries
- Implement pagination for list endpoints
- Cache frequently accessed data

### Frontend Performance
- Minimize JavaScript bundle size
- Lazy load non-critical resources
- Use browser caching for static assets
- Optimize images and media files

## Deployment Architecture

### Development
```
Single Django server (manage.py runserver)
- Serves API endpoints
- Serves static files
- SQLite database
- Port 8000
```

### Production (Recommended)
```
Nginx (Reverse Proxy)
    ↓
Gunicorn (WSGI Server)
    ↓
Django Application
    ↓
PostgreSQL Database

Static Files → CDN or Nginx direct serving
Media Files → S3 or similar object storage
```

### Environment Setup

**Development:**
```bash
cd .vscode/Python-Django-Blog-Website-main
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

**Production:**
```bash
pip install gunicorn psycopg2-binary
python manage.py collectstatic
gunicorn myproject.wsgi:application --bind 0.0.0.0:8000
```
