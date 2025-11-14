do# Implementation Plan

- [x] 1. Verify and prepare Django backend authentication infrastructure


  - Confirm AuthToken model exists in models.py with correct fields (key, user, created_at, expires_at)
  - Verify all authentication API endpoints are implemented in views.py (register, login, logout, profile)
  - Ensure token generation and validation helper functions are present
  - Test that authentication endpoints return correct response formats
  - _Requirements: 1.1, 1.2, 1.3, 1.4_

- [x] 2. Configure Django to serve Pocket India frontend files


  - Update settings.py to include POCKET_DIR and POCKET_ASSETS_DIR path configurations
  - Verify STATICFILES_DIRS includes Pocket-India assets directory
  - Add URL patterns in urls.py for serving Pocket frontend pages (login.html, signup.html, admin.html, index.html)
  - Add URL pattern for serving assets from /assets/ path
  - Add URL pattern for serving state HTML files from /states/ path
  - Test that static files are accessible through Django server
  - _Requirements: 6.1, 6.2, 6.3, 6.5_

- [x] 3. Create signup page for Pocket India frontend


  - Create Pocket-India/signup.html with registration form (username, email, password, confirm password fields)
  - Add form styling consistent with login.html design
  - Include link to login page for existing users
  - Add error message display element
  - Implement client-side password confirmation validation
  - _Requirements: 2.1_

- [x] 4. Implement signup form submission logic


  - Add JavaScript event listener for signup form submission
  - Validate password match before API call
  - Call registerUser() function from auth.js with form data
  - Handle success response by redirecting to login page
  - Display error messages for validation failures (duplicate username, duplicate email, short password)
  - _Requirements: 2.2, 2.3, 2.4, 2.5_

- [x] 5. Create admin dashboard page


  - Create Pocket-India/admin.html with admin interface layout
  - Add navigation menu for admin features (contacts, users, blog posts)
  - Display contact submissions list with name, email, subject, message
  - Add logout button in header
  - Include welcome message with admin username
  - _Requirements: 7.4_

- [x] 6. Update login page redirect logic

  - Modify login.html JavaScript to check user.is_admin flag from response
  - Redirect admin users to /admin.html after successful login
  - Redirect regular users to /index.html after successful login
  - Store user object in localStorage for role checking
  - _Requirements: 3.5, 7.4, 7.5_

- [x] 7. Implement session persistence in frontend


  - Update index.html to check for existing access_token in localStorage on page load
  - If token exists, call getProfile() to validate token and load user data
  - If token is valid, display authenticated user interface
  - If token is invalid or expired, redirect to login page
  - Add token expiration handling for all API calls
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

- [x] 8. Add logout functionality to frontend pages

  - Add logout button to index.html navigation for authenticated users
  - Add logout button to admin.html header
  - Implement logout button click handler that calls logout() function from auth.js
  - Verify logout clears localStorage and redirects to login page
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [x] 9. Update frontend to integrate blog and travel content


  - Add navigation links in index.html to access both blog posts and travel states
  - Ensure authenticated users can view blog posts from Django backend
  - Ensure authenticated users can view travel state content
  - Display user-specific blog posts for authenticated users
  - Add "Create Post" link for authenticated users
  - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

- [x] 10. Implement comprehensive error handling in frontend

  - Add try-catch blocks around all API calls in auth.js
  - Display user-friendly error messages for network failures
  - Handle 401 responses by clearing tokens and redirecting to login
  - Show specific error messages for authentication failures (invalid credentials, duplicate username, etc.)
  - Add error message styling for visibility
  - _Requirements: 10.1, 10.2, 10.3, 10.5_

- [x] 11. Configure CORS settings in Django backend

  - Update views.py _cors() helper to set appropriate CORS headers
  - Ensure Access-Control-Allow-Origin header is set on all API responses
  - Add Access-Control-Allow-Headers for Content-Type and Authorization
  - Add Access-Control-Allow-Methods for GET, POST, OPTIONS
  - Test CORS configuration with frontend API calls
  - _Requirements: 6.4_

- [x] 12. Verify first user admin assignment

  - Test registration flow when no users exist in database
  - Confirm first registered user has is_staff=True and is_superuser=True
  - Test that subsequent users have is_staff=False
  - Verify admin flag is returned in registration and login responses
  - _Requirements: 7.1, 7.2, 7.3_

- [x] 13. Update authentication API endpoints for email login support

  - Modify api_login view to accept email in username field
  - Add logic to check if input is email format and lookup user by email
  - Authenticate using found username if email match exists
  - Maintain backward compatibility with username-based login
  - Test login with both username and email
  - _Requirements: 3.2_

- [x] 14. Implement token cleanup mechanism

  - Verify _clean_expired_tokens() function exists in views.py
  - Ensure cleanup is called on every authentication attempt
  - Test that expired tokens are deleted from database
  - Verify cleanup doesn't affect valid tokens
  - _Requirements: 4.4_

- [x] 15. Add backend error logging for authentication


  - Add logging statements for authentication failures in api_login
  - Log registration errors (duplicate username, duplicate email)
  - Log token validation failures
  - Include timestamp and user identifier in logs
  - _Requirements: 10.4_

- [x] 16. Create project documentation


  - Update README with setup instructions for combined application
  - Document API endpoints with request/response examples
  - Add authentication flow diagrams
  - Include troubleshooting section for common issues
  - Document environment variables and configuration options
  - _Requirements: 8.3_

- [x] 17. Mark Node.js server as deprecated


  - Add deprecation notice to server.js file header
  - Update Pocket-India README to indicate Django backend is primary
  - Remove or comment out Node.js authentication logic
  - Add note that server.js is kept for reference only
  - _Requirements: 8.1, 8.4_

- [ ]* 18. Create integration tests for authentication flow
  - Write test for complete registration flow (register → login → authenticated request)
  - Write test for login with username and email
  - Write test for token expiration handling
  - Write test for logout and token invalidation
  - Write test for first user admin assignment
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 7.1_

- [ ]* 19. Create unit tests for frontend authentication functions
  - Write tests for registerUser() function with valid and invalid data
  - Write tests for loginUser() function with various credentials
  - Write tests for getProfile() with valid and expired tokens
  - Write tests for logout() function
  - Write tests for error handling in API calls
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 3.1, 3.2, 5.1_

- [x] 20. Perform end-to-end testing and validation






  - Test complete user registration flow from frontend to database
  - Test login flow with username and email
  - Test session persistence across page refreshes
  - Test logout and re-authentication
  - Test admin vs regular user redirect behavior
  - Test access to blog and travel content after authentication
  - Verify error messages display correctly for all failure scenarios
  - Test token expiration and automatic re-login prompt
  - _Requirements: All requirements_
