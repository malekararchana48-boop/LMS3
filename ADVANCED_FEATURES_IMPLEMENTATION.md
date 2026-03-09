# 🚀 Advanced LMS Features Implementation Guide

Complete implementation of video hosting, payment gateways, certificates, progress tracking, live classes, forums, and mobile app architecture.

---

## 📋 Table of Contents

1. [Video Hosting Integration](#1-video-hosting-integration)
2. [Multiple Payment Gateways](#2-multiple-payment-gateways)
3. [Advanced Certificate System](#3-advanced-certificate-system)
4. [Detailed Progress Tracking](#4-detailed-progress-tracking)
5. [Live Classes Integration](#5-live-classes-integration)
6. [Discussion Forum System](#6-discussion-forum-system)
7. [Mobile App Architecture](#7-mobile-app-architecture)

---

## 1. Video Hosting Integration

### Option A: Vimeo Integration (Recommended for Professional Use)

#### Backend Model Update
```javascript
// backend/models/Lesson.js - Enhanced
const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  
  // Multiple video source options
  videoSources: {
    vimeo: {
      videoId: String,
      url: String,
     duration: Number,
      thumbnail: String
    },
    youtube: {
      videoId: String,
      url: String
    },
    awsS3: {
      key: String,
      bucket: String,
      cloudfrontUrl: String
    }
  },
  
  // Primary source
  primarySource: {
    type: String,
    enum: ['vimeo', 'youtube', 'aws_s3', 'local'],
    default: 'youtube'
  },
  
  // For local uploads
  localUpload: {
    filename: String,
    path: String,
    size: Number,
    uploadedAt: Date
  },
  
  duration: Number,
  order: Number,
  isFree: { type: Boolean, default: false },
  resources: [{
    title: String,
    url: String,
    type: String
  }]
});
```

#### Vimeo Upload Route
```javascript
// backend/routes/video.js
const express = require('express');
const router = express.Router();
const axios = require('axios');
const FormData = require('form-data');
const { protect, authorize } = require('../middleware/auth');

// Vimeo configuration
const VIMEO_ACCESS_TOKEN = process.env.VIMEO_ACCESS_TOKEN;
const VIMEO_BASE_URL = 'https://api.vimeo.com';

// @route POST /api/video/upload-vimeo
// @desc   Upload video to Vimeo
// @access  Private/Instructor
router.post('/upload-vimeo', protect, authorize('instructor', 'admin'), async (req, res) => {
  try {
    const { title, description, privacy } = req.body;

    // Create upload ticket with Vimeo
    const response = await axios.post(
      `${VIMEO_BASE_URL}/me/videos`,
      {
       name: title,
        description,
        privacy: {
          view: privacy || 'password',
          password: process.env.VIMEO_PASSWORD
        }
      },
      {
       headers: {
          'Authorization': `Bearer ${VIMEO_ACCESS_TOKEN}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const { uri, upload, player_embed_url } = response.data;
    const videoId = uri.split('/').pop();

   res.json({
      success: true,
      data: {
        videoId,
        uploadUrl: upload.upload_link,
       embedUrl: player_embed_url,
        thumbnail: `https://vumbnail.com/${videoId}.jpg`
      }
    });
  } catch (error) {
    console.error('Vimeo upload error:', error);
   res.status(500).json({
      success: false,
      message: 'Failed to upload to Vimeo'
    });
  }
});

// @route GET /api/video/vimeo/:videoId
// @desc  Get Vimeo video details
// @access  Public
router.get('/vimeo/:videoId', async (req, res) => {
  try {
    const { videoId } = req.params;

    const response = await axios.get(
      `${VIMEO_BASE_URL}/videos/${videoId}`,
      {
       headers: {
          'Authorization': `Bearer ${VIMEO_ACCESS_TOKEN}`
        }
      }
    );

   res.json({
      success: true,
      data: response.data
    });
  } catch (error) {
   res.status(500).json({
      success: false,
      message: 'Failed to fetch video details'
    });
  }
});

module.exports = router;
```

#### Frontend Video Player Component
```html
<!-- components/video-player.html -->
<div class="advanced-video-player">
  <!-- Vimeo Player -->
  <div id="vimeo-player" style="display: none;">
    <iframe 
      src="https://player.vimeo.com/video/{{videoId}}?badge=0&autopause=0&player_id=0&app_id=58479" 
     frameborder="0" 
     allow="autoplay; fullscreen; picture-in-picture" 
     allowfullscreen
      width="100%"
     height="500">
    </iframe>
  </div>

  <!-- YouTube Player -->
  <div id="youtube-player" style="display: none;">
    <iframe 
      width="100%" 
     height="500" 
      src="https://www.youtube.com/embed/{{videoId}}" 
     frameborder="0" 
     allowfullscreen>
    </iframe>
  </div>

  <!-- AWS CloudFront Player -->
  <div id="aws-player" style="display: none;">
    <video controls width="100%" height="500" poster="{{thumbnail}}">
      <source src="{{cloudfrontUrl}}" type="video/mp4">
      Your browser does not support the video tag.
    </video>
  </div>

  <!-- Video Controls & Info -->
  <div class="video-controls">
    <button onclick="toggleFullscreen()">⛶ Fullscreen</button>
    <button onclick="togglePictureInPicture()">🖼️ PiP</button>
    <select onchange="changePlaybackSpeed(this.value)">
      <option value="0.5">0.5x</option>
      <option value="1" selected>1x</option>
      <option value="1.5">1.5x</option>
      <option value="2">2x</option>
    </select>
  </div>

  <!-- Video Transcript -->
  <div class="video-transcript">
    <h4>Transcript</h4>
    <div id="transcript-content"></div>
  </div>
</div>

<script>
// Initialize video player based on source
function initVideoPlayer(source) {
  switch(source.primarySource) {
    case 'vimeo':
     document.getElementById('vimeo-player').style.display = 'block';
      initVimeoPlayer(source.vimeo.videoId);
      break;
    case'youtube':
     document.getElementById('youtube-player').style.display = 'block';
      initYouTubePlayer(source.youtube.videoId);
      break;
    case 'aws_s3':
     document.getElementById('aws-player').style.display = 'block';
      break;
  }
}

// Vimeo Player API Integration
function initVimeoPlayer(videoId) {
  const iframe = document.querySelector('#vimeo-player iframe');
  const player = new Vimeo.Player(iframe);

  player.on('play', () => {
    trackVideoProgress(videoId, 'playing');
  });

  player.on('pause', () => {
    trackVideoProgress(videoId, 'paused');
  });

  player.on('timeupdate', (data) => {
    trackVideoProgress(videoId, 'progress', data.seconds);
  });

  player.on('ended', () => {
    markLessonComplete(videoId);
  });
}

// Track video progress
async function trackVideoProgress(videoId, status, currentTime) {
  const token = localStorage.getItem('authToken');
  
  await fetch('/api/progress/video', {
    method: 'POST',
   headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
   body: JSON.stringify({
      videoId,
      status,
      currentTime,
      watchedAt: new Date()
    })
  });
}

// Additional controls
function toggleFullscreen() {
  const player= document.querySelector('.advanced-video-player');
  if (!document.fullscreenElement) {
    player.requestFullscreen();
  } else {
   document.exitFullscreen();
  }
}

function changePlaybackSpeed(speed) {
  const video = document.querySelector('video');
  if (video) {
    video.playbackRate = parseFloat(speed);
  }
}

async function togglePictureInPicture() {
  const video = document.querySelector('video');
  if (document.pictureInPictureElement) {
    await document.exitPictureInPicture();
  } else {
    await video.requestPictureInPicture();
  }
}
</script>
```

### Option B: AWS S3 + CloudFront Integration

#### S3 Upload Configuration
```javascript
// backend/routes/video-upload.js
const AWS = require('aws-sdk');
const multer = require('multer');
const multerS3 = require('multer-s3');

// AWS Configuration
const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION
});

// Multer S3 upload
const upload = multer({
  storage: multerS3({
    s3: s3,
    bucket: process.env.AWS_S3_BUCKET,
    acl: 'private',
    contentType: multerS3.AUTO_CONTENT_TYPE,
    metadata: (req, file, cb) => {
      cb(null, { fieldName: file.fieldname });
    },
    key: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, `videos/${uniqueSuffix}-${file.originalname}`);
    }
  }),
  limits: {
    fileSize: 500 * 1024 * 1024 // 500MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only video files are allowed'));
    }
  }
});

