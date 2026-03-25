const Recruitment = require('../models/Recruitment');

// @desc    Get all recruitment records
// @route   GET /api/recruitment
// @access  Private/Admin
exports.getRecruitments = async (req, res) => {
  try {
    const { status, department } = req.query;
    
    let query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (department) {
      query.department = department;
    }

    const recruitments = await Recruitment.find(query)
      .populate('postedBy', 'name')
      .sort({ createdAt: -1 });
    
    res.json(recruitments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single recruitment
// @route   GET /api/recruitment/:id
// @access  Public
exports.getRecruitmentById = async (req, res) => {
  try {
    const recruitment = await Recruitment.findById(req.params.id)
      .populate('postedBy', 'name');
    
    if (!recruitment) {
      return res.status(404).json({ message: 'Recruitment not found' });
    }
    
    res.json(recruitment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create recruitment
// @route   POST /api/recruitment
// @access  Private/Admin
exports.createRecruitment = async (req, res) => {
  try {
    const { 
      position, department, description, requirements, location, 
      employmentType, experience, salaryRange, status 
    } = req.body;

    const recruitment = await Recruitment.create({
      position,
      department,
      description,
      requirements,
      location,
      employmentType,
      experience,
      salaryRange,
      status: status || 'open',
      postedBy: req.user._id
    });

    const populatedRecruitment = await Recruitment.findById(recruitment._id)
      .populate('postedBy', 'name');

    res.status(201).json(populatedRecruitment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update recruitment
// @route   PUT /api/recruitment/:id
// @access  Private/Admin
exports.updateRecruitment = async (req, res) => {
  try {
    const { 
      position, department, description, requirements, location, 
      employmentType, experience, salaryRange, status 
    } = req.body;

    const recruitment = await Recruitment.findById(req.params.id);
    if (!recruitment) {
      return res.status(404).json({ message: 'Recruitment not found' });
    }

    recruitment.position = position || recruitment.position;
    recruitment.department = department || recruitment.department;
    recruitment.description = description || recruitment.description;
    recruitment.requirements = requirements || recruitment.requirements;
    recruitment.location = location || recruitment.location;
    recruitment.employmentType = employmentType || recruitment.employmentType;
    recruitment.experience = experience || recruitment.experience;
    recruitment.salaryRange = salaryRange || recruitment.salaryRange;
    recruitment.status = status || recruitment.status;

    const updatedRecruitment = await recruitment.save();
    const populatedRecruitment = await Recruitment.findById(updatedRecruitment._id)
      .populate('postedBy', 'name');

    res.json(populatedRecruitment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete recruitment
// @route   DELETE /api/recruitment/:id
// @access  Private/Admin
exports.deleteRecruitment = async (req, res) => {
  try {
    const recruitment = await Recruitment.findById(req.params.id);
    if (!recruitment) {
      return res.status(404).json({ message: 'Recruitment not found' });
    }

    await recruitment.deleteOne();
    res.json({ message: 'Recruitment removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Apply for job
// @route   POST /api/recruitment/:id/apply
// @access  Public
exports.applyJob = async (req, res) => {
  try {
    const { name, email, phone, resume } = req.body;

    const recruitment = await Recruitment.findById(req.params.id);
    if (!recruitment) {
      return res.status(404).json({ message: 'Recruitment not found' });
    }

    if (recruitment.status !== 'open') {
      return res.status(400).json({ message: 'This position is no longer accepting applications' });
    }

    recruitment.applicants.push({
      name,
      email,
      phone,
      resume
    });

    await recruitment.save();
    res.status(201).json({ message: 'Application submitted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update applicant status
// @route   PUT /api/recruitment/:id/applicant/:applicantId
// @access  Private/Admin
exports.updateApplicantStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const recruitment = await Recruitment.findById(req.params.id);
    if (!recruitment) {
      return res.status(404).json({ message: 'Recruitment not found' });
    }

    const applicant = recruitment.applicants.id(req.params.applicantId);
    if (!applicant) {
      return res.status(404).json({ message: 'Applicant not found' });
    }

    applicant.status = status || applicant.status;
    await recruitment.save();

    res.json({ message: 'Applicant status updated' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get recruitment stats
// @route   GET /api/recruitment/stats
// @access  Private/Admin
exports.getRecruitmentStats = async (req, res) => {
  try {
    const openPositions = await Recruitment.countDocuments({ status: 'open' });
    const closedPositions = await Recruitment.countDocuments({ status: 'closed' });
    
    const totalApplicants = await Recruitment.aggregate([
      { $unwind: '$applicants' },
      { $count: 'total' }
    ]);

    const applicantsByStatus = await Recruitment.aggregate([
      { $unwind: '$applicants' },
      { $group: { _id: '$applicants.status', count: { $sum: 1 } } }
    ]);

    res.json({
      openPositions,
      closedPositions,
      totalApplicants: totalApplicants[0]?.total || 0,
      applicantsByStatus
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};
