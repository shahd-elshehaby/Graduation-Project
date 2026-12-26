// Node 25+ removed SlowBuffer, but a jsonwebtoken dependency still reads it
const buffer = require('buffer');
if (!buffer.SlowBuffer) buffer.SlowBuffer = buffer.Buffer;

require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const authRoutes = require('./routes/auth');
const chatRoutes = require('./routes/chat');
const { connectDb, requireDb } = require('./db');
const { requireLogin, requireLoginApi, isLoggedIn } = require('./middleware/requireLogin');

for (const name of ['MONGODB_URI', 'JWT_SECRET', 'GEMINI_API_KEY']) {
    if (!process.env[name]) console.warn(`Missing ${name} in backend/.env`);
}

const app = express();

app.use(cors());
app.use(cookieParser());
// Chat messages can include an image, so this route has its own larger limit
app.use('/api/chat', requireLoginApi, bodyParser.json({ limit: '10mb' }), chatRoutes);
app.use(bodyParser.json());

// Visitors start on the guest page
app.get('/', (req, res) => {
    if (isLoggedIn(req)) return res.redirect('/profile');
    res.sendFile(path.join(__dirname, 'views', 'MainSign.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'login.html'));
});

// Images, styles and scripts are open to everyone. Pages are in views/, because a
// host can serve public/ directly, without running the login check below.
app.use(express.static(path.join(__dirname, 'public')));

app.use(requireLogin);
app.use(express.static(path.join(__dirname, 'views'), { index: false }));

// The login cookie is httpOnly, so only the server can remove it
app.post('/api/auth/logout', (req, res) => {
    res.clearCookie('token', { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' });
    res.json({ msg: 'Logged out' });
});

app.use('/api/auth', requireDb, authRoutes);

// On your own computer, connect at once so the window shows if the database works.
// On Vercel the first log in or sign up opens the connection.
if (!process.env.VERCEL) {
    connectDb().catch(err => console.error('Error connecting to MongoDB', err));
}


app.get('/profile', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'profile.html'));
});

module.exports = app;


