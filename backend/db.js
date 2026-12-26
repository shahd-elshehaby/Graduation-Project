const mongoose = require('mongoose');

let connecting = null;

// A host like Vercel pauses the app between visits, which can break a connection that is
// still opening. So the routes that need the database call this first: it reuses the open
// connection, or opens a new one, instead of connecting only once when the app starts.
function connectDb() {
    if (mongoose.connection.readyState === 1) return Promise.resolve();

    if (!connecting) {
        connecting = mongoose
            .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 })
            .then(() => console.log('Connected to MongoDB'))
            .finally(() => { connecting = null; });
    }
    return connecting;
}

// Express middleware: tries twice, then answers with a clear message
async function requireDb(req, res, next) {
    try {
        await connectDb().catch(() => connectDb());
    } catch (err) {
        console.error('Error connecting to MongoDB', err.message);
        return res.status(503).json({ msg: 'The database is not available right now. Please try again.' });
    }
    next();
}

module.exports = { connectDb, requireDb };
