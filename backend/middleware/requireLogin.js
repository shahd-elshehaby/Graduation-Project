const path = require('path');
const jwt = require('jsonwebtoken');

// Pages that only logged-in users can open
const PROTECTED = /^\/(profile(\.html)?|(pages|museums)\/.+\.html)\/?$/i;

function isLoggedIn(req) {
    try {
        jwt.verify(req.cookies.token, process.env.JWT_SECRET);
        return true;
    } catch (err) {
        return false;
    }
}

function requireLogin(req, res, next) {
    let page;
    try {
        page = path.posix.normalize(decodeURIComponent(req.path).replace(/\\/g, '/'));
    } catch (err) {
        return res.status(400).send('Bad request');
    }

    if (!PROTECTED.test(page)) return next();

    // Do not let the browser show a saved copy after the login expires
    res.set('Cache-Control', 'no-store');
    if (isLoggedIn(req)) return next();
    res.redirect('/index.html');
}

module.exports = { requireLogin, isLoggedIn };
