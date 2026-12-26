# Land of Pharaohs: Back End

REST API and web server for the Land of Pharaohs website, built with Node.js, Express and MongoDB.

## What it does

- **Sign-up and login:** validates the input, hashes passwords with bcrypt and returns a JWT that expires after one hour
- **Protected pages:** the monument and museum pages and `/profile` open only with a valid login cookie
- **Chatbot:** sends messages to the Google Gemini API from the server, so the API key never reaches the browser
- **Pages:** serves the website pages from `views` and the images, styles and scripts from `public`

## Structure

| Path | Purpose |
| --- | --- |
| `server.js` | Starts the server |
| `app.js` | Sets up Express, the routes and the MongoDB connection |
| `routes/auth.js` | Sign-up and login |
| `routes/chat.js` | Chatbot requests to Gemini |
| `middleware/requireLogin.js` | Protects pages that need a login |
| `models/User.js` | User schema and password hashing |
| `views/` | Website pages |
| `public/` | Images, styles and scripts |

## API

### `POST /api/auth/signup`

```json
{ "name": "Sara", "email": "sara@example.com", "password": "secret123" }
```

Returns `{ "token": "..." }`. Returns status 400 if the input is not valid or the email is already registered.

### `POST /api/auth/login`

```json
{ "email": "sara@example.com", "password": "secret123" }
```

Returns `{ "token": "..." }`. Returns status 400 if the email or password is wrong.

### `POST /api/chat`

Needs the login cookie. Returns status 401 without it.

```json
{ "contents": [{ "role": "user", "parts": [{ "text": "Who built the Great Pyramid?" }] }] }
```

Returns `{ "reply": "..." }`.

## Run it locally

```bash
npm install
```

Copy `.env.example` to `.env`, fill in your values, then run:

```bash
npm start
```

Open http://localhost:5000
