require('dotenv').config();
const app = require('./app');
const { connectDB } = require('./config/db');

const PORT = process.env.PORT || 5000;

connectDB().then(async () => {
  const { User, Session } = require('./models/auth');
  await Promise.all([User.init(), Session.init()]);
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}).catch((err) => {
  console.error('Server startup failed:', err.message);
  process.exit(1);
});

module.exports = app;
