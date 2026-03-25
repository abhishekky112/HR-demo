const Payroll = require('../models/Payroll');
const mongoose = require('mongoose');

// @desc    Get all payroll records
// @route   GET /api/payroll
// @access  Private/Admin
exports.getPayrolls = async (req, res) => {
  try {
    const { month, year, userId } = req.query;
    
    let query = {};
    
    if (month && year) {
      query.month = month;
      query.year = parseInt(year);
    }
    
    if (userId) {
      query.user = userId;
    }

    console.log('getPayrolls - Query:', query);
    console.log('getPayrolls - Request user:', req.user?._id, 'Role:', req.user?.role);

    const payrolls = await Payroll.find(query)
      .populate('user', 'name email department')
      .sort({ createdAt: -1 });
    
    console.log('getPayrolls - Found count:', payrolls.length);
    res.json(payrolls);
  } catch (error) {
    console.error('getPayrolls error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get my payroll records
// @route   GET /api/payroll/my
// @access  Private
exports.getMyPayrolls = async (req, res) => {
  try {
    console.log('=== getMyPayrolls DEBUG ===');
    console.log('getMyPayrolls - req.user._id:', req.user._id);
    console.log('getMyPayrolls - req.user._id type:', typeof req.user._id);
    console.log('getMyPayrolls - req.user:', JSON.stringify(req.user));
    
    // Convert to ObjectId to ensure proper comparison
    const userId = new mongoose.Types.ObjectId(req.user._id);
    console.log('getMyPayrolls - Converted userId:', userId);
    
    const payrolls = await Payroll.find({ user: userId })
      .sort({ year: -1, month: -1 });
    
    console.log('getMyPayrolls - Found payrolls count:', payrolls.length);
    
    // Debug: Log each payroll record's user ID
    if (payrolls.length > 0) {
      payrolls.forEach((p, i) => {
        console.log(`Payroll ${i} - user:`, p.user, 'type:', typeof p.user);
      });
    }
    
    res.json(payrolls);
  } catch (error) {
    console.error('getMyPayrolls error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create payroll record
// @route   POST /api/payroll
// @access  Private/Admin
exports.createPayroll = async (req, res) => {
  try {
    const { userId, month, year, basicSalary, allowances, deductions } = req.body;

    console.log('=== createPayroll DEBUG ===');
    console.log('createPayroll - Received userId:', userId);
    console.log('createPayroll - userId type:', typeof userId);
    console.log('createPayroll - Request body:', req.body);
    console.log('createPayroll - Admin creating:', req.user?._id, 'Role:', req.user?.role);

    // Validate userId is a valid ObjectId
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      console.error('createPayroll - Invalid userId:', userId);
      return res.status(400).json({ message: 'Invalid user ID' });
    }

    const netSalary = basicSalary + allowances - deductions;

    const payroll = await Payroll.create({
      user: userId,
      month,
      year,
      basicSalary,
      allowances,
      deductions,
      netSalary
    });

    console.log('createPayroll - Created payroll _id:', payroll._id);
    console.log('createPayroll - Stored user (raw):', payroll.user);
    console.log('createPayroll - Stored user type:', typeof payroll.user);

    const populatedPayroll = await Payroll.findById(payroll._id)
      .populate('user', 'name email department');

    console.log('createPayroll - Populated user:', populatedPayroll.user);

    res.status(201).json(populatedPayroll);
  } catch (error) {
    console.error('createPayroll error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update payroll record
// @route   PUT /api/payroll/:id
// @access  Private/Admin
exports.updatePayroll = async (req, res) => {
  try {
    const { month, year, basicSalary, allowances, deductions, paymentStatus } = req.body;

    const payroll = await Payroll.findById(req.params.id);
    if (!payroll) {
      return res.status(404).json({ message: 'Payroll record not found' });
    }

    payroll.month = month || payroll.month;
    payroll.year = year || payroll.year;
    payroll.basicSalary = basicSalary || payroll.basicSalary;
    payroll.allowances = allowances || payroll.allowances;
    payroll.deductions = deductions || payroll.deductions;
    payroll.netSalary = payroll.basicSalary + payroll.allowances - payroll.deductions;
    payroll.paymentStatus = paymentStatus || payroll.paymentStatus;

    const updatedPayroll = await payroll.save();
    const populatedPayroll = await Payroll.findById(updatedPayroll._id)
      .populate('user', 'name email department');

    res.json(populatedPayroll);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete payroll record
// @route   DELETE /api/payroll/:id
// @access  Private/Admin
exports.deletePayroll = async (req, res) => {
  try {
    const payroll = await Payroll.findById(req.params.id);
    if (!payroll) {
      return res.status(404).json({ message: 'Payroll record not found' });
    }

    await payroll.deleteOne();
    res.json({ message: 'Payroll record removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get payroll stats
// @route   GET /api/payroll/stats
// @access  Private/Admin
exports.getPayrollStats = async (req, res) => {
  try {
    const totalPayroll = await Payroll.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: '$netSalary' },
          count: { $sum: 1 }
        }
      }
    ]);

    const pendingPayments = await Payroll.countDocuments({ paymentStatus: 'pending' });
    const paidPayments = await Payroll.countDocuments({ paymentStatus: 'paid' });

    const monthlyPayroll = await Payroll.aggregate([
      {
        $group: {
          _id: { month: '$month', year: '$year' },
          total: { $sum: '$netSalary' }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 }
    ]);

    res.json({
      totalPayroll: totalPayroll[0]?.total || 0,
      totalRecords: totalPayroll[0]?.count || 0,
      pendingPayments,
      paidPayments,
      monthlyPayroll
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};