// @route POST /api/video/upload-s3
// @desc   Upload video to AWS S3
// @access  Private/Instructor
router.post('/upload-s3', protect, authorize('instructor', 'admin'), (req, res) => {
  upload.single('video')(req, res, (err) => {
    if (err) {
     return res.status(400).json({
        success: false,
        message: err.message
      });
    }

    if (!req.file) {
     return res.status(400).json({
        success: false,
        message: 'No video file provided'
      });
    }

    // Generate CloudFront URL
    const cloudfrontUrl = `https://${process.env.CLOUDFRONT_DOMAIN}/${req.file.key}`;

   res.json({
      success: true,
      data: {
        s3Key: req.file.key,
        s3Location: req.file.location,
        cloudfrontUrl,
        size: req.file.size,
        uploadedAt: new Date()
      }
    });
  });
});
```

---

## 2. Multiple Payment Gateways

### Enhanced Payment Model
```javascript
// backend/models/Payment.js
const paymentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
   ref: 'User',
   required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
   ref: 'Course',
   required: true
  },
  amount: {
    type: Number,
   required: true
  },
  currency: {
    type: String,
    default: 'USD'
  },
  paymentGateway: {
    type: String,
    enum: ['stripe', 'razorpay', 'paypal'],
   required: true
  },
  gatewayTransactionId: String,
  status: {
    type: String,
    enum: ['pending', 'success', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentData: {
    // Store gateway-specific data
    stripe: {
      paymentIntentId: String,
      chargeId: String
    },
    razorpay: {
     orderId: String,
      paymentId: String,
      signature: String
    },
    paypal: {
      paymentId: String,
      payerId: String
    }
  },
  refundData: {
   refundedAt: Date,
   refundId: String,
   reason: String
  }
}, {
  timestamps: true
});
```

### Razorpay Integration
```javascript
// backend/routes/payment-razorpay.js
const Razorpay = require('razorpay');
const crypto = require('crypto');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// @route POST /api/payment/razorpay/create-order
// @desc  Create Razorpay order
// @access  Private
router.post('/razorpay/create-order', protect, async (req, res) => {
  try {
    const { courseId } = req.body;
    const course = await Course.findById(courseId);

    if (!course) {
     return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    const amount = course.discountPrice > 0 ? course.discountPrice : course.price;

    const options = {
      amount: amount * 100, // Razorpay uses paise
      currency: 'INR',
     receipt: `receipt_${Date.now()}`,
      notes: {
        courseId: courseId.toString(),
        userId: req.user.id.toString(),
        courseTitle: course.title
      }
    };

    const order = await razorpay.orders.create(options);

   res.json({
      success: true,
      data: {
       orderId: order.id,
        amount: amount,
        currency: 'INR',
        key: process.env.RAZORPAY_KEY_ID
      }
    });
  } catch (error) {
    console.error('Razorpay order creation error:', error);
   res.status(500).json({
      success: false,
      message: 'Failed to create payment order'
    });
  }
});

// @route POST /api/payment/razorpay/verify
// @desc  Verify Razorpay payment
// @access  Private
router.post('/razorpay/verify', protect, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, courseId } = req.body;

    // Verify signature
    const sign = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(sign.toString())
      .digest('hex');

    if (razorpay_signature !== expectedSign) {
     return res.status(400).json({
        success: false,
        message: 'Invalid payment signature'
      });
    }

    // Fetch payment details
    const payment = await razorpay.payments.fetch(razorpay_payment_id);

    if (payment.status !== 'captured') {
     return res.status(400).json({
        success: false,
        message: 'Payment not captured'
      });
    }

    // Enroll student in course
    const user = await User.findById(req.user.id);
    user.enrolledCourses.push({
      course: courseId,
      progress: 0,
      completedLessons: []
    });
    await user.save();

    // Update course enrollment
    const course = await Course.findById(courseId);
    course.totalEnrollments += 1;
    course.enrolledStudents.push(req.user.id);
    await course.save();

    // Create payment record
    const paymentRecord = await Payment.create({
      user: req.user.id,
      course: courseId,
      amount: payment.amount / 100,
      currency: 'INR',
      paymentGateway: 'razorpay',
      gatewayTransactionId: razorpay_payment_id,
      status: 'success',
      paymentData: {
        razorpay: {
         orderId: razorpay_order_id,
          paymentId: razorpay_payment_id,
          signature: razorpay_signature
        }
      }
    });

   res.json({
      success: true,
      message: 'Payment successful!',
      data: {
        paymentId: paymentRecord._id,
        courseId: course._id
      }
    });
  } catch (error) {
    console.error('Razorpay verification error:', error);
   res.status(500).json({
      success: false,
      message: 'Payment verification failed'
    });
  }
});
```

### PayPal Integration
```javascript
// backend/routes/payment-paypal.js
const paypal = require('@paypal/checkout-server-sdk');

