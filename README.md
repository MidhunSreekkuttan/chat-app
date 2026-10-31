# Chat App

A full-stack, responsive messaging application built with the **MERN stack**. Users can create an account, sign in, manage their profile, find other users, and exchange text messages and images. The application also uses **Socket.IO** for online-user presence and incoming-message delivery.

> **Project status:** Personal project / in development. The repository code is the source of truth for the features and setup described below.

## Features

- **Account registration and login** with password hashing using `bcrypt`.
- **Cookie-based authentication** using JWTs stored in HTTP-only cookies.
- **Password recovery** through a six-digit email OTP using Nodemailer.
- **Profile management**, including profile-picture uploads.
- **Private one-to-one conversations** between registered users.
- **Text and image messages**, with images uploaded to Cloudinary.
- **Online-user presence** using Socket.IO.
- **Incoming message events** delivered through Socket.IO to connected recipients.
- **Server-state fetching and caching** with TanStack Query.
- **Responsive chat interface** with contact/chat lists, loading placeholders, and toast feedback.

## Tech Stack

### Frontend

| Technology | Purpose |
| --- | --- |
| React 19 | UI development |
| Vite | Development server and build tooling |
| Tailwind CSS 4 | Styling |
| React Router | Client-side routing |
| TanStack Query | API data fetching and caching |
| Axios | HTTP requests |
| Socket.IO Client | Real-time connection and presence updates |
| Lucide React | Icons |
| React Hot Toast | Notifications |

### Backend

| Technology | Purpose |
| --- | --- |
| Node.js | JavaScript runtime |
| Express 5 | REST API |
| MongoDB | Database |
| Mongoose | MongoDB object modelling |
| JSON Web Token | Authentication tokens |
| bcrypt | Password hashing |
| Socket.IO | Real-time events and online presence |
| Cloudinary | Image storage |
| Multer | Multipart file handling |
| Nodemailer | Email delivery |
| Validator | Email validation |

## How It Works

1. A user registers or signs in through the React application.
2. The Express API validates credentials and issues an HTTP-only JWT cookie.
3. Protected API routes verify that cookie before returning account or chat data.
4. MongoDB stores user accounts and messages.
5. Profile pictures and message images are uploaded to Cloudinary; the resulting image URLs are stored with the relevant user or message.
6. When an authenticated user connects, Socket.IO registers that user's socket and broadcasts the online-user list.
7. When a message is sent, the API saves it to MongoDB and emits a `newMessage` event to the recipient if they are connected. The frontend also uses TanStack Query to fetch and update cached chat data.

## Project Structure

```text
chat-app/
├── backend/
│   ├── src/
│   │   ├── controller/
│   │   │   ├── messageController.js
│   │   │   └── userController.js
│   │   ├── lib/
│   │   │   ├── email-templates/
│   │   │   ├── cloudinary.js
│   │   │   ├── connectDB.js
│   │   │   ├── createToken.js
│   │   │   ├── nodeMailer.js
│   │   │   └── socket.js
│   │   ├── middleware/
│   │   ├── model/
│   │   ├── routes/
│   │   └── index.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── chat-box/
│   │   │   └── loading-screen/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
├── Backend.bat
├── Frontend.bat
├── LICENCE
└── package.json
```

## Getting Started

### Prerequisites

Install the following before running the project:

