const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key_change_in_production';

const protect = async (req, res, next) => {
  console.log(`🔐 AUTH [${req.method}] ${req.originalUrl}`);
  console.log('🔐 Headers.Authorization:', req.headers.authorization ? `${req.headers.authorization.substring(0, 30)}...` : 'MISSING');
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      
      // Explicitly select role field along with other fields
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({ message: 'User not found' });
      }

      // Debug: Log user role to verify it's being fetched
      console.log('✅ AUTH SUCCESS: User ID:', decoded.id, 'Role:', req.user.role);

      next();
    } catch (error) {
      console.error('🔴 TOKEN VERIFICATION FAILED for', req.originalUrl);
      console.error('Token:', token ? token.substring(0, 20) + '...' : 'MISSING');
      console.error('Error details:', error.name, error.message);
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

module.exports = { protect };