// PayPal client setup
function client() {
  return new paypal.core.PayPalHttpClient(
    process.env.PAYPAL_ENVIRONMENT === 'production'
      ? new paypal.core.LiveEnvironment(
          process.env.PAYPAL_CLIENT_ID,
          process.env.PAYPAL_CLIENT_SECRET
        )
      : new paypal.core.SandboxEnvironment(
          process.env.PAYPAL_CLIENT_ID,
          process.env.PAYPAL_CLIENT_SECRET
        )
  );
}

// @route POST /api/payment/paypal/create-order
// @desc  Create PayPal order
// @access  Private
router.post('/paypal/create-order', protect, async (req, res) => {
  try {
    const { courseId } = req.body;
    const course = await Course.findById(courseId);
    const amount = course.discountPrice > 0 ? course.discountPrice : course.price;

    const request = new paypal.orders.OrdersCreateRequest();
   request.prefer("return=representation");
   request.requestBody({
      intent: 'CAPTURE',
      purchase_units: [{
        amount: {
          currency_code: 'USD',
          value: amount.toFixed(2)
        },
        description: course.title
      }]
    });

    const order= await client().execute(request);

   res.json({
      success: true,
      data: {
       orderId: order.result.id,
        approveLink: order.result.links.find(link => link.rel === 'approve').href
      }
    });
  } catch (error) {
    console.error('PayPal order creation error:', error);
   res.status(500).json({
      success: false,
      message: 'Failed to create PayPal order'
    });
  }
});

