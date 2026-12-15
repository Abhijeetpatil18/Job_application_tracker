const router = require('express').Router();
const { rateLimit } = require('express-rate-limit');
const { randomBytes, scrypt, timingSafeEqual, createHash } = require('node:crypto');
const derive = require('node:util').promisify(scrypt);
const isEmail = require('validator/lib/isEmail');
const { User, Session } = require('../models/auth');

const cookie = 'trackly_sid';
const lifetime = 7 * 24 * 60 * 60 * 1000;
const options = {
  httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/api',
};
const limit = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 20,
  message: { success: false, message: 'Too many attempts. Try again in 15 minutes.' },
});

function sessionId(token) {
  return createHash('sha256').update(token).digest('hex');
}

async function hash(password, salt) {
  return derive(password, salt, 64, { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 });
}

function handler(fn) {
  return (req, res, next) => fn(req, res, next).catch(next);
}

const requireUser = handler(async (req, res, next) => {
  const token = req.cookies[cookie];
  const session = typeof token === 'string' && await Session.findOne({
    _id: sessionId(token), expiresAt: { $gt: new Date() },
  }).populate('user', 'email');
  if (!session?.user) {
    return res.status(401).json({ success: false, message: 'Please log in to continue.' });
  }
  req.user = session.user;
  next();
});

async function startSession(req, res, user, status) {
  const previous = req.cookies[cookie];
  if (typeof previous === 'string') await Session.deleteOne({ _id: sessionId(previous) });
  const token = randomBytes(32).toString('hex');
  await Session.create({
    _id: sessionId(token), user: user._id, expiresAt: new Date(Date.now() + lifetime),
  });
  res.cookie(cookie, token, { ...options, maxAge: lifetime });
  res.status(status).json({ success: true, data: { email: user.email } });
}

function validate(req, res, next) {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || email.length > 254 || !isEmail(email.trim())) {
    return res.status(400).json({ success: false, message: 'Enter a valid email address.' });
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 128 || !password.trim()) {
    return res.status(400).json({ success: false, message: 'Use a password with 8 to 128 characters.' });
  }
  req.body.email = email.trim().toLowerCase();
  next();
}

router.post('/signup', limit, validate, handler(async (req, res) => {
  const { email, password } = req.body;
  const salt = randomBytes(16).toString('hex');
  const key = await hash(password, salt);
  let user;
  try {
    user = await User.create({ email, passwordHash: salt + ':' + key.toString('hex') });
  } catch (error) {
    if (error.code !== 11000) throw error;
    return res.status(409).json({ success: false, message: 'Email already registered. Try logging in.' });
  }
  await startSession(req, res, user, 201);
}));

router.post('/login', limit, validate, handler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+passwordHash');
  const [salt, stored] = user ? user.passwordHash.split(':') : [randomBytes(16).toString('hex')];
  const key = await hash(password, salt);
  if (!user || !timingSafeEqual(key, Buffer.from(stored, 'hex'))) {
    return res.status(401).json({ success: false, message: 'Incorrect email or password.' });
  }
  await startSession(req, res, user, 200);
}));

router.get('/me', requireUser, (req, res) => {
  res.json({ success: true, data: { email: req.user.email } });
});

router.post('/logout', handler(async (req, res) => {
  const token = req.cookies[cookie];
  if (typeof token === 'string') await Session.deleteOne({ _id: sessionId(token) });
  res.clearCookie(cookie, options);
  res.json({ success: true, data: null });
}));

module.exports = { router, requireUser };
