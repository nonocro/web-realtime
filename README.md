# Real-Time Web Application 🚀

A full-stack real-time web application built with **NestJS**, **TypeORM**, **PostgreSQL**, and **Socket.IO**, featuring live chat with WebSocket support, real-time logs via SSE, and role-based admin controls.

## Features ✨

### Real-Time Chat 💬
- **WebSocket Communication**: Instant messaging with Socket.IO
- **Channel Management**: Create, delete, and manage chat channels
- **Typing Indicator**: See when users are typing (appears for 2 seconds)
- **Anti-Flood Protection**: 1.5-second cooldown between messages to prevent spam
- **Role-Based Controls**:
  - **Admin**: Can create and delete channels
  - **User**: Can only view and message in available channels
- **Persistent Message History**: Messages are stored per room session

### Authentication & Authorization 🔐
- JWT-based authentication
- Session management via sessionStorage
- Role-based access control (ADMIN, USER)
- Protected pages and endpoints
- Dynamic navigation based on user authentication status

### Real-Time Logs 📊
- **Server-Sent Events (SSE)**: Automatic log streaming to clients
- **Auto-Connection**: SSE connection established on page load
- **Log Levels**: INFO, WARN, ERROR, DEBUG with color coding

### Multi-Protocol Support 🔄
- **WebSocket**: Real-time chat and events
- **SSE (Server-Sent Events)**: Real-time log streaming
- **REST APIs**: Data fetching and management
- **Long Polling**: Available for legacy support (polling.html)

### Database 🗄️
- **PostgreSQL**: Reliable relational database
- **TypeORM**: Object-Relational Mapping for type-safe queries
- **Auto-Migration**: Schema synchronization on startup
- **Seed Data**: Default users and channels on app initialization

## Tech Stack 🛠️

### Backend
- **NestJS** v11.0.1 - Progressive Node.js framework
- **TypeORM** v0.3.19 - Database ORM
- **Socket.IO** v4.5.4 - Real-time communication
- **PostgreSQL** v16 - Database
- **JWT** - Authentication
- **Bcrypt** - Password hashing

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Styling with CSS variables for theme support
- **Vanilla JavaScript** - No heavy frameworks
- **EventSource API** - SSE implementation
- **Socket.IO Client** - WebSocket client library

## Project Structure 📁

```
web-temps-reel/
├── app/                           # NestJS Backend
│   ├── src/
│   │   ├── controllers/           # HTTP & WebSocket endpoints
│   │   │   ├── app.controller.ts
│   │   │   ├── chat.controller.ts
│   │   │   ├── authentication.controller.ts
│   │   │   └── logs.controller.ts
│   │   ├── services/              # Business logic
│   │   │   ├── chat.service.ts
│   │   │   ├── logs.service.ts
│   │   │   ├── logs-sse.service.ts
│   │   │   ├── authentification.service.ts
│   │   │   ├── counter-long-polling.service.ts
│   │   │   └── database-seeder.service.ts
│   │   ├── repositories/          # Data access layer
│   │   │   ├── user.repository.ts
│   │   │   ├── log.repository.ts
│   │   │   └── channel.repository.ts
│   │   ├── models/                # Database entities
│   │   │   ├── user.ts
│   │   │   ├── log.ts
│   │   │   └── channel.ts
│   │   ├── events.gateway.ts      # WebSocket gateway
│   │   ├── app.module.ts          # Main module
│   │   └── main.ts                # Entry point
│   ├── package.json
│   ├── tsconfig.json
│   └── Dockerfile
│
├── clients/                        # Frontend
│   ├── index.html                 # Home page
│   ├── login.html                 # Authentication page
│   ├── websocket.html             # Real-time chat page
│   ├── logs.html                  # Server logs page
│   ├── style.css                  # Global styles
│   ├── polling.html               # Polling demo (legacy)
│   └── scripts/
│       ├── session.js             # Authentication & navigation
│       ├── websocket.js           # WebSocket client
│       ├── theme.js               # Dark/Light theme toggle
│       ├── polling.js             # Polling client
│       └── sse.js                 # SSE client (legacy)
│
├── docker-compose.yml             # Docker orchestration
└── README.md                       # This file
```

## Getting Started 🎯

### Prerequisites
- Docker & Docker Compose
- Node.js 18+ (if running locally without Docker)
- PostgreSQL 16 (if running without Docker)

### Installation & Setup

#### Option 1: Using Docker (Recommended)

```bash
# Clone the repository
git clone <repository-url>
cd web-temps-reel

# Start all services
docker compose up --build

# Services will be available at:
# - Frontend: http://localhost:3000/front
# - API: http://localhost:3000
# - Database: localhost:5432
```

#### Option 2: Local Setup