// @route POST /api/payment/paypal/capture
// @desc   Capture PayPal payment
// @access  Private
router.post('/paypal/capture', protect, async (req, res) => {
  try {
    const { orderId, courseId } = req.body;

    const request = new paypal.orders.OrdersCaptureRequest(orderId);
   request.requestBody({});

    const capture = await client().execute(request);

    // Enroll student
    const user = await User.findById(req.user.id);
    user.enrolledCourses.push({
      course: courseId,
      progress: 0,
      completedLessons: []
    });
    await user.save();

    // Create payment record
    await Payment.create({
      user: req.user.id,
      course: courseId,
      amount: parseFloat(capture.result.purchase_units[0].payments.captures[0].amount.value),
      currency: 'USD',
      paymentGateway: 'paypal',
      gatewayTransactionId: capture.result.id,
      status: 'success',
      paymentData: {
        paypal: {
         orderId,
          captureId: capture.result.id
        }
      }
    });

   res.json({
      success: true,
      message: 'Payment successful!'
    });
  } catch (error) {
    console.error('PayPal capture error:', error);
   res.status(500).json({
      success: false,
      message: 'Payment capture failed'
    });
  }
});
```

---

## 3. Advanced Certificate System

### Enhanced Certificate Model
```javascript
// backend/models/Certificate.js
const certificateSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
   ref: 'User',
   required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
   ref: 'Course',
   required: true
  },
  certificateNumber: {
    type: String,
    unique: true,
   required: true
  },
  issuedDate: {
    type: Date,
    default: Date.now
  },
  grade: {
    type: String,
    enum: ['A+', 'A', 'B+', 'B', 'C', 'Pass']
  },
  score: Number,
  qrCode: {
    type: String,
   required: true
  },
  verificationUrl: String,
  template: {
    type: String,
    default: 'professional'
  }
}, {
  timestamps: true
});

// Generate unique certificate number
certificateSchema.pre('save', function(next) {
  if (!this.certificateNumber) {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    this.certificateNumber = `CERT-${timestamp}-${random}`;
  }
  next();
});
```

### Advanced Certificate Generator
```javascript
// backend/utils/certificate-generator.js
const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');

