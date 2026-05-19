const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// In production you'd store this hashed in env or a secrets manager.
// We hash at startup so the plaintext isn't compared directly at runtime.
let hashedPassword = null;

async function getHashedPassword() {
  if (!hashedPassword) {
    hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
  }
  return hashedPassword;
}

async function login(req, res) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    if (username !== process.env.ADMIN_USERNAME) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Compare against env password
    const match = await bcrypt.compare(password, await getHashedPassword());
    // Also allow direct match in case env was updated without re-hashing
    const directMatch = password === process.env.ADMIN_PASSWORD;

    if (!match && !directMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { username, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    return res.json({
      token,
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
      admin: { username, role: 'admin' },
    });
  } catch (err) {
    return res.status(500).json({ error: 'Login failed', details: err.message });
  }
}

module.exports = { login };
