const express = require('express');
const router = express.Router();
const { 
  getAttendances, 
  getMyAttendances, 
  createAttendance, 
  updateAttendance, 
  deleteAttendance,
  getAttendanceStats 
} = require('../controllers/attendanceController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/roleMiddleware');

// Public routes (self) - only the user themselves can access
router.get('/my', protect, getMyAttendances);

// Admin routes - need protect AND adminOnly before the controller
router.use(protect);
router.use(adminOnly);

router.get('/stats', getAttendanceStats);
router.route('/')
  .get(getAttendances)
  .post(createAttendance);

router.route('/:id')
  .put(updateAttendance)
  .delete(deleteAttendance);

module.exports = router;