class CertificateGenerator {
  async generate(certificateData) {
    const { userName, courseName, completionDate, instructorName, score, grade } = certificateData;

    // Create PDF document
    const doc = new PDFDocument({
      layout: 'landscape',
      size: 'A4',
      margins: {
        top: 0,
       bottom: 0,
        left: 0,
        right: 0
      }
    });

    // Generate QR code
    const verificationUrl = `${process.env.FRONTEND_URL}/verify-certificate/${certificateData.certificateNumber}`;
    const qrCodeDataUrl = await QRCode.toDataURL(verificationUrl);

    // Load certificate template based on design
    const templatePath = path.join(__dirname, `../templates/certificates/${certificateData.template}.pdf`);
    
    if (fs.existsSync(templatePath)) {
     doc.image(templatePath, 0, 0, {
        width: doc.page.width,
       height: doc.page.height
      });
    } else {
      // Draw custom border if no template
      this.drawBorder(doc);
    }

    // Add content
   doc.fontSize(50)
       .font('Helvetica-Bold')
       .fillColor('#1a1a1a')
       .text('Certificate of Completion', 0, 120, {
        align: 'center'
       });

   doc.fontSize(20)
       .font('Helvetica')
       .fillColor('#333')
       .text('This is to certify that', 0, 200, {
        align: 'center'
       });

   doc.fontSize(40)
       .font('Helvetica-Bold')
       .fillColor('#2c3e50')
       .text(userName.toUpperCase(), 0, 240, {
        align: 'center'
       });

   doc.fontSize(18)
       .font('Helvetica')
       .fillColor('#555')
       .text('has successfully completed the course', 0, 310, {
        align: 'center'
       });

   doc.fontSize(28)
       .font('Helvetica-Bold')
       .fillColor('#3498db')
       .text(courseName, 0, 350, {
        align: 'center'
       });

   doc.fontSize(16)
       .font('Helvetica')
       .fillColor('#666')
       .text(`Completed on ${new Date(completionDate).toLocaleDateString('en-US', {
         year: 'numeric',
         month: 'long',
         day: 'numeric'
       })}`, 0, 410, {
        align: 'center'
       });

    // Add score and grade if available
    if (score && grade) {
     doc.fontSize(16)
         .font('Helvetica-Bold')
         .fillColor('#27ae60')
         .text(`Grade: ${grade} | Score: ${score}%`, 0, 440, {
          align: 'center'
         });
    }

    // Signature line
   doc.moveTo(200, 480)
       .lineTo(450, 480)
       .stroke('#333');

   doc.fontSize(14)
       .font('Helvetica-Italic')
       .fillColor('#666')
       .text(instructorName, 200, 490, {
         width: 250,
        align: 'center'
       });

   doc.fontSize(12)
       .font('Helvetica')
       .fillColor('#999')
       .text('Course Instructor', 200, 510, {
         width: 250,
        align: 'center'
       });

    // Add QR code
    const qrSize = 100;
   doc.image(qrCodeDataUrl, doc.page.width - qrSize - 50, doc.page.height - qrSize - 50, {
      width: qrSize,
     height: qrSize
    });

    // Certificate number
   doc.fontSize(10)
       .font('Helvetica')
       .fillColor('#999')
       .text(`Certificate No: ${certificateData.certificateNumber}`, 50, doc.page.height - 40, {
        align: 'left'
       });

    // Verification URL
   doc.fontSize(10)
       .font('Helvetica')
       .fillColor('#3498db')
       .text(`Verify at: ${verificationUrl}`, doc.page.width - 50, doc.page.height - 40, {
        align: 'right'
       });

   return doc;
  }

  drawBorder(doc) {
    // Outer border
   doc.lineWidth(15);
   doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).stroke('#gold');

    // Inner border
   doc.lineWidth(2);
   doc.rect(30, 30, doc.page.width - 60, doc.page.height - 60).stroke('#2c3e50');

    // Decorative corners
    const cornerSize = 50;
    // Top-left
   doc.moveTo(30, 80)
       .lineTo(30, 30)
       .lineTo(80, 30)
       .stroke('#gold');
    
    // Top-right
   doc.moveTo(doc.page.width - 80, 30)
       .lineTo(doc.page.width - 30, 30)
       .lineTo(doc.page.width - 30, 80)
       .stroke('#gold');
    
    // Bottom-left
   doc.moveTo(30, doc.page.height - 80)
       .lineTo(30, doc.page.height - 30)
       .lineTo(80, doc.page.height - 30)
       .stroke('#gold');
    
    // Bottom-right
   doc.moveTo(doc.page.width - 80, doc.page.height - 30)
       .lineTo(doc.page.width - 30, doc.page.height - 30)
       .lineTo(doc.page.width - 30, doc.page.height - 80)
       .stroke('#gold');
  }
}

module.exports = new CertificateGenerator();
```

---

## 4. Detailed Progress Tracking System

### Progress Model
```javascript
// backend/models/Progress.js
const progressSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
   ref: 'User',
   required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
   ref: 'Course',
   required: true
  },
  overallProgress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  lessons: [{
    lessonId: String,
    completed: {
      type: Boolean,
      default: false
    },
    completedAt: Date,
    videoProgress: {
      watchedSeconds: Number,
      totalSeconds: Number,
      percentage: Number,
      lastWatchedAt: Date
    },
    quizScore: {
      attempted: Boolean,
      score: Number,
      totalQuestions: Number,
      percentage: Number,
      attempts: [{
        date: Date,
        score: Number
      }]
    }
  }],
  timeSpent: {
    totalMinutes: Number,
    lastActiveAt: Date
  },
  streaks: {
    current: Number,
    longest: Number,
    lastActivityDate: Date
  }
}, {
  timestamps: true
});

// Index for efficient queries
progressSchema.index({ user: 1, course: 1 });

// Calculate overall progress
progressSchema.methods.calculateProgress = function() {
  const totalLessons = this.lessons.length;
  const completedLessons = this.lessons.filter(l => l.completed).length;
  
  this.overallProgress = Math.round((completedLessons / totalLessons) * 100);
  return this.overallProgress;
};

