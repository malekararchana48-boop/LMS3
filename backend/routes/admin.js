const express = require('express');
const router= express.Router();
const User = require('../models/User');
const Course = require('../models/Course');
const Order = require('../models/Order');
const { protect, authorize } = require('../middleware/auth');

// All routes are protected and require admin role
router.use(protect);
router.use(authorize('admin'));

// @route  GET /api/admin/stats
// @descGet platform statistics
// @access  Private/Admin
router.get('/stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'student' });
    const totalInstructors = await User.countDocuments({ role: 'instructor' });
    const totalCourses = await Course.countDocuments();
    const totalEnrollments = await Course.aggregate([
      { $group: { _id: null, total: { $sum: '$totalEnrollments' } } }
    ]);
    const totalRevenue = await Order.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

  res.json({
      success: true,
      data: {
        totalUsers,
        totalInstructors,
        totalCourses,
        totalEnrollments: totalEnrollments[0]?.total || 0,
        totalRevenue: totalRevenue[0]?.total || 0
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
  res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route  GET /api/admin/users
// @descGet all users
// @access  Private/Admin
router.get('/users', async (req, res) => {
  try {
    const { role, search } = req.query;
    
    let query = {};
    if (role) query.role = role;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .populate('enrolledCourses.course', 'title')
      .populate('createdCourses', 'title')
      .sort({ createdAt: -1 });

  res.json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    console.error('Get users error:', error);
  res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route  PUT /api/admin/users/:id
// @descUpdate user
// @access  Private/Admin
router.put('/users/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
     req.params.id,
     req.body,
      {
        new: true,
        runValidators: true
      }
    ).select('-password');

    if (!user) {
  return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

  res.json({
      success: true,
      message: 'User updated successfully',
      data: user
    });
  } catch (error) {
    console.error('Update user error:', error);
  res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route  DELETE /api/admin/users/:id
// @descDelete user
// @access  Private/Admin
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
  return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Don't allow deleting yourself
    if (user._id.toString() === req.user.id) {
  return res.status(400).json({
        success: false,
        message: 'Cannot delete your own account'
      });
    }

    await user.deleteOne();

  res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
  res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route  GET /api/admin/courses
// @descGet all courses
// @access  Private/Admin
router.get('/courses', async (req, res) => {
  try {
    const courses = await Course.find()
      .populate('instructor', 'name email')
      .sort({ createdAt: -1 });

  res.json({
      success: true,
      count: courses.length,
      data: courses
    });
  } catch (error) {
    console.error('Get courses error:', error);
  res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route  PUT /api/admin/courses/:id
// @descUpdate course
// @access  Private/Admin
router.put('/courses/:id', async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(
     req.params.id,
     req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!course) {
  return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

  res.json({
      success: true,
      message: 'Course updated successfully',
      data: course
    });
  } catch (error) {
    console.error('Update course error:', error);
  res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route  DELETE /api/admin/courses/:id
// @descDelete course
// @access  Private/Admin
router.delete('/courses/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
  return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Remove from instructor's created courses
    await User.findByIdAndUpdate(course.instructor, {
      $pull: { createdCourses: course._id }
    });

    // Remove from all enrolled students
    await User.updateMany(
      { 'enrolledCourses.course': course._id },
      { $pull: { enrolledCourses: { course: course._id } } }
    );

    await course.deleteOne();

  res.json({
      success: true,
      message: 'Course deleted successfully'
    });
  } catch (error) {
    console.error('Delete course error:', error);
  res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route  GET /api/admin/orders
// @descGet all orders
// @access  Private/Admin
router.get('/orders', async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .populate('course', 'title price')
      .sort({ createdAt: -1 });

  res.json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    console.error('Get orders error:', error);
  res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
