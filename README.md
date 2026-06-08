# TaskVault — Secure & Scalable Task Management Application

TaskVault is a modern, responsive, full-stack task management application featuring a Node.js + Express.js backend REST API with JSON Web Token (JWT) Authentication and Role-Based Access Control (RBAC), and a React.js single-page application frontend designed with Tailwind CSS v3 and premium glassmorphism aesthetics.

---

## Project Structure

```text
/backend
  /src
    /config        # Database connection configuration
    /controllers   # Controllers containing register, login, and task CRUD actions
    /middleware    # Middlewares for JWT auth, admin checks, validations, error handler
    /models        # Mongoose User and Task schemas
    /routes        # Auth and Tasks router mappings
  server.js        # Main Express API entrypoint
  .env.example     # Environment template
/frontend
  /src
    /api           # Axios client configured with interceptors
    /components    # Global UI blocks (Navbar, Route Guards, Toast Context)
    /pages         # Main views (Login, Register, Dashboard, Tasks CRUD)
    App.jsx        # Route router setup
    index.css      # Core Tailwind and custom design variables
README.md          # Setup and scalability documentation
```

---

## Getting Started

### Prerequisites
- **Node.js** (v18 or higher recommended)
- **MongoDB** running locally (`mongodb://127.0.0.1:27017/taskvault`) or a MongoDB Atlas URI string.

---

### Backend Setup & Run

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Configuration:
   Duplicate the `.env.example` file to create your `.env` file:
   ```bash
   cp .env.example .env
   ```
   Open the `.env` file and set the required variables:
   - `PORT`: The API port number (defaults to `5000`).
   - `MONGO_URI`: The connection URI for your MongoDB instance.
   - `JWT_SECRET`: A secure key used for signing JSON Web Tokens.

3. Run the Backend:
   - **Development Mode** (auto-reloads on changes using Nodemon):
     ```bash
     npm run dev
     ```
   - **Production Mode**:
     ```bash
     npm start
     ```
   The backend will connect to MongoDB and print:
   `Server running in dev mode on port 5000`
   `API documentation available at http://localhost:5000/api-docs`

4. Interact with the Swagger Documentation:
   Once the server is running, navigate to `http://localhost:5000/api-docs` to view and interact with the REST API documentation.

---

### Frontend Setup & Run

1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```

2. Run the React App:
   - **Start Vite Development Server**:
     ```bash
     npm run dev
     ```
   The app will run locally and display a URL (usually `http://localhost:5173`). Open this URL in your web browser.

---

## Role-Based Access Control (RBAC) Mechanics
- **Standard User**:
  - Register as `user`.
  - Log in to access the private Dashboard and Tasks Board.
  - Can Create, Read, Update, and Delete **only their own** tasks.
  - Attempting to update or delete tasks belonging to other users via API tools will result in an HTTP 403 Forbidden response.
- **Administrator**:
  - Register as `admin`.
  - Can view task statistics representing all tasks in the system.
  - Can view, update, and delete **any** task created by any user in the system. Task cards in the admin Tasks Board display owner names for easier management.

---

## Scalability Notes & Architectural Evolution

To support millions of active tasks and users, the TaskVault application can scale using the following strategies:

### 1. Redis Caching
- **Implementation**: Introduce a Redis caching layer in front of MongoDB.
- **Mechanism**:
  - Cache task lists query operations (e.g. `GET /api/v1/tasks/`). Use the user's ID or role as part of the cache key (e.g. `tasks:user:<id>` or `tasks:admin:all`).
  - Cache user profiles on authentication queries to reduce database read overhead on JWT validations.
  - **Cache Invalidation**: Set cache TTLs (e.g., 5-10 minutes) and actively invalidate matching keys whenever write operations (`POST`, `PUT`, `DELETE`) are processed.

### 2. Horizontal Scaling & High Availability
- **Load Balancing**: Deploy multiple instances of the Express.js server behind an Nginx load balancer or AWS Application Load Balancer (ALB).
- **Stateless Architecture**: The API is fully stateless since JWT verification happens on-the-fly and sessions are not cached on local disk storage. Any instance of the server can process any request.
- **Database Scaling**: Set up a MongoDB Replica Set (one primary write database node with multiple secondary read-only nodes). Enable read preferences (e.g., `secondaryPreferred`) in Mongoose to offload read actions from the primary node.

### 3. Microservices Transition
As the feature set grows (e.g. adding notifications, reporting, sharing), split TaskVault into dedicated microservices communicating asynchronously over a Message Broker (such as RabbitMQ or Apache Kafka):
- **Auth Service**: Manages accounts, credentials, hashes, and token issuances.
- **Task CRUD Service**: Dedicated exclusively to task records and statuses, consuming auth status parameters.
- **Reporting & Statistics Service**: Listens to task changes via event queues to perform background analytics without locking the main task database.
