const express = require('express');
const router = express.Router();
const { 
  getRecruitments, 
  getRecruitmentById,
  createRecruitment, 
  updateRecruitment, 
  deleteRecruitment,
  applyJob,
  updateApplicantStatus,
  getRecruitmentStats 
} = require('../controllers/recruitmentController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/roleMiddleware');

// ============================================
// Admin-only routes (must be defined FIRST)
// These routes handle: /api/recruitment (GET all, POST create)
// ============================================
router.get('/admin/stats', protect, adminOnly, getRecruitmentStats);
router.route('/')
  .get(protect, adminOnly, getRecruitments)
  .post(protect, adminOnly, createRecruitment);

// Admin routes for single recruitment
router.route('/:id')
  .get(protect, adminOnly, getRecruitmentById)
  .put(protect, adminOnly, updateRecruitment)
  .delete(protect, adminOnly, deleteRecruitment);

// Update applicant status
router.put('/:id/applicant/:applicantId', protect, adminOnly, updateApplicantStatus);

// ============================================
// Public routes (no authentication required)
// These MUST come AFTER admin routes
// ============================================

// Get all public job listings
router.get('/public', getRecruitments);

// Apply for a job (public)
router.post('/:id/apply', applyJob);

module.exports = router;
