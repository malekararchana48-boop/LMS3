const express = require('express');
const router= express.Router();
const Course = require('../models/Course');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/courses
// @desc   Get all courses
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { category, level, search, sort } = req.query;
    
    // Build query
    let query = { isPublished: true };
    
    if (category) query.category = category;
    if (level) query.level = level;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Sort options
    let sortOption = {};
    if (sort === 'price_low') sortOption.price = 1;
    else if (sort === 'price_high') sortOption.price = -1;
    else if (sort === 'rating') sortOption.averageRating = -1;
    else if (sort === 'enrollments') sortOption.totalEnrollments = -1;
    else sortOption.createdAt = -1;

    const courses = await Course.find(query)
      .populate('instructor', 'name email')
      .sort(sortOption);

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

// @route   GET /api/courses/:id
// @desc   Get single course
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('instructor', 'name email avatar')
      .populate('reviews.user', 'name');

    if (!course) {
     return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

   res.json({
      success: true,
      data: course
    });
  } catch (error) {
    console.error('Get course error:', error);
   res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/courses
// @desc   Create new course
// @access  Private/Instructor
router.post('/', protect, authorize('instructor', 'admin'), async (req, res) => {
  try {
    const course = await Course.create({
      ...req.body,
      instructor: req.user.id
    });

    // Add course to instructor's created courses
    await User.findByIdAndUpdate(req.user.id, {
      $push: { createdCourses: course._id }
    });

   res.status(201).json({
      success: true,
      message: 'Course created successfully',
      data: course
    });
  } catch (error) {
    console.error('Create course error:', error);
   res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/courses/:id
// @desc   Update course
// @access  Private/Instructor
router.put('/:id', protect, authorize('instructor', 'admin'), async (req, res) => {
  try {
    let course = await Course.findById(req.params.id);

    if (!course) {
     return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Check if user is the instructor
    if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
     return res.status(403).json({
        success: false,
        message: 'Not authorized to update this course'
      });
    }

    course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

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

// @route   POST /api/courses/:id/enroll
// @desc   Enroll in a course
// @access  Private/Student
router.post('/:id/enroll', protect, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
     return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    const user = await User.findById(req.user.id);

    // Check if already enrolled
    const alreadyEnrolled = user.enrolledCourses.some(
      enrolled => enrolled.course.toString() === req.params.id
    );

    if (alreadyEnrolled) {
     return res.status(400).json({
        success: false,
        message: 'Already enrolled in this course'
      });
    }

    // Add course to user's enrolled courses
    user.enrolledCourses.push({
      course: course._id,
      progress: 0,
      completedLessons: []
    });

    await user.save();

    // Update course enrollment count
    course.totalEnrollments += 1;
    course.enrolledStudents.push(req.user.id);
    await course.save();

   res.json({
      success: true,
      message: 'Successfully enrolled in course',
      data: {
        courseId: course._id,
        courseTitle: course.title
      }
    });
  } catch (error) {
    console.error('Enroll course error:', error);
   res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/courses/:id/review
// @desc   Add review to course
// @access  Private/Student
router.post('/:id/review', protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const course = await Course.findById(req.params.id);

    if (!course) {
     return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Check if user is enrolled
    const user= await User.findById(req.user.id);
    const isEnrolled = user.enrolledCourses.some(
      enrolled => enrolled.course.toString() === req.params.id
    );

    if (!isEnrolled) {
     return res.status(403).json({
        success: false,
        message: 'You must be enrolled to review this course'
      });
    }

    // Add review
    course.reviews.unshift({
      user: req.user.id,
      rating,
      comment
    });

    // Calculate average rating
    const totalRating = course.reviews.reduce((sum, review) => sum + review.rating, 0);
    course.averageRating = Math.round((totalRating / course.reviews.length) * 10) / 10;
    course.totalReviews = course.reviews.length;

    await course.save();

   res.json({
      success: true,
      message: 'Review added successfully',
      data: course
    });
  } catch (error) {
    console.error('Add review error:', error);
   res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