```bash
# Navigate to app directory
cd app

# Install dependencies
npm install

# Configure environment variables
# Create .env or use defaults (see app.module.ts)

# Start PostgreSQL (ensure it's running)
# Then start the development server
npm run start:dev

# Frontend is served from /clients directory
```

## API Endpoints 📡

### Authentication
- `POST /auth/login` - Login with username and password
- `POST /auth/register` - Register a new user

### Chat
- `GET /chat/channels` - Get all channels (admin only)
- `GET /chat/user-channels` - Get non-admin channels (user view)
- `POST /chat/channels` - Create a new channel (admin only)
- `DELETE /chat/channels/:name` - Delete a channel by name (admin only)

### Logs
- `GET /logs` - Fetch all server logs
- `GET /logs/subscribe` - SSE endpoint for real-time log streaming

### Server
- `GET /` - Hello World endpoint
- `GET /time` - Current server time
- `GET /apicall/subscribe` - SSE endpoint for API call counter

## WebSocket Events 🔌

### Client → Server
- `joinRoom` - Join a chat room
  ```javascript
  { room: "channel-name", username: "user" }
  ```
- `leaveRoom` - Leave a chat room
  ```javascript
  { room: "channel-name", username: "user" }
  ```
- `message` - Send a message
  ```javascript
  { room: "channel-name", username: "user", message: "hello" }
  ```
- `typing` - Indicate user is typing
  ```javascript
  { room: "channel-name", username: "user" }
  ```

### Server → Client
- `message` - New message received
  ```javascript
  { username: "user", message: "hello", room: "channel-name", timestamp: "..." }
  ```
- `typing` - User is typing indicator
  ```javascript
  { username: "user", room: "channel-name" }
  ```
- `channelUpdate` - Channel list changed (created/deleted)
- `userLeft` - User left a room

## Authentication 🔑

### Login Credentials
Default seeded users:
- **Admin User**:
  - Username: `admin`
  - Password: `pwdadmin`
  - Role: `ADMIN`

- **Regular User 1**:
  - Username: `user1`
  - Password: `pwd1`
  - Role: `USER`

- **Regular User 2**:
  - Username: `user2`
  - Password: `pwd2`
  - Role: `USER`

### Session Storage
After login, the following are stored in `sessionStorage`:
- `access_token` - JWT token
- `username` - User's username
- `userId` - User's UUID
- `userRole` - User's role (ADMIN or USER)

## Database Schema 🗃️

### User Table
```typescript
- id: UUID (Primary Key)
- username: VARCHAR (Unique)
- passwordHash: VARCHAR
- role: ENUM ('ADMIN', 'USER')
- createdAt: TIMESTAMP
```

### Log Table
```typescript
- id: UUID (Primary Key)
- level: ENUM ('INFO', 'WARN', 'ERROR', 'DEBUG')
- message: TEXT
- createdAt: TIMESTAMP
```

### Channel Table
```typescript
- id: UUID (Primary Key)
- name: VARCHAR (Unique)
- isAdmin: BOOLEAN
- members: TEXT[] (Array of user IDs)
- createdAt: TIMESTAMP
```

## Features in Detail 🔍

### Real-Time Chat with Typing Indicator
1. Users join a WebSocket connection automatically
2. When typing, a `typing` event is sent (max every 500ms)
3. Other users see "username is typing..." for 2 seconds
4. Messages have 1.5-second cooldown anti-flood protection
5. Channel updates broadcast to all connected users

### SSE Log Streaming
1. Page loads and establishes SSE connection automatically
2. `LogsService` sends notifications when new logs are created
3. `LogsSSEService` broadcasts to all connected clients
4. Frontend receives updates and refreshes log table
5. Auto-reconnection after 5 seconds on connection error

### Role-Based Access
- **Navigation**: Different menu items for admin vs regular users
- **Endpoints**: Admin endpoints return all channels; user endpoints filter out admin channels
- **UI Controls**: Delete buttons only visible to admin users
- **Channel Management**: Only admins can create/delete channels

### Anti-Spam Protection
- Frontend: 1.5-second cooldown before allowing next message
- Backend: Validates cooldown server-side as well
- User gets alert showing remaining wait time

## Environment Variables 🔧

Default configuration (defined in `app.module.ts`):

```typescript
DB_HOST=postgres          // PostgreSQL host
DB_PORT=5432              // PostgreSQL port
DB_USER=postgres          // PostgreSQL user
DB_PASSWORD=postgres      // PostgreSQL password
DB_NAME=realtime_db       // Database name
```

For production, override these via Docker environment variables.

## Contributing 🤝

1. Create a feature branch
2. Follow ESLint rules (run `npm run lint`)
3. Add tests for new features
4. Submit pull request

## License 📜

UNLICENSED - Proprietary Project

## Support 💬

For issues and questions, refer to the project documentation or create an issue in the repository.

---

**Last Updated**: January 2026
**Version**: 0.0.1
