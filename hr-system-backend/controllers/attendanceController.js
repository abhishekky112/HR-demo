const Attendance = require('../models/Attendance');
const User = require('../models/User');

// @desc    Get all attendance records
// @route   GET /api/attendance
// @access  Private/Admin
exports.getAttendances = async (req, res) => {
  try {
    const { startDate, endDate, userId, status } = req.query;
    
    let query = {};
    
    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    if (userId) {
      query.user = userId;
    }
    
    if (status) {
      query.status = status;
    }

    const attendances = await Attendance.find(query)
      .populate('user', 'name email department')
      .sort({ date: -1 });
    
    res.json(attendances);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get my attendance records
// @route   GET /api/attendance/my
// @access  Private
exports.getMyAttendances = async (req, res) => {
  try {
    const { month, year } = req.query;
    
    let query = { user: req.user._id };
    
    if (month && year) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0);
      query.date = {
        $gte: startDate,
        $lte: endDate
      };
    }

    const attendances = await Attendance.find(query).sort({ date: -1 });
    res.json(attendances);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create attendance record
// @route   POST /api/attendance
// @access  Private/Admin
exports.createAttendance = async (req, res) => {
  try {
    const { userId, date, checkIn, checkOut, status, notes } = req.body;

    const attendance = await Attendance.create({
      user: userId,
      date,
      checkIn,
      checkOut,
      status,
      notes
    });

    const populatedAttendance = await Attendance.findById(attendance._id)
      .populate('user', 'name email department');

    res.status(201).json(populatedAttendance);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update attendance record
// @route   PUT /api/attendance/:id
// @access  Private/Admin
exports.updateAttendance = async (req, res) => {
  try {
    const { checkIn, checkOut, status, notes } = req.body;

    const attendance = await Attendance.findById(req.params.id);
    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }

    attendance.checkIn = checkIn || attendance.checkIn;
    attendance.checkOut = checkOut || attendance.checkOut;
    attendance.status = status || attendance.status;
    attendance.notes = notes || attendance.notes;

    const updatedAttendance = await attendance.save();
    const populatedAttendance = await Attendance.findById(updatedAttendance._id)
      .populate('user', 'name email department');

    res.json(populatedAttendance);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete attendance record
// @route   DELETE /api/attendance/:id
// @access  Private/Admin
exports.deleteAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id);
    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }

    await attendance.deleteOne();
    res.json({ message: 'Attendance record removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get attendance stats
// @route   GET /api/attendance/stats
// @access  Private/Admin
exports.getAttendanceStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let dateQuery = {};
    if (startDate && endDate) {
      dateQuery = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const totalPresent = await Attendance.countDocuments({ 
      status: 'present',
      ...(startDate && endDate ? { date: dateQuery } : {})
    });
    
    const totalAbsent = await Attendance.countDocuments({ 
      status: 'absent',
      ...(startDate && endDate ? { date: dateQuery } : {})
    });
    
    const totalLate = await Attendance.countDocuments({ 
      status: 'late',
      ...(startDate && endDate ? { date: dateQuery } : {})
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayAttendance = await Attendance.countDocuments({
      date: { $gte: today },
      status: 'present'
    });

    res.json({
      totalPresent,
      totalAbsent,
      totalLate,
      todayAttendance
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};
