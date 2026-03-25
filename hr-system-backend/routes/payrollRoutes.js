const express = require('express');
const router = express.Router();
const { 
  getPayrolls, 
  getMyPayrolls, 
  createPayroll, 
  updatePayroll, 
  deletePayroll,
  getPayrollStats 
} = require('../controllers/payrollController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/roleMiddleware');

// Public routes (self)
router.get('/my', protect, getMyPayrolls);

// Admin routes - apply middleware to all routes below
router.use(protect);
router.use(adminOnly);

router.get('/stats', getPayrollStats);
router.route('/')
  .get(getPayrolls)
  .post(createPayroll);

router.route('/:id')
  .put(updatePayroll)
  .delete(deletePayroll);

module.exports = router;