// Update streak
progressSchema.methods.updateStreak = function() {
  const today = new Date().setHours(0, 0, 0, 0);
  const lastActivity = this.streaks.lastActivityDate?.setHours(0, 0, 0, 0);
  
  if (today === lastActivity) {
   return; // Already updated today
  }
  
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  yesterday.setHours(0, 0, 0, 0);
  
  if (today - lastActivity === 86400000) { // 24 hours
    this.streaks.current += 1;
    this.streaks.longest = Math.max(this.streaks.current, this.streaks.longest);
  } else if (today - lastActivity > 86400000) {
    this.streaks.current = 1; // Reset streak
  }
  
  this.streaks.lastActivityDate = new Date();
};
```

### Progress Tracking Routes
```javascript
// backend/routes/progress.js
// @route POST /api/progress/lesson
// @desc   Mark lesson as complete
// @access  Private
router.post('/lesson', protect, async (req, res) => {
  try {
    const { courseId, lessonId } = req.body;

    let progress = await Progress.findOne({ user: req.user.id, course: courseId });

    if (!progress) {
      progress = new Progress({
        user: req.user.id,
        course: courseId,
        lessons: []
      });
    }

    // Find or create lesson progress
    let lessonProgress = progress.lessons.id(lessonId);
    
    if (!lessonProgress) {
      lessonProgress = { _id: lessonId };
      progress.lessons.push(lessonProgress);
    }

    lessonProgress.completed = true;
    lessonProgress.completedAt = new Date();

    // Calculate overall progress
    progress.calculateProgress();
    progress.updateStreak();

    await progress.save();

    // Update user's enrolled courses progress
    const user = await User.findById(req.user.id);
    const enrolledCourse = user.enrolledCourses.id(courseId);
    if (enrolledCourse) {
      enrolledCourse.progress = progress.overallProgress;
      await user.save();
    }

    // Check if course is completed
    if (progress.overallProgress >= 100) {
      // Generate certificate eligibility
      await Certificate.create({
        user: req.user.id,
        course: courseId,
       issuedDate: new Date(),
        qrCode: `CERT-${req.user.id}-${courseId}`
      });
    }

   res.json({
      success: true,
      data: {
        progress: progress.overallProgress,
        completed: true,
        certificateEligible: progress.overallProgress >= 100
      }
    });
  } catch (error) {
    console.error('Progress update error:', error);
   res.status(500).json({
      success: false,
      message: 'Failed to update progress'
    });
  }
});

// @route GET /api/progress/course/:courseId
// @desc  Get detailed progress for a course
// @access  Private
router.get('/course/:courseId', protect, async (req, res) => {
  try {
    const progress = await Progress.findOne({
      user: req.user.id,
      course: req.params.courseId
    }).populate('course', 'title lessons');

    if (!progress) {
     return res.json({
        success: true,
        data: {
          overallProgress: 0,
          lessons: [],
          timeSpent: 0
        }
      });
    }

   res.json({
      success: true,
      data: progress
    });
  } catch (error) {
    console.error('Get progress error:', error);
   res.status(500).json({
      success: false,
      message: 'Failed to get progress'
    });
  }
});
```

---

## 5. Live Classes Integration

### Zoom Integration
```javascript
// backend/routes/live-classes.js
const axios = require('axios');

// Zoom API credentials
const ZOOM_ACCOUNT_ID = process.env.ZOOM_ACCOUNT_ID;
const ZOOM_CLIENT_ID = process.env.ZOOM_CLIENT_ID;
const ZOOM_CLIENT_SECRET = process.env.ZOOM_CLIENT_SECRET;

// Get Zoom access token
async function getZoomAccessToken() {
  const response = await axios.post(
    'https://zoom.us/oauth/token',
    new URLSearchParams({
      grant_type: 'account_credentials',
      account_id: ZOOM_ACCOUNT_ID
    }),
    {
     headers: {
        Authorization: `Basic ${Buffer.from(`${ZOOM_CLIENT_ID}:${ZOOM_CLIENT_SECRET}`).toString('base64')}`
      }
    }
  );
  return response.data.access_token;
}

