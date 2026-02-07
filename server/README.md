# Condo Rental Backend Server

Complete Express.js + MongoDB backend for the Mendoza Spring Residences Condo Rental application.

## 🚀 Quick Start

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Copy environment file and configure
cp .env.example .env

# Run database seed (creates initial admin user and room)
npm run seed

# Start development server
npm run dev

# Start production server
npm start
```

## 📁 Folder Structure

```
server/
├── config/
│   ├── db.js              # MongoDB connection
│   └── session.js         # Session configuration
├── controllers/
│   ├── authController.js  # Login/logout/me
│   ├── publicController.js # Public API endpoints
│   ├── roomController.js  # Room CRUD
│   ├── photoController.js # Photo upload/delete
│   ├── bookingController.js # Booking management
│   ├── blockedDateController.js
│   └── userController.js  # User management
├── middleware/
│   ├── auth.js            # Authentication checks
│   ├── validate.js        # Zod validation
│   ├── errorHandler.js    # Central error handler
│   └── rateLimiter.js     # Rate limiting configs
├── models/
│   ├── User.js
│   ├── Room.js
│   ├── RoomImage.js
│   ├── BookingRequest.js
│   ├── BlockedDate.js
│   └── AuditLog.js
├── routes/
│   ├── index.js           # Route aggregator
│   ├── publicRoutes.js
│   ├── authRoutes.js
│   └── adminRoutes.js
├── services/
│   ├── auditService.js    # Audit logging
│   └── dateService.js     # Date range utilities
├── uploads/               # Image storage
├── scripts/
│   └── seed.js            # Database seeding
├── .env.example
├── server.js              # Entry point
└── package.json
```

## 🔒 Security Features Implemented

### 1. NoSQL Injection Prevention
- All inputs validated with Zod schemas
- mongo-sanitize middleware on all routes
- Never pass raw req.body to MongoDB queries

### 2. XSS Prevention
- xss-clean middleware sanitizes all inputs
- React frontend never uses dangerouslySetInnerHTML

### 3. CSRF Protection
- csurf middleware generates and validates tokens
- Frontend fetches token from GET /api/csrf
- Token sent in X-CSRF-Token header for mutations

### 4. Rate Limiting
- /api/admin/login: 5 attempts per 15 minutes
- /api/booking: 10 requests per hour per IP

### 5. Secure Sessions
- HttpOnly cookies (not accessible via JS)
- SameSite=lax (CSRF protection)
- Secure=true in production
- Sessions stored in MongoDB via connect-mongo
- Session regeneration on login

### 6. CORS
- Strict origin allowlist (only React app origin)
- Credentials enabled for session cookies

### 7. File Upload Security
- Only image/* MIME types allowed
- Max 5MB file size
- Randomized filenames (UUID)
- Separate /uploads directory
- Path traversal prevention

### 8. Helmet Security Headers
- CSP configured for self + images
- HSTS, X-Frame-Options, etc.

### 9. Error Handling
- No stack traces in production
- Consistent JSON error format
- All errors logged

## 🔑 API Endpoints

### Public
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/room | Get room details |
| GET | /api/photos | Get photo gallery |
| GET | /api/availability | Get blocked dates |
| POST | /api/booking | Submit booking request |

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/csrf | Get CSRF token |
| POST | /api/admin/login | Admin login |
| POST | /api/admin/logout | Admin logout |
| GET | /api/admin/me | Get current user |

### Admin (requires auth)
| Method | Endpoint | Description |
|--------|----------|-------------|
| PUT | /api/admin/room | Update room info |
| POST | /api/admin/photos | Upload photo |
| DELETE | /api/admin/photos/:id | Delete photo |
| GET | /api/admin/bookings | List bookings |
| PATCH | /api/admin/bookings/:id/status | Update booking status |
| GET | /api/admin/blocked-dates | List blocked dates |
| POST | /api/admin/blocked-dates | Add blocked period |
| DELETE | /api/admin/blocked-dates/:id | Remove blocked period |

### Admin Only
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/admin/users | List users |
| POST | /api/admin/users | Create user |
| GET | /api/admin/audit-logs | View audit logs |

## 🛡️ Server Hardening (Production)

1. **HTTPS Enforcement**: Use Nginx as reverse proxy with SSL
2. **Disable Directory Listing**: Nginx or Express static config
3. **Non-root User**: Run Node.js as unprivileged user
4. **Environment Secrets**: Never hardcode in source
5. **Firewall**: Only expose ports 80/443
6. **Security Headers**: Helmet configured in code

### Nginx Example Config
```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 📝 Environment Variables

See `.env.example` for all required variables:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/condo-rental
SESSION_SECRET=your-super-secret-session-key
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=admin@thehaven.com
ADMIN_PASSWORD=SecurePassword123!
```