- [Node.js](https://nodejs.org/) (the original project notes specify v18 or later)
- [pnpm](https://pnpm.io/) (used in the commands below)
- A MongoDB database, such as [MongoDB Atlas](https://www.mongodb.com/atlas)
- A [Cloudinary](https://cloudinary.com/) account
- A Gmail account with an app password, if you want to use the email OTP feature

### 1. Clone the repository

```bash
git clone https://github.com/MidhunSreekkuttan/chat-app.git
cd chat-app
```

### 2. Configure the backend

Create `backend/.env`:

```env
PORT=5000
FRONTEND_URL=http://localhost:5100
ENVIRONMENT_VARIABLE=development

MOGODB_URL=your_mongodb_connection_string
JWT_SECRET=replace_with_a_long_random_secret

CLOUDINARY_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

NO_REPLAY_EMAIL=your_email@gmail.com
NO_REPLAY_PASSWORD=your_gmail_app_password
```

**Important configuration notes**

- The backend code reads `MOGODB_URL` (spelled this way in the current source), so use that exact variable name unless you also update the code.
- The backend uses `ENVIRONMENT_VARIABLE` to decide cookie and production behaviour. Set it to `development` locally.
- `PORT=5000` matches the frontend's current development Socket.IO URL (`http://localhost:5000`). The backend otherwise defaults to port `3000`.
- Keep secrets out of Git. Do not commit either `.env` file.

### 3. Configure the frontend

The frontend's `UserContext.jsx` checks `VITE_MODE` to select the Socket.IO server URL. Create `frontend/.env`:

```env
VITE_MODE=development
```

The frontend's Axios instance currently makes relative `/api/...` requests, and the Vite configuration shown in this project does not define a development proxy. Configure a proxy in `frontend/vite.config.js` so API and Socket.IO traffic reaches the backend during local development. For example:

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5100,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/socket.io': {
        target: 'http://localhost:5000',
        ws: true,
        changeOrigin: true,
      },
    },
  },
})
```

This proxy configuration is a development setup suggestion; add it to the existing Vite config if you want to use the frontend and backend on separate local ports.

### 4. Install dependencies

Open a terminal in the project root and install backend dependencies:

```bash
cd backend
pnpm install
```

In a second terminal, install frontend dependencies:

```bash
cd frontend
pnpm install
```

### 5. Run the application

Start the backend:

```bash
cd backend
pnpm run dev
```

Start the frontend in another terminal:

```bash
cd frontend
pnpm run dev
```

With the ports configured as above:

- Frontend: `http://localhost:5100`
- Backend: `http://localhost:5000`

The repository also includes `Backend.bat` and `Frontend.bat` scripts for starting each side on Windows.

## API Routes

All routes are mounted under the `/api` prefix.

### User routes

| Method | Endpoint | Authentication | Description |
| --- | --- | --- | --- |
| POST | `/api/user/registration` | No | Register a user |
| POST | `/api/user/login` | No | Sign in |
| POST | `/api/user/sendOtp` | No | Send a password-reset OTP |
| POST | `/api/user/forgetPassword` | No | Verify OTP and update password |
| POST | `/api/user/logout` | No | Clear the login cookie |
| POST | `/api/user/deleteUser` | No | Delete a user by the supplied user ID |
| PUT | `/api/user/updateProfile` | Yes | Upload/update profile picture |
| GET | `/api/user/userAuth` | Yes | Check the login session |
| GET | `/api/user/userData` | Yes | Get the authenticated user's profile data |

### Message routes

| Method | Endpoint | Authentication | Description |
| --- | --- | --- | --- |
| GET | `/api/messages/contacts` | Yes | Get users other than the signed-in user |
| GET | `/api/messages/chats` | Yes | Get existing chat partners |
| GET | `/api/messages/:id` | Yes | Get messages exchanged with a user |
| POST | `/api/messages/send/:id` | Yes | Send a text message and/or image to a user |

For image uploads, the message endpoint expects multipart form data with the `image` field. The profile update endpoint expects the `profilePic` field.

## Security and Configuration Notes

- JWTs are issued in HTTP-only cookies.
- Passwords are hashed with `bcrypt` before being stored.
- Protected REST endpoints and Socket.IO connections verify the login token.
- Configure `FRONTEND_URL` to match the frontend origin.
- Use HTTPS and secure cookie settings in production.
- Use a strong, unique `JWT_SECRET` and keep all service credentials private.

This README describes the current implementation; review authentication, authorization, validation, OTP expiry, and account-deletion behaviour before deploying the application publicly.

## Roadmap

Potential improvements:

- Add read receipts and typing indicators.
- Add group conversations.
- Add audio/video calling.
- Improve message history loading and pagination.
- Add automated tests and more comprehensive request validation.
- Review and harden account-management and password-reset flows.

## License

This project is licensed under the ISC License. See [LICENCE](./LICENCE) for details.

## Author

**Midhun M**

- GitHub: [@MidhunSreekkuttan](https://github.com/MidhunSreekkuttan)
