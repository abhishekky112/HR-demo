const express = require('express');
const router = express.Router();
const { 
  getPerformances, 
  getMyPerformances, 
  createPerformance, 
  updatePerformance, 
  deletePerformance,
  getPerformanceStats 
} = require('../controllers/performanceController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/roleMiddleware');

// Public routes (self)
router.get('/my', protect, getMyPerformances);

// Admin routes - need protect AND adminOnly before the controller
router.use(protect);
router.use(adminOnly);

router.get('/stats', getPerformanceStats);
router.route('/')
  .get(getPerformances)
  .post(createPerformance);

router.route('/:id')
  .put(updatePerformance)
  .delete(deletePerformance);

module.exports = router;
