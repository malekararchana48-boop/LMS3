# 🔧 Advanced Features Integration Guide

Step-by-step instructions to integrate all advanced features into your LMS platform.

---

## 📋 Quick Navigation

1. [Video Hosting Setup](#video-hosting-setup)
2. [Payment Gateway Configuration](#payment-gateway-configuration)
3. [Certificate System Setup](#certificate-system-setup)
4. [Progress Tracking Implementation](#progress-tracking-implementation)
5. [Live Classes Integration](#live-classes-integration)
6. [Forum System Setup](#forum-system-setup)
7. [Mobile App Development](#mobile-app-development)

---

## Video Hosting Setup

### Step 1: Choose Your Video Hosting Provider

#### Option A: Vimeo (Recommended for Professionals)

**Pros:**
- High quality streaming
- Privacy controls
- No ads
- Analytics
- Custom player

**Setup Steps:**

1. **Create Vimeo Account**
   ```
   Visit: https://vimeo.com
   Choose plan: Starter ($9/month) or higher
   ```

2. **Get API Credentials**
   ```
   - Go to vimeo.com/settings/apps
   - Create new app
   - Get Client ID and Client Secret
   - Generate Access Token
   ```

3. **Configure Backend**
   ```bash
   # Add to backend/.env
   VIMEO_ACCESS_TOKEN=your_vimeo_access_token
   VIMEO_CLIENT_ID=your_vimeo_client_id
   VIMEO_CLIENT_SECRET=your_vimeo_client_secret
  VIMEO_PASSWORD=your_video_password
   ```

4. **Install Dependencies**
   ```bash
  cd backend
   npm install axios
   ```

5. **Upload Your First Video**
   - Login to Vimeo
   - Click "New video"
   - Upload video file
   - Set privacy to "Password protected"
   - Copy video ID from URL

#### Option B: AWS S3 + CloudFront

**Pros:**
- Full control
- Cheaper at scale
- Custom branding
- Unlimited storage

**Setup Steps:**

1. **Create AWS Account**
   ```
   Visit: https://aws.amazon.com
  Create account
  Verify identity
   ```

2. **Create S3 Bucket**
   ```
   - Go to S3 service
   - Click "Create bucket"
   - Name: lms-videos-yourname
   - Region: Choose closest to users
   - Block public access (keep checked)
   ```

3. **Create CloudFront Distribution**
   ```
   - Go to CloudFront service
   - Click "Create Distribution"
   - Origin domain: Select your S3 bucket
   - OAI: Create new OAI
   - Update bucket policy: Yes
   ```

4. **Configure IAM User**
   ```
   - Go to IAM service
   - Create user: lms-uploader
   - Attach policy: AmazonS3FullAccess
   - Copy Access Key ID and Secret
   ```

5. **Update Backend Configuration**
   ```bash
   # Add to backend/.env
   AWS_ACCESS_KEY_ID=your_aws_access_key
   AWS_SECRET_ACCESS_KEY=your_aws_secret_key
   AWS_REGION=us-east-1
   AWS_S3_BUCKET=lms-videos-yourname
  CLOUDFRONT_DOMAIN=your-cloudfront-domain.cloudfront.net
   ```

6. **Install AWS SDK**
   ```bash
   npm install aws-sdk multer multer-s3
   ```

#### Option C: YouTube (Free Option)

**Setup Steps:**

1. **Create YouTube Channel**
   ```
   - Go to youtube.com
   - Sign in with Google
   - Create channel
   ```

2. **Upload Videos as Unlisted**
   ```
   - Click camera icon → Upload video
   - Select video file
   - Set visibility to "Unlisted"
   - Copy video ID
   ```

3. **No API Required**
   - Simply embed using iframe
   - Free forever
   - Less professional

---

## Payment Gateway Configuration

### Stripe Setup (International)

1. **Create Stripe Account**
   ```
   Visit: https://stripe.com
   Click "Sign up"
  Complete business details
   ```

2. **Get API Keys**
   ```
   - Go to Developers > API keys
   - Copy Publishable key (pk_test_...)
   - Copy Secret key (sk_test_...)
   - Enable test mode
   ```

3. **Configure Backend**
   ```bash
   # Add to backend/.env
   STRIPE_PUBLISHABLE_KEY=pk_test_your_key_here
   STRIPE_SECRET_KEY=sk_test_your_key_here
   ```

4. **Test Payment**
   ```
   Use test card: 4242 4242 4242 4242
   Any future date
   Any 3-digit CVC
   ```

### Razorpay Setup (India)

1. **Create Razorpay Account**
   ```
   Visit: https://razorpay.com
   Sign up with business details
  Complete KYC
   ```

2. **Get API Keys**
   ```
   - Go to Settings > API Keys
   - Generate Test Key
   - Copy Key Id and Key Secret
   ```

3. **Configure Backend**
   ```bash
   # Add to backend/.env
   RAZORPAY_KEY_ID=rzp_test_your_key_id
  RAZORPAY_KEY_SECRET=your_key_secret
   ```

4. **Test Payment**
   ```
   Use test card: 4111 1111 1111 1111
   Any CVV
   Any future date
   ```

### PayPal Setup (Global)

1. **Create PayPal Business Account**
   ```
   Visit: https://paypal.com/business
  Create business account
  Verify email and bank
   ```

2. **Get API Credentials**
   ```
   - Go to paypal.com/developer
   - Create app
   - Copy Client ID and Secret
   - Use Sandbox for testing
   ```

3. **Configure Backend**
   ```bash
   # Add to backend/.env
   PAYPAL_CLIENT_ID=your_paypal_client_id
   PAYPAL_CLIENT_SECRET=your_paypal_secret
   PAYPAL_ENVIRONMENT=sandbox
   ```

---

## Certificate System Setup

### PDFKit Installation

```bash
cd backend
npm install pdfkit qrcode
```

### Certificate Template Creation

1. **Design Certificate in Canva**
   ```
   - Visit canva.com
   - Search "Certificate"
   - Choose template
   - Customize with your branding
   - Download as PDF
   ```

2. **Save Template**
   ```
   - Save as: backend/templates/certificates/professional.pdf
   - Keep dimensions: A4 Landscape (297mm x 210mm)
   ```

3. **Test Certificate Generation**
   ```javascript
   // Run this in Node.js
  const certGen = require('./backend/utils/certificate-generator');
   
   certGen.generate({
    userName: 'Test Student',
    courseName: 'Web Development',
    completionDate: new Date(),
     instructorName: 'John Doe',
     score: 85,
    grade: 'A'
   }).then(pdf => {
     pdf.pipe(require('fs').createWriteStream('test-certificate.pdf'));
    console.log('Certificate generated!');
   });
   ```

---

## Progress Tracking Implementation

### Database Schema Update

```javascript
// Add to backend/models/User.js
userSchema.add({
  learningStreak: {
    current: { type: Number, default: 0 },
    longest: { type: Number, default: 0 },
    lastActivityDate: Date
  },
  totalLearningTime: {
   type: Number,
    default: 0 // in minutes
  },
  achievements: [{
   title: String,
    description: String,
    icon: String,
    earnedAt: Date
  }]
});
```

### Frontend Progress Component

```html
<!-- Add to course page -->
<div class="progress-tracker">
  <div class="streak-counter">
    🔥 <span id="current-streak">0</span> day streak
  </div>
  
  <div class="time-spent">
    ⏱️ <span id="total-time">0</span> minutes learned
  </div>
  
  <div class="progress-bar-container">
    <div class="progress-bar">
      <div class="progress-fill" style="width: 0%"></div>
    </div>
    <span class="progress-text">0% complete</span>
  </div>
  
  <div class="achievements">
    <h4>Achievements</h4>
    <div id="achievements-list"></div>
  </div>
</div>

<script>
async function updateProgressUI() {
  const token = localStorage.getItem('authToken');
  
  const response= await fetch('/api/progress/stats', {
   headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  
  const data = await response.json();
  
  document.getElementById('current-streak').textContent = data.streak.current;
  document.getElementById('total-time').textContent = Math.round(data.timeSpent.totalMinutes);
  document.querySelector('.progress-fill').style.width = `${data.overallProgress}%`;
  document.querySelector('.progress-text').textContent = `${data.overallProgress}% complete`;
}
</script>
```

---

## Live Classes Integration

### Zoom Integration Setup

1. **Create Zoom Account**
   ```
   Visit: zoom.us
   Sign up for Pro account ($14.99/month)
   ```

2. **Create Zoom App**
   ```
   - Go to marketplace.zoom.us
   - Develop > Build App
   - Choose "Server-to-Server OAuth"
   - Add scopes: meeting:write, meeting:read
   - Copy Account ID, Client ID, Client Secret
   ```

3. **Configure Backend**
   ```bash
   # Add to backend/.env
   ZOOM_ACCOUNT_ID=your_account_id
   ZOOM_CLIENT_ID=your_client_id
   ZOOM_CLIENT_SECRET=your_client_secret
   ```

4. **Install Axios**
   ```bash
   npm install axios
   ```

5. **Create First Meeting**
   ```javascript
   // Use the code from ADVANCED_FEATURES_IMPLEMENTATION.md
   // POST /api/live/create-meeting
   ```

### Google Meet Alternative (Free)

```html
<!-- Simple embed in course page -->
<div class="live-class-section">
  <h3>Live Class Schedule</h3>
  
  <div class="meeting-card">
    <h4>Introduction Session</h4>
    <p>Date: March 15, 2026 at 3:00 PM</p>
    
    <a href="https://meet.google.com/xxx-yyyy-zzz" 
       target="_blank"
       class="join-button">
      Join Class
    </a>
  </div>
</div>
```

---

## Forum System Setup

### Socket.IO Installation

```bash
cd backend
npm install socket.io socket.io-client
```

### Server Configuration

```javascript
// Add to backend/server.js
const http = require('http');
const socketIO = require('socket.io');

const server= http.createServer(app);
const io = socketIO(server, {
  cors: {
   origin: process.env.FRONTEND_URL || 'http://localhost:8000',
   methods: ['GET', 'POST']
  }
});

// Socket.IO event handlers
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join-course', (courseId) => {
    socket.join(`course-${courseId}`);
  });

  socket.on('new-post', (data) => {
    io.to(`course-${data.courseId}`).emit('post-created', data);
  });

  socket.on('disconnect', () => {
   console.log('User disconnected:', socket.id);
  });
});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

### Frontend Forum Component

```html
<div class="forum-container">
  <div id="posts-list"></div>
  
  <form id="new-post-form">
    <input type="text" id="post-title" placeholder="Post title" required>
    <textarea id="post-content" placeholder="Your question..." required></textarea>
    <button type="submit">Post Question</button>
  </form>
</div>

<script src="/socket.io/socket.io.js"></script>
<script>
const socket = io('http://localhost:5000');

// Join course room
socket.emit('join-course', courseId);

// Listen for new posts
socket.on('post-created', (post) => {
  addPostToList(post);
});

// Submit new post
document.getElementById('new-post-form').addEventListener('submit', async(e) => {
  e.preventDefault();
  
  const title = document.getElementById('post-title').value;
  const content = document.getElementById('post-content').value;
  
  const response = await fetch('/api/forum/posts', {
   method: 'POST',
   headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('authToken')}`
    },
   body: JSON.stringify({ courseId, title, content })
  });
  
  const post = await response.json();
  socket.emit('new-post', post.data);
});
</script>
```

---

## Mobile App Development

### React Native Setup

1. **Install Node.js** (if not already installed)
   ```
   Visit: nodejs.org
   Download and install LTS version
   ```

2. **Install React Native CLI**
   ```bash
   npm install -g react-native-cli
   ```

3. **Create New Project**
   ```bash
   npx react-native init LMSMobile
   ```

4. **Navigate to Project**
   ```bash
  cd LMSMobile
   ```

5. **Install Dependencies**
   ```bash
   npm install @react-navigation/native @react-navigation/stack
   npm install react-native-video axios @reduxjs/toolkit react-redux
   ```

6. **Run on Android Emulator**
   ```bash
   # Start Metro bundler
   npm start
   
   # In new terminal
   npm run android
   ```

7. **Run on iOS Simulator** (Mac only)
   ```bash
  cd ios
   pod install
  cd ..
   npm run ios
   ```

### Configure API Connection

```typescript
// src/utils/constants.ts
export const API_URL = 'http://YOUR_IP_ADDRESS:5000';
// Replace YOUR_IP_ADDRESS with your computer's local IP
// Example: 192.168.1.100
```

### Build APK for Testing

```bash
cd android
./gradlew assembleDebug
# APK location: android/app/build/outputs/apk/debug/app-debug.apk
```

---

## Testing Checklist

### Video Hosting
- [ ] Upload video successfully
- [ ] Play video in browser
- [ ] Track video progress
- [ ] Download video (if enabled)
- [ ] Switch quality settings
- [ ] Fullscreen works
- [ ] Playback speed works

### Payments
- [ ] Stripe payment succeeds
- [ ] Razorpay payment succeeds
- [ ] PayPal payment succeeds
- [ ] Enrollment happens after payment
- [ ] Receipt/invoice generated
- [ ] Refund process works

### Certificates
- [ ] Certificate generates on 100% completion
- [ ] PDF downloads correctly
- [ ] QR code scans to verification page
- [ ] Certificate number is unique
- [ ] All student info displays correctly

### Progress Tracking
- [ ] Progress updates after each lesson
- [ ] Streak counter increments daily
- [ ] Time tracking accurate
- [ ] Quiz scores recorded
- [ ] Certificate becomes available at 100%

### Live Classes
- [ ] Meeting creates successfully
- [ ] Join link works
- [ ] Students can join
- [ ] Recording saves properly
- [ ] Attendance tracked

### Forum
- [ ] Can create new post
- [ ] Can reply to posts
- [ ] Upvotes work
- [ ] Real-time updates appear
- [ ] Typing indicators show
- [ ] Images upload successfully

### Mobile App
- [ ] Login works
- [ ] Courses load
- [ ] Video plays
- [ ] Progress syncs
- [ ] Downloads work offline
- [ ] Push notifications received

---

## Troubleshooting Common Issues

### Video Not Playing
```
Issue: Video shows black screen
Solution: Check CORS settings, ensure video URL is accessible
```

### Payment Failing
```
Issue: Payment declines every time
Solution: Verify API keys are correct, check test mode status
```

### Certificate Not Generating
```
Issue: Error when generating certificate
Solution: Ensure PDF template exists, check file permissions
```

### Progress Not Saving
```
Issue: Progress resets on refresh
Solution: Verify database connection, check JWT authentication
```

### Socket.IO Not Connecting
```
Issue: Real-time features not working
Solution: Check server is running with Socket.IO, verify CORS
```

---

## Performance Optimization Tips

### Video Delivery
- Use CDN for global audience
- Implement adaptive bitrate streaming
- Enable browser caching
- Compress videos before upload
- Use multiple quality options

### Database Queries
- Add indexes on frequently queried fields
- Use pagination for large lists
- Implement caching (Redis)
- Optimize Mongoose queries
- Use projection to limit fields

### API Response Time
- Enable gzip compression
- Use HTTP/2
- Implement rate limiting
- Cache static resources
- Use background jobs for heavy tasks

---

## Security Best Practices

### Production Checklist
- ✅ Change all default secrets
- ✅ Enable HTTPS everywhere
- ✅ Set up firewall rules
- ✅ Regular security audits
- ✅ Monitor for suspicious activity
- ✅ Backup database daily
- ✅ Use environment variables
- ✅ Never commit.env files
- ✅ Implement input sanitization
- ✅ Add CSRF protection

---

**You now have everything needed to build a world-class LMS platform!** 🚀

For detailed implementation code, refer to:
- [ADVANCED_FEATURES_IMPLEMENTATION.md](ADVANCED_FEATURES_IMPLEMENTATION.md)
- [MOBILE_APP_SETUP.md](MOBILE_APP_SETUP.md)
- [FINAL_SUMMARY.md](FINAL_SUMMARY.md)