// @route POST /api/live/create-meeting
// @desc  Create Zoom meeting for live class
// @access  Private/Instructor
router.post('/create-meeting', protect, authorize('instructor', 'admin'), async (req, res) => {
  try {
    const { topic, startTime, duration, agenda } = req.body;
    const accessToken = await getZoomAccessToken();

    const meetingConfig = {
      topic,
      type: 2, // Scheduled meeting
      start_time: startTime,
     duration,
      agenda,
      settings: {
        host_video: true,
        participant_video: true,
        join_before_host: false,
        mute_upon_entry: true,
        waiting_room: true,
        approval_type: 0,
       registration_type: 1,
        auto_recording: 'cloud'
      }
    };

    const response = await axios.post(
      'https://api.zoom.us/v2/users/me/meetings',
      meetingConfig,
      {
       headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const meeting= response.data;

    // Save meeting to database
    const liveClass = await LiveClass.create({
      instructor: req.user.id,
      topic,
      startTime,
     duration,
      zoomMeetingId: meeting.id,
      joinUrl: meeting.join_url,
      startUrl: meeting.start_url,
      status: 'scheduled'
    });

   res.json({
      success: true,
      data: {
        meetingId: meeting.id,
        joinUrl: meeting.join_url,
        startUrl: meeting.start_url,
        password: meeting.password,
        liveClassId: liveClass._id
      }
    });
  } catch (error) {
    console.error('Zoom meeting creation error:', error);
   res.status(500).json({
      success: false,
      message: 'Failed to create Zoom meeting'
    });
  }
});

// Frontend component for joining live class
```html
<div class="live-class-container">
  <div id="zoom-meetings" class="meetings-list"></div>
  
  <div class="meeting-room" style="display: none;">
    <iframe 
      id="zoom-iframe"
      width="100%"
     height="600"
     frameborder="0">
    </iframe>
    
    <div class="meeting-controls">
      <button onclick="toggleAudio()">🎤 Toggle Audio</button>
      <button onclick="toggleVideo()">📹 Toggle Video</button>
      <button onclick="raiseHand()">✋ Raise Hand</button>
      <button onclick="leaveMeeting()" style="background: #e74c3c;">Leave Meeting</button>
    </div>
  </div>
</div>

<script>
async function joinMeeting(meetingUrl) {
  const iframe = document.getElementById('zoom-iframe');
  iframe.src = meetingUrl;
  
  document.querySelector('.meetings-list').style.display = 'none';
  document.querySelector('.meeting-room').style.display = 'block';
}

function toggleAudio() {
  // Use Zoom Web SDK for audio control
  const client = zoomSdk.getClient();
  client.toggleAudio();
}

function toggleVideo() {
  const client = zoomSdk.getClient();
  client.toggleVideo();
}

function raiseHand() {
  // Send signal to instructor
  fetch('/api/live/raise-hand', {
    method: 'POST',
   headers: {
      'Authorization': `Bearer ${localStorage.getItem('authToken')}`
    },
   body: JSON.stringify({ meetingId: currentMeetingId })
  });
}
</script>
```

---

## 6. Discussion Forum System

### Forum Model
```javascript
// backend/models/Forum.js
const postSchema = new mongoose.Schema({
  course: {
    type: mongoose.Schema.Types.ObjectId,
   ref: 'Course',
   required: true
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
   ref: 'User',
   required: true
  },
  title: {
    type: String,
   required: true,
    trim: true
  },
  content: {
    type: String,
   required: true
  },
  tags: [String],
  category: {
    type: String,
    enum: ['General', 'Question', 'Discussion', 'Resources', 'Announcements'],
    default: 'General'
  },
  upvotes: [{
    type: mongoose.Schema.Types.ObjectId,
   ref: 'User'
  }],
  downvotes: [{
    type: mongoose.Schema.Types.ObjectId,
   ref: 'User'
  }],
  views: {
    type: Number,
    default: 0
  },
  replies: [{
    author: {
      type: mongoose.Schema.Types.ObjectId,
     ref: 'User'
    },
    content: String,
    createdAt: {
      type: Date,
      default: Date.now
    },
    upvotes: [{
      type: mongoose.Schema.Types.ObjectId,
     ref: 'User'
    }]
  }],
  isPinned: {
    type: Boolean,
    default: false
  },
  isResolved: {
    type: Boolean,
    default: false
  },
  resolvedReply: {
    type: mongoose.Schema.Types.ObjectId
  }
}, {
  timestamps: true
});

postSchema.index({ course: 1, createdAt: -1 });
postSchema.index({ tags: 1 });
```

### Real-time Chat with Socket.IO
```javascript
// backend/socket.js
const socketIO = require('socket.io');

let io;

exports.initializeSocket = (server) => {
  io = socketIO(server, {
    cors: {
     origin: process.env.FRONTEND_URL,
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Join course room
    socket.on('join-course', (courseId) => {
      socket.join(`course-${courseId}`);
      console.log(`User joined course-${courseId}`);
    });

    // New discussion post
    socket.on('new-post', (data) => {
      io.to(`course-${data.courseId}`).emit('post-created', data);
    });

    // New reply
    socket.on('new-reply', (data) => {
      io.to(`course-${data.courseId}`).emit('reply-created', data);
    });

    // Live typing indicator
    socket.on('typing', (data) => {
      socket.to(`course-${data.courseId}`).emit('user-typing', {
        userId: data.userId,
        userName: data.userName
      });
    });

    // Online users count
    socket.on('get-online-users', (courseId) => {
      const room = io.sockets.adapter.rooms.get(`course-${courseId}`);
      const userCount = room ? room.size : 0;
      
      socket.emit('online-users', userCount);
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });

  return io;
};

// Emit real-time updates
exports.emitNewPost = (postData) => {
  if (io) {
    io.to(`course-${postData.courseId}`).emit('post-created', postData);
  }
};
```

---

## 7. Mobile App Architecture

### React Native Project Structure
```
lms-mobile/
├── src/
│   ├── components/
│   │   ├── VideoPlayer.js
│   │   ├── CourseCard.js
│   │   ├── ProgressBar.js
│   │   └── QuizComponent.js
│   ├── screens/
│   │   ├── HomeScreen.js
│   │   ├── CourseDetailScreen.js
│   │   ├── VideoPlayerScreen.js
│   │   ├── ProfileScreen.js
│   │   └── DownloadedVideosScreen.js
│   ├── navigation/
│   │   └── AppNavigator.js
│   ├── services/
│   │   ├── api.js
│   │   ├── auth.js
│   │   └── videoDownload.js
│   ├── store/
│   │   ├── slices/
│   │   │   ├── userSlice.js
│   │   │   ├── coursesSlice.js
│   │   │   └── progressSlice.js
│   │   └── store.js
│   └── utils/
│       ├── constants.js
│       └── helpers.js
├── App.js
└── package.json
```

### React Native Video Player Component
```javascript
// src/components/VideoPlayer.js
import React, { useState, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import Video from 'react-native-video';
import Icon from 'react-native-vector-icons/MaterialIcons';

const VideoPlayer= ({ videoUrl, onProgressUpdate }) => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(true);

  const onLoaded = (data) => {
    setDuration(data.duration);
  };

  const onProgress = (data) => {
    setCurrentTime(data.currentTime);
    onProgressUpdate?.(data.currentTime, data.duration);
  };

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const seek = (time) => {
    videoRef.current?.seek(time);
    setCurrentTime(time);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
   return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <View style={styles.container}>
      <Video
       ref={videoRef}
        source={{ uri: videoUrl }}
        style={styles.video}
        paused={!isPlaying}
        onLoaded={onLoaded}
        onProgress={onProgress}
        onEnd={() => setIsPlaying(false)}
       resizeMode="contain"
      />

      {showControls && (
        <View style={styles.controls}>
          <TouchableOpacity onPress={togglePlayPause} style={styles.playButton}>
            <Icon name={isPlaying ? 'pause' : 'play-arrow'} size={40} color="#fff" />
          </TouchableOpacity>

          <Text style={styles.timeText}>
            {formatTime(currentTime)} / {formatTime(duration)}
          </Text>

          <TouchableOpacity 
            onPress={() => seek(currentTime - 10)} 
            style={styles.seekButton}
          >
            <Icon name="replay-10" size={30} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={() => seek(currentTime +10)} 
            style={styles.seekButton}
          >
            <Icon name="forward-10" size={30} color="#fff" />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: '#000',
  },
  video: {
    width: '100%',
   height: 250,
  },
  controls: {
    position: 'absolute',
   bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 20,
    flexDirection: 'row',
   alignItems: 'center',
    justifyContent: 'space-between',
  },
  playButton: {
    flex: 1,
   alignItems: 'center',
  },
  timeText: {
    color: '#fff',
    fontSize: 14,
    marginHorizontal: 10,
  },
  seekButton: {
    padding: 5,
  },
});

export default VideoPlayer;
```

---

## 📊 Complete Package Dependencies

### Backend (package.json additions)
```json
{
  "dependencies": {
    "axios": "^1.6.0",
    "@paypal/checkout-server-sdk": "^1.0.3",
    "razorpay": "^2.9.2",
    "qrcode": "^1.5.3",
    "multer": "^1.4.5-lts.1",
    "multer-s3": "^3.0.1",
    "aws-sdk": "^2.1500.0",
    "socket.io": "^4.7.2",
    "react-native-video": "^5.2.1",
    "@zoomus/websdk": "^2.19.3"
  }
}
```

---

**Total Implementation:**Complete advanced LMS with professional video hosting, multiple payment options, advanced certificates, detailed progress tracking, live classes, discussion forums, and mobile app architecture! 🚀
