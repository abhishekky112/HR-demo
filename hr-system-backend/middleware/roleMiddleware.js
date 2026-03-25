const { protect } = require('./authMiddleware');

const adminOnly = (req, res, next) => {
  console.log('👑 ROLE CHECK: User ID:', req.user?._id, 'Role:', req.user?.role);
  if (req.user?.role !== 'admin') {
    console.log('❌ ACCESS DENIED: Not admin');
    return res.status(403).json({ message: 'Access denied. Admin only.' });
  }
  console.log('✅ ADMIN APPROVED');
  next();
};

module.exports = { adminOnly };
