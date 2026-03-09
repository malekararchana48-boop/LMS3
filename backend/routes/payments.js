const express = require('express');
const router= express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Course = require('../models/Course');
const Order = require('../models/Order');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// @route  POST /api/payments/create-intent
// @desc  Create payment intent
// @access  Private
router.post('/create-intent', protect, async (req, res) => {
  try {
    const { courseId } = req.body;

    const course = await Course.findById(courseId);

    if (!course) {
    return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Check if already enrolled
    const user = await User.findById(req.user.id);
    const alreadyEnrolled = user.enrolledCourses.some(
      enrolled => enrolled.course.toString() === courseId
    );

    if (alreadyEnrolled) {
    return res.status(400).json({
        success: false,
        message: 'Already enrolled in this course'
      });
    }

    const amount = course.discountPrice > 0 ? course.discountPrice : course.price;

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount * 100, // Stripe uses cents
      currency: 'usd',
      metadata: {
        courseId: courseId.toString(),
        userId: req.user.id.toString(),
        courseTitle: course.title
      }
    });

  res.json({
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret,
        amount: amount,
        courseId: courseId
      }
    });
  } catch (error) {
    console.error('Create payment intent error:', error);
  res.status(500).json({
      success: false,
      message: 'Error creating payment intent'
    });
  }
});

// @route  POST /api/payments/confirm
// @desc  Confirm payment and enroll user
// @access  Private
router.post('/confirm', protect, async (req, res) => {
  try {
    const { paymentIntentId, courseId } = req.body;

    // Verify payment with Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== 'succeeded') {
    return res.status(400).json({
        success: false,
        message: 'Payment not successful'
      });
    }

    const course = await Course.findById(courseId);
    const amount = paymentIntent.amount / 100;

    // Create order record
    const order = await Order.create({
      user: req.user.id,
      course: courseId,
      amount: amount,
      currency: 'usd',
      paymentMethod: 'stripe',
      stripePaymentIntentId: paymentIntentId,
      status: 'completed',
      paidAt: new Date()
    });

    // Enroll user in course
    const user = await User.findById(req.user.id);
    user.enrolledCourses.push({
      course: courseId,
      progress: 0,
      completedLessons: []
    });
    await user.save();

    // Update course enrollment
    course.totalEnrollments += 1;
    course.enrolledStudents.push(req.user.id);
    await course.save();

  res.json({
      success: true,
      message: 'Payment successful! You are now enrolled.',
      data: {
        orderId: order._id,
        courseId: course._id,
        courseTitle: course.title
      }
    });
  } catch (error) {
    console.error('Confirm payment error:', error);
  res.status(500).json({
      success: false,
      message: 'Error confirming payment'
    });
  }
});

// @route GET /api/payments/my-orders
// @desc Get user's order history
// @access  Private
router.get('/my-orders', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate('course', 'title thumbnail price')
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
