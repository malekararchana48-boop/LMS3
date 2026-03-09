const express = require('express');
const router= express.Router();
const PDFDocument = require('pdfkit');
const path = require('path');
const Course = require('../models/Course');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// @route  POST /api/certificates/generate
// @descGenerate certificate for course completion
// @access  Private
router.post('/generate', protect, async (req, res) => {
  try {
    const { courseId } = req.body;

    const user = await User.findById(req.user.id);
    const course = await Course.findById(courseId);

    if (!course) {
   return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Check if user is enrolled
    const enrollment = user.enrolledCourses.find(
      enrolled => enrolled.course.toString() === courseId
    );

    if (!enrollment) {
   return res.status(404).json({
        success: false,
        message: 'Not enrolled in this course'
      });
    }

    // Check if course is completed (100% progress)
    if (enrollment.progress < 100) {
   return res.status(400).json({
        success: false,
        message: 'Course not completed yet'
      });
    }

    // Create PDF certificate
    const doc = new PDFDocument({
      layout: 'landscape',
      size: 'A4',
      margins: {
        top: 50,
       bottom: 50,
        left: 50,
        right: 50
      }
    });

    // Set response headers
   res.setHeader('Content-Type', 'application/pdf');
   res.setHeader('Content-Disposition', `attachment; filename=certificate-${user.name}-${course.title}.pdf`);

    // Pipe to response
    doc.pipe(res);

    // Certificate border
    doc.lineWidth(10);
    doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).stroke('#4CAF50');

    doc.lineWidth(2);
    doc.rect(30, 30, doc.page.width - 60, doc.page.height - 60).stroke('#2E7D32');

    // Title
    doc.fontSize(40)
      .font('Helvetica-Bold')
      .fillColor('#2E7D32')
      .text('Certificate of Completion', 0, 100, {
       align: 'center'
      });

    // Subtitle
    doc.fontSize(18)
      .font('Helvetica')
      .fillColor('#333')
      .text('This is to certify that', 0, 180, {
       align: 'center'
      });

    // Student Name
    doc.fontSize(32)
      .font('Helvetica-Bold')
      .fillColor('#1a1a1a')
      .text(user.name.toUpperCase(), 0, 220, {
       align: 'center'
      });

    // Course description
    doc.fontSize(16)
      .font('Helvetica')
      .fillColor('#333')
      .text('has successfully completed the course', 0, 280, {
       align: 'center'
      });

    // Course Title
    doc.fontSize(26)
      .font('Helvetica-Bold')
      .fillColor('#2E7D32')
      .text(course.title, 0, 320, {
       align: 'center'
      });

    // Date
    const completionDate = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    doc.fontSize(14)
      .font('Helvetica')
      .fillColor('#666')
      .text(`Completed on ${completionDate}`, 0, 390, {
       align: 'center'
      });

    // Signature line
    doc.moveTo(200, 450)
      .lineTo(400, 450)
      .stroke('#333');

    doc.fontSize(12)
      .font('Helvetica-Italic')
      .fillColor('#666')
      .text('Instructor Signature', 0, 460, {
       align: 'center'
      });

    // Add seal/decoration
    doc.fontSize(60)
      .fillColor('#FFD700')
      .text('🏆', 0, 450, {
       align: 'right'
      });

    // Footer
    doc.fontSize(10)
      .font('Helvetica')
      .fillColor('#999')
      .text('My LMS Platform | www.lmsplatform.com', 0, doc.page.height - 40, {
       align: 'center'
      });

    // End document
    doc.end();

  } catch (error) {
    console.error('Generate certificate error:', error);
  res.status(500).json({
      success: false,
      message: 'Error generating certificate'
    });
  }
});

// @route GET /api/certificates/my-certificates
// @desc Get user's certificates
// @access  Private
router.get('/my-certificates', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('enrolledCourses.course', 'title thumbnail');

    // Filter completed courses (100% progress)
    const certificates = user.enrolledCourses
      .filter(enrollment => enrollment.progress >= 100)
      .map(enrollment => ({
        courseId: enrollment.course._id,
        courseTitle: enrollment.course.title,
        thumbnail: enrollment.course.thumbnail,
        completedAt: enrollment.completedLessons[enrollment.completedLessons.length - 1]?.completedAt || enrollment.enrolledAt,
        progress: enrollment.progress
      }));

  res.json({
      success: true,
      count: certificates.length,
      data: certificates
    });
  } catch (error) {
    console.error('Get certificates error:', error);
  res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
