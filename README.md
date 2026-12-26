# Land of Pharaohs

A full-stack website about Egypt's monuments and museums. Graduation project, Computer Science, Damietta University (2025).

## Features

- More than 30 pages about monuments, museums, kings and queens, and Pharaonic symbols
- Search and image sliders
- English-to-hieroglyphs translator
- Chatbot that uses the Google Gemini API through the back end
- Sign-up and login with input validation, hashed passwords (bcrypt) and JWT

## Built with

- **Front end:** HTML, CSS, JavaScript
- **Back end:** Node.js, Express
- **Database:** MongoDB with Mongoose

## Run it locally

You need Node.js 18 or later, a MongoDB database and a Gemini API key.

```bash
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env` and fill in your values. Then run:

```bash
npm start
```

Open http://localhost:5000

## API

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/auth/signup` | Create an account and return a token |
| POST | `/api/auth/login` | Log in and return a token |
| POST | `/api/chat` | Send a message to the chatbot |

## Author

Shahd Elshehaby: [LinkedIn](https://www.linkedin.com/in/shahd-e-b9780b40b)
