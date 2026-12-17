# TaskFlow - Task Management SaaS

A modern, real-time task management platform built with React, Node.js, MongoDB, and Socket.io.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Visit%20App-f97316?style=for-the-badge)]( https://taskflow-6amu.onrender.com)
[![GitHub](https://img.shields.io/badge/GitHub-Repo-181717?style=for-the-badge&logo=github)]( https://github.com/faria-rashid-ananna65/Task-Management-Web-App)
[![Stack](https://img.shields.io/badge/Stack-MERN-339933?style=for-the-badge&logo=mongodb&logoColor=white)](#tech-stack)

Website Screenshots
![Homepage Screenshot](./screenshots/home.png)
![Menu & Cart](./screenshots/menu.png)
![Admin Dashboard](./screenshots/admin.png)
---

## Tech Stack

### Frontend
- **React 18** - UI library with hooks and context
- **React Router v6** - Client-side routing with lazy loading
- **Tailwind CSS 3.4** - Utility-first styling with dark mode
- **Socket.io Client** - Real-time communication
- **Axios** - HTTP client with interceptors
- **React Hot Toast** - Toast notifications
- **React Icons** - Icon library
- **Vite 5** - Build tool and dev server

### Backend
- **Node.js + Express** - REST API server
- **MongoDB + Mongoose** - Database and ODM
- **Socket.io** - Real-time WebSocket server
- **JWT** - Authentication tokens
- **bcrypt** - Password hashing
- **Imagekit** - Image/avatar uploads
- **Nodemailer** - Email notifications
- **Helmet** - Security headers
- **express-rate-limit** - API rate limiting

---

## Project Structure

```
Task managemant/
├── client/                     # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/         # Avatar, Badge, Modal, Skeleton, etc.
│   │   │   └── layout/         # Sidebar, Navbar
│   │   ├── context/            # Auth, Socket, Theme providers
│   │   ├── layouts/            # MainLayout, PrivateRoute, PublicRoute
│   │   ├── pages/              # 16 page components
│   │   ├── services/           # API service layer
│   │   ├── utils/              # Helpers and constants
│   │   ├── App.jsx             # Router with lazy loading
│   │   └── index.css           # Global styles and Tailwind
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
├── server/                     # Node.js backend
│   ├── config/                 # DB, ImageKit config
│   ├── controllers/            # Route handlers (9 controllers)
│   ├── middleware/              # Auth, error handling
│   ├── models/                 # Mongoose schemas (7 models)
│   ├── routes/                 # API routes (9 route files)
│   ├── socket/                 # Socket.io event handlers
│   ├── utils/                  # Helpers (email, notifications, etc.)
│   ├── index.js                # Server entry point
│   └── package.json
└── .gitignore
```

---

## Features

### Core
- User registration and login (JWT-based)
- Role-based access: Owner, Admin, Member
- Project creation with custom colors and deadlines
- Task CRUD with priorities, statuses, and due dates
- Inline status updates
- Task assignment to team members
- Comment system on tasks

### Real-time
- Live task updates via Socket.io
- Real-time messaging (1-on-1 chat)
- Instant notifications
- Online user presence indicators

### Dashboard and Analytics
- Member dashboard with task stats
- Admin dashboard (member/project/task management)
- Owner dashboard (role management)
- Project progress tracking
- Task breakdown by status and priority

### UI/UX
- Dark mode toggle
- Responsive design (mobile, tablet, desktop)
- Lazy-loaded routes
- Skeleton loading states
- Toast notifications
- Calendar view for tasks

---

## Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB (local or Atlas)
- npm or yarn

### Environment Variables

Create a `.env` file in the `server/` directory:

```env
# Server
PORT=5000
NODE_ENV=development

# MongoDB
MONGO_URI=your_mongodb_connection_string

# JWT
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d

# Owner Account
OWNER_EMAIL=ow***@****.com
OWNER_PASSWORD=your_owner_password

# ImageKit (for avatar uploads)
IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
IMAGEKIT_URL_ENDPOINT=your_imagekit_url_endpoint

# Email (Nodemailer)
SMTP_HOST=your_smtp_host
SMTP_PORT=587
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password
FROM_EMAIL=n***@ta*****.com
FROM_NAME=TaskFlow
```

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd Task managemant

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### Running the App

```bash
# Start server (from server/ directory)
npm run dev

# Start client (from client/ directory, separate terminal)
npm run dev
```

Server: `http://localhost:5000`
Client: `http://localhost:5173` (proxied to server)

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| POST | /api/auth/logout | Logout |
| GET | /api/auth/me | Get current user |
| PUT | /api/auth/profile | Update profile |
| PUT | /api/auth/password | Update password |
| POST | /api/auth/forgot-password | Request password reset |
| PUT | /api/auth/reset-password | Reset password |
| GET | /api/auth/search | Search users |

### Projects
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/projects | List projects |
| GET | /api/projects/:id | Get project with tasks |
| POST | /api/projects | Create project |
| PUT | /api/projects/:id | Update project |
| DELETE | /api/projects/:id | Delete project |
| PUT | /api/projects/:id/archive | Archive project |
| POST | /api/projects/:id/invite | Invite member |
| DELETE | /api/projects/:id/members/:userId | Remove member |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/tasks | List tasks (filterable) |
| POST | /api/tasks | Create task |
| PUT | /api/tasks/:id | Update task |
| DELETE | /api/tasks/:id | Delete task |

### Comments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/comments/:taskId | Get task comments |
| POST | /api/comments/:taskId | Add comment |
| DELETE | /api/comments/:id | Delete comment |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/messages/contacts | List contacts |
| GET | /api/messages/:userId | Get conversation |
| POST | /api/messages | Send message |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/notifications | List notifications |
| PUT | /api/notifications/:id/read | Mark as read |
| PUT | /api/notifications/read-all | Mark all read |
| DELETE | /api/notifications/:id | Delete notification |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/admin/dashboard | Admin dashboard stats |
| GET | /api/admin/members | List members |
| GET | /api/admin/projects | List all projects |
| GET | /api/admin/tasks | List all tasks |
| PUT | /api/admin/tasks/:id | Update any task |
| DELETE | /api/admin/tasks/:id | Delete any task |
| DELETE | /api/admin/users/:id | Delete user |

### Owner
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/owner/users | List all users |
| PUT | /api/owner/users/:id | Update user role |
| DELETE | /api/owner/users/:id | Delete user |

---


### Author

**Faria (Faria WebDev)**
**GitHub: (https://github.com/faria-rashid-ananna65)**
**LinkedIn: (https://www.linkedin.com/in/faria-rashid-ananna-a06839335)**

## Roadmap

### Phase 1 - Core Foundation (Done)
- [x] User authentication (register, login, logout)
- [x] JWT-based authorization
- [x] Role system (Owner, Admin, Member)
- [x] Project CRUD
- [x] Task CRUD with priorities and statuses
- [x] Task assignment to members
- [x] Comment system on tasks
- [x] MongoDB database setup

### Phase 2 - Collaboration (Done)
- [x] Real-time messaging (Socket.io)
- [x] Real-time task updates
- [x] Notification system
- [x] Online presence indicators
- [x] Project member management (invite/remove)
- [x] Admin dashboard
- [x] Owner dashboard with role management

### Phase 3 - UI Polish (Done)
- [x] Dark mode support
- [x] Responsive design (mobile/tablet/desktop)
- [x] Loading skeletons
- [x] Calendar view
- [x] Toast notifications
- [x] Lazy-loaded routes

### Phase 4 - Enhanced Features (Planned)
- [ ] File attachments on tasks (drag and drop upload)
- [ ] Task drag-and-drop reordering
- [ ] Bulk task operations (assign, status change)
- [ ] Project templates
- [ ] Recurring tasks
- [ ] Subtasks / checklists
- [ ] Time tracking per task
- [ ] Task activity timeline

### Phase 5 - Analytics and Reporting (Planned)
- [ ] Advanced analytics dashboard
- [ ] Team productivity metrics
- [ ] Burndown / burnup charts
- [ ] Export reports (CSV, PDF)
- [ ] Custom date range filtering
- [ ] Task completion trends

### Phase 6 - Communication (Planned)
- [ ] Group chat / channels
- [ ] Threaded comments
- [ ] @mention in comments and messages
- [ ] Email notification digests
- [ ] Push notifications (browser)
- [ ] Video/voice call integration

### Phase 7 - Enterprise (Planned)
- [ ] SSO / OAuth integration (Google, GitHub)
- [ ] Two-factor authentication (2FA)
- [ ] Audit logging
- [ ] Custom roles and permissions
- [ ] API keys management
- [ ] Webhook integrations
- [ ] Multi-workspace support

### Phase 8 - Mobile (Future)
- [ ] React Native mobile app
- [ ] Offline mode with sync
- [ ] Camera integration for task attachments
- [ ] Biometric login

---

## License

MIT
