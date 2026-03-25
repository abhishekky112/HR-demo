const Performance = require('../models/Performance');

// @desc    Get all performance records
// @route   GET /api/performance
// @access  Private/Admin
exports.getPerformances = async (req, res) => {
  try {
    const { userId, status } = req.query;
    
    let query = {};
    
    if (userId) {
      query.user = userId;
    }
    
    if (status) {
      query.status = status;
    }

    const performances = await Performance.find(query)
      .populate('user', 'name email department')
      .populate('reviewer', 'name')
      .sort({ createdAt: -1 });
    
    res.json(performances);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get my performance records
// @route   GET /api/performance/my
// @access  Private
exports.getMyPerformances = async (req, res) => {
  try {
    const performances = await Performance.find({ user: req.user._id })
      .populate('reviewer', 'name')
      .sort({ createdAt: -1 });
    res.json(performances);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create performance record
// @route   POST /api/performance
// @access  Private/Admin
exports.createPerformance = async (req, res) => {
  try {
    const { userId, reviewPeriod, rating, goalsAchieved, strengths, areasForImprovement, comments, status } = req.body;

    const performance = await Performance.create({
      user: userId,
      reviewPeriod,
      rating,
      goalsAchieved,
      strengths,
      areasForImprovement,
      comments,
      reviewer: req.user._id,
      status: status || 'pending'
    });

    const populatedPerformance = await Performance.findById(performance._id)
      .populate('user', 'name email department')
      .populate('reviewer', 'name');

    res.status(201).json(populatedPerformance);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update performance record
// @route   PUT /api/performance/:id
// @access  Private/Admin
exports.updatePerformance = async (req, res) => {
  try {
    const { reviewPeriod, rating, goalsAchieved, strengths, areasForImprovement, comments, status } = req.body;

    const performance = await Performance.findById(req.params.id);
    if (!performance) {
      return res.status(404).json({ message: 'Performance record not found' });
    }

    performance.reviewPeriod = reviewPeriod || performance.reviewPeriod;
    performance.rating = rating || performance.rating;
    performance.goalsAchieved = goalsAchieved || performance.goalsAchieved;
    performance.strengths = strengths || performance.strengths;
    performance.areasForImprovement = areasForImprovement || performance.areasForImprovement;
    performance.comments = comments || performance.comments;
    performance.status = status || performance.status;

    const updatedPerformance = await performance.save();
    const populatedPerformance = await Performance.findById(updatedPerformance._id)
      .populate('user', 'name email department')
      .populate('reviewer', 'name');

    res.json(populatedPerformance);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete performance record
// @route   DELETE /api/performance/:id
// @access  Private/Admin
exports.deletePerformance = async (req, res) => {
  try {
    const performance = await Performance.findById(req.params.id);
    if (!performance) {
      return res.status(404).json({ message: 'Performance record not found' });
    }

    await performance.deleteOne();
    res.json({ message: 'Performance record removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get performance stats
// @route   GET /api/performance/stats
// @access  Private/Admin
exports.getPerformanceStats = async (req, res) => {
  try {
    const totalReviews = await Performance.countDocuments();
    const completedReviews = await Performance.countDocuments({ status: 'completed' });
    const pendingReviews = await Performance.countDocuments({ status: 'pending' });

    const averageRating = await Performance.aggregate([
      {
        $group: {
          _id: null,
          avgRating: { $avg: '$rating' }
        }
      }
    ]);

    const topPerformers = await Performance.find({ status: 'completed' })
      .populate('user', 'name department')
      .sort({ rating: -1 })
      .limit(5);

    res.json({
      totalReviews,
      completedReviews,
      pendingReviews,
      averageRating: averageRating[0]?.avgRating?.toFixed(1) || 0,
      topPerformers
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};
