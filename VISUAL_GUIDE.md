# 🎨 Visual Guide - LMS Platform Architecture & Flow

## 📊 Complete System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER (Browser)                       │
│                                                                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐           │
│  │ Homepage │  │  Login  │  │Dashboard │  │   Admin  │           │
│  │          │  │   Page   │  │          │  │ Dashboard│           │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘           │
│                                                                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                         │
│  │  Course  │  │  Python  │  │    ML    │                         │
│  │ Player 1 │  │ Course 2 │  │ Course3 │                         │
│  └──────────┘  └──────────┘  └──────────┘                         │
│                                                                     │
│              HTML5 + CSS3 + JavaScript (ES6+)                      │
└─────────────────────────────┬───────────────────────────────────────┘
                              │ HTTP/HTTPS Requests
                              │ (Fetch API)
┌─────────────────────────────▼───────────────────────────────────────┐
│                     APPLICATION LAYER (Express.js)                  │
│                          Port: 5000                                 │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │                    Security Middleware                        │  │
│  │  • Helmet (Security Headers)                                  │  │
│  │  • CORS (Cross-Origin Support)                                │  │
│  │  • Rate Limiting (DDoS Protection)                            │  │
│  │  • Body Parser (JSON/URL-encoded)                             │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │                   Authentication Layer                       │  │
│  │  • JWT Token Verification                                     │  │
│  │  • Role-Based Authorization                                   │  │
│  │  • Password Hashing (bcrypt)                                  │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐      │
│  │Auth Routes │ │CourseRoutes│ │PaymentRtes │ │Certificate │      │
│  │            │ │            │ │            │ │  Routes   │      │
│  │• /register │ │• GET /     │ │• /create-  │ │            │      │
│  │• /login   │ │• GET /:id  │ │  intent   │ │• /generate │      │
│  │• /me      │ │• POST /    │ │• /confirm  │ │• /my-      │      │
│  │            │ │• PUT /:id  │ │• /my-orders│ │  certs    │      │
│  │            │ │• /enroll   │ │            │ │            │      │
│  │            │ │• /review   │ │            │ │            │      │
│  └────────────┘ └────────────┘ └────────────┘ └────────────┘      │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │                      Admin Routes                            │  │
│  │  • GET /admin/stats   - Platform Statistics                │  │
│  │  • GET /admin/users   - User Management                    │  │
│  │  • PUT /admin/users/:id - Update User                       │  │
│  │  • DELETE /admin/users/:id - Delete User                     │  │
│  │  • GET /admin/courses - Course Management                  │  │
│  │  • PUT /admin/courses/:id - Update Course                    │  │
│  │  • DELETE /admin/courses/:id - Delete Course                  │  │
│  │  • GET /admin/orders  - Order Tracking                      │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │                   Business Logic Layer                       │  │
│  │  • User Management                                           │  │
│  │  • Course Operations                                          │  │
│  │  • Enrollment Processing                                      │  │
│  │  • Payment Verification                                       │  │
│  │  • Certificate Generation (PDFKit)                            │  │
│  │  • Quiz Validation                                            │  │
│  │  • Progress Tracking                                          │  │
│  └──────────────────────────────────────────────────────────────┘  │
└─────────────────────────────┬───────────────────────────────────────┘
                              │ Mongoose ODM
                              │ (Schema Validation, Indexes)
┌─────────────────────────────▼───────────────────────────────────────┐
│                      DATA LAYER (MongoDB)                           │
│                         Database: lms-platform                     │
│                                                                     │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐  │
│  │  Users Collection│  │ Courses Collection│  │ Orders Collection│  │
│  │                  │  │                  │  │                  │  │
│  │ • _id           │  │ • _id           │  │ • _id           │  │
│  │ • name          │  │ • title          │  │ • user (ref)     │  │
│  │ • email          │  │ • description    │  │ • course (ref)   │  │
│  │ • password       │  │ • instructor(ref)│  │ • amount        │  │
│  │ • role           │  │ • price          │  │ • status         │  │
│  │ • enrolledCourses│  │ • lessons[]      │  │ • paymentMethod  │  │
│  │ • createdCourses │  │ • totalEnrollments│ │ • stripeIntentId │  │
│  │ • achievements  │  │ • reviews[]      │  │ • paidAt         │  │
│  │ • isActive       │  │ • averageRating  │  │ • createdAt      │  │
│  │ • lastLogin     │  │ • isPublished    │  │                  │  │
│  │ • createdAt      │  │ • tags[]         │  │                  │  │
│  │ • updatedAt      │  │ • createdAt      │  │                  │  │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘

External Services Integration:
┌─────────────────┐
│    Stripe API   │ ← Payment Processing
│                 │   - Create Payment Intent
│  - Test Mode    │   - Verify Payment
│  - Production   │   - Handle Declines
└─────────────────┘

┌─────────────────┐
│   YouTube API   │ ← Video Hosting
│                 │   - Embed Videos
│  - Free Hosting │   - Track Views
│  - HD Quality   │
└─────────────────┘
```

---

## 🔄 User Journey Flow Diagrams

### 1. Student Registration & Learning Path

```
┌─────────┐
│ Visitor │
└────┬────┘
     │ Browse Courses
     ▼
┌─────────────┐
│ View Course │
│   Details   │
└─────┬───────┘
      │ Want to Enroll
      ▼
┌─────────────┐
│ Click Login │
└─────┬───────┘
      │
      ├──────────────┐
      │              │
      ▼              ▼
┌──────────┐   ┌──────────┐
│  Login  │   │ Register │
│  Form   │   │  Form   │
└────┬─────┘   └────┬─────┘
     │              │
     └──────┬───────┘
            │
            ▼
     ┌──────────────┐
     │  Validate   │
     │  Credentials │
     └──────┬───────┘
            │
            ▼
     ┌──────────────┐
     │ Check DB for │
     │ Email Match  │
     └──────┬───────┘
            │
            ▼
     ┌──────────────┐
     │ Verify Pass  │
     │ (bcrypt)     │
     └──────┬───────┘
            │
            ▼
     ┌──────────────┐
     │ Generate JWT │
     │   Token      │
     └──────┬───────┘
            │
            ▼
     ┌──────────────┐
     │ Return Token │
     │ to Frontend  │
     └──────┬───────┘
            │
            ▼
     ┌──────────────┐
     │ Store in    │
     │ LocalStorage │
     └──────┬───────┘
            │
            ▼
     ┌──────────────┐
     │ Redirect to  │
     │  Dashboard   │
     └──────┬───────┘
            │
            ▼
     ┌──────────────┐
     │ Browse &     │
     │ Enroll       │
     └──────┬───────┘
            │
      ┌─────┴─────┐
      │           │
      ▼           ▼
┌──────────┐  ┌──────────┐
│Free Course│  │Paid Course│
└────┬─────┘  └────┬─────┘
     │             │
     │             ▼
     │      ┌──────────────┐
     │      │ Stripe Pay   │
     │      │  Process    │
     │      └──────┬───────┘
     │             │
     │             ▼
     │      ┌──────────────┐
     │      │ Payment OK?  │
     │      └──────┬───────┘
     │             │ Yes
     ▼             ▼
┌──────────────────────────┐
│   Add to Enrolled        │
│  Courses Array          │
│   Update Progress = 0    │
└────────┬─────────────────┘
         │
         ▼
┌─────────────────┐
│ Access Course   │
│ Content        │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Watch Videos    │
│ Download Res.   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Take Quizzes   │
│ Get Score       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Mark Lessons    │
│ Complete       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Update Progress │
│ % = (done/total)│
└────────┬────────┘
         │
         ▼
   Progress = 100%?
         │
    ┌────┴────┐
    │         │
   No        Yes
    │         │
    │         ▼
    │  ┌──────────────┐
    │  │ Generate PDF │
    │  │ Certificate  │
    │  └──────┬───────┘
    │         │
    │         ▼
    │  ┌──────────────┐
    │  │ Add to       │
    │  │ Achievements │
    │  └──────────────┘
    │
    ▼
Continue Learning
```

### 2. Payment Processing Flow

```
┌──────────────┐
│ Student     │
│ Clicks Buy   │
└──────┬───────┘
       │
       ▼
┌──────────────────────┐
│ Frontend Sends       │
│ POST /api/payments/  │
│ create-intent       │
│ { courseId }         │
└──────┬───────────────┘
       │ Bearer Token
       ▼
┌──────────────────────┐
│ Backend Verifies JWT │
│ Extracts userId      │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Find Course by ID    │
│ Check Price          │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Check if Already     │
│ Enrolled             │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Create Stripe        │
│ PaymentIntent       │
│ amount = price * 100 │
│ currency = "usd"     │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Stripe Returns       │
│ clientSecret         │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Send to Frontend:    │
│ { clientSecret,      │
│   amount, courseId } │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Frontend Shows       │
│ Stripe Elements     │
│ (Card Input Form)    │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Student Enters      │
│ Card Details         │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Stripe Processes    │
│ Payment             │
└──────┬───────────────┘
       │
       ▼
    Success?
       │
   ┌───┴───┐
   │       │
  No      Yes
   │       │
   │       ▼
   │  ┌────────────────────┐
   │  │ Frontend Calls     │
   │  │ POST /confirm     │
   │  │ {paymentIntentId}  │
   │  └──────┬─────────────┘
   │         │
   │         ▼
   │  ┌────────────────────┐
   │  │ Backend Verifies  │
   │  │ with Stripe API    │
   │  └──────┬─────────────┘
   │         │
   │         ▼
   │  ┌────────────────────┐
   │  │ Create Order      │
   │  │ Document in DB     │
   │  └──────┬─────────────┘
   │         │
   │         ▼
   │  ┌────────────────────┐
   │  │ Enroll Student    │
   │  │ Update User.enrolled│
   │  │ Update Course.students│
   │  └──────┬─────────────┘
   │         │
   │         ▼
   │  ┌────────────────────┐
   │  │ Return Success    │
   │  │ Response           │
   │  └────────────────────┘
   │
   ▼
Show Error Message
```

### 3. Certificate Generation Flow

```
┌──────────────┐
│ Student     │
│ Completes   │
│ All Lessons  │
└──────┬───────┘
       │
       ▼
┌──────────────────────┐
│ Progress = 100%      │
│ Button Appears:      │
│ "Get Certificate"    │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Click Generate      │
│ Button               │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ POST /api/           │
│ certificates/generate│
│ { courseId }         │
└──────┬───────────────┘
       │ Bearer Token
       ▼
┌──────────────────────┐
│ Verify JWT Token     │
│ Get userId           │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Find User in DB      │
│ Find Course in DB    │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Find Enrollment in  │
│ user.enrolledCourses │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Check Progress >= 100│
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Initialize PDFKit    │
│ A4 Landscape         │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Draw Border         │
│ (Green Rectangle)    │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Add Title Text:      │
│ "Certificate of      │
│ Completion"          │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Add Student Name    │
│ (Large, Bold)        │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Add Course Title     │
│ (Colored, Bold)      │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Add Completion Date  │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Draw Signature Line  │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Add Trophy Icon 🏆   │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Set Response Headers:│
│ Content-Type: app/pdf│
│ Content-Disposition  │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Pipe PDF to Response │
│ Stream               │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Browser Downloads    │
│ certificate-Name.pdf │
└──────────────────────┘
```

### 4. Admin Dashboard Data Flow

```
┌──────────────┐
│ Admin Logs   │
│ In           │
└──────┬───────┘
       │
       ▼
┌──────────────────────┐
│ Navigate to          │
│ /admin.html          │
└──────┬───────────────┘
       │ Check Auth Token
       ▼
┌──────────────────────┐
│ Fetch Stats:         │
│ GET /api/admin/stats │
└──────┬───────────────┘
       │ Bearer Token
       ▼
┌──────────────────────┐
│ Verify Admin Role    │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Aggregate Data:      │
│ - Count Users       │
│ - Count Courses     │
│ - Sum Enrollments   │
│ - Sum Revenue        │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Return Stats Object  │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Update Dashboard UI  │
│ (Animated Numbers)   │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Fetch Orders:        │
│ GET /api/admin/orders│
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Populate Orders Table│
│ (Recent First)       │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Fetch Users:         │
│ GET /api/admin/users │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Populate Users Table │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Fetch Courses:       │
│ GET /api/admin/      │
│ courses             │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Populate Courses    │
│ Table                │
└──────────────────────┘
```

---

## 📦 Database Relationship Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                         USERS                               │
│                                                             │
│  _id: ObjectId                                              │
│  name: String                                               │
│  email: String                                              │
│  password: String (hashed)                                  │
│  role: Enum [student, instructor, admin]                    │
│  enrolledCourses: [{courseId, progress, completedLessons}]  │
│  createdCourses: [ObjectId]                                 │
│  achievements: [{title, description, icon, earnedAt}]       │
└─────────────────────────────────────────────────────────────┘
           │                                    │
           │ enrolledCourses[].course           │ createdCourses[]
           │ (Reference)                        │ (Reference)
           ▼                                    ▼
┌──────────────────────────────────────────────────────────────┐
│                        COURSES                                │
│                                                               │
│  _id: ObjectId                                                │
│  title: String                                                │
│  description: String                                          │
│  instructor: ObjectId → USERS._id                            │
│  price: Number                                               │
│  lessons: [{title, videoUrl, duration, quiz, resources}]      │
│  enrolledStudents: [ObjectId] → USERS._id                    │
│  totalEnrollments: Number                                    │
│  averageRating: Number                                       │
│  reviews: [{userId, rating, comment}]                         │
└──────────────────────────────────────────────────────────────┘
           │
           │ (Purchased By)
           ▼
┌──────────────────────────────────────────────────────────────┐
│                        ORDERS                                 │
│                                                               │
│  _id: ObjectId                                                │
│  user: ObjectId → USERS._id                                  │
│  course: ObjectId → COURSES._id                              │
│  amount: Number                                              │
│  status: Enum [pending, completed, failed, refunded]          │
│  stripePaymentIntentId: String                                │
│  paidAt: Date                                                │
└──────────────────────────────────────────────────────────────┘
```

---

## 🎯 Component Interaction Map

```
Frontend Components:
═══════════════════════════════════════════════════════════════

┌─────────────────┐         ┌─────────────────┐
│   index.html    │────────▶│  login.html     │
│   (Homepage)    │         │  (Auth Page)    │
└────────┬────────┘         └────────┬────────┘
         │                           │
         │                           │
         ▼                           ▼
┌─────────────────┐         ┌─────────────────┐
│ dashboard.html  │◀────────│  API Calls      │
│ (Student Panel) │         │  (script.js)    │
└────────┬────────┘         └─────────────────┘
         │                           │
         │                           │
         ▼                           ▼
┌─────────────────┐         ┌─────────────────┐
│ course1/2/3.html│         │  style.css     │
│ (Course Player) │         │  (Styling)      │
└────────┬────────┘         └─────────────────┘
         │
         │
         ▼
┌─────────────────┐
│  admin.html     │
│  (Admin Panel)  │
└─────────────────┘

Backend Routes:
═══════════════════════════════════════════════════════════════

                    server.js
                       │
         ┌─────────────┼─────────────┐
         │             │             │
    auth.routes   course.routes payment.routes
         │             │             │
         │             │             │
    /auth/*       /courses/*    /payments/*
    - register   - GET all     - create-intent
    - login      - GET one     - confirm
    - /me        - POST       - my-orders
                  - PUT
                  - enroll
                  - review

Middleware Stack:
═══════════════════════════════════════════════════════════════

Request → Helmet → CORS → RateLimit → BodyParser → Route Handler
                                              │
                                              ▼
                                         auth.protect
                                              │
                                              ▼
                                         authorize('role')
                                              │
                                              ▼
                                        Controller Logic
                                              │
                                              ▼
                                         Database Query
                                              │
                                              ▼
                                         JSON Response
```

---

## 🚀 Deployment Pipeline

```
Development Environment
═══════════════════════════════════════════════════════════════

Local Machine (Windows)
│
├─ Frontend Server (Port 8000)
│  └─ http-server
│
├─ Backend Server (Port 5000)
│  └─ Node.js + Express
│
└─ MongoDB (Local or Atlas)
   └─ mongodb://localhost:27017/lms-platform


Production Deployment Options
═══════════════════════════════════════════════════════════════

Option 1: Heroku + MongoDB Atlas + Netlify
────────────────────────────────────────────
Frontend → Netlify (Static Hosting)
              │
              │ HTTPS
              ▼
Backend  → Heroku (Node.js App)
              │
              │ Mongoose Connection
              ▼
Database → MongoDB Atlas (Cloud DB)
              │
              │ Stripe Webhooks
              ▼
Services → Stripe (Payments)


Option 2: AWS Full Stack
────────────────────────────────────────────
Frontend → S3 + CloudFront (CDN)
              │
              │ API Gateway
              ▼
Backend  → EC2 or Lambda + API Gateway
              │
              │
              ▼
Database → DocumentDB or MongoDB Atlas
              │
              │
              ▼
Services → Stripe + SES (Email) + S3 (Videos)


Option 3: Docker Containerization
────────────────────────────────────────────
docker-compose.yml
│
├─ frontend-service (Nginx)
│
├─ backend-service (Node.js)
│
├─ mongodb-service (MongoDB)
│
└─ redis-service (Caching - Optional)
```

---

## 📊 Performance Optimization Strategy

```
Caching Layers:
═══════════════════════════════════════════════════════════════

┌─────────────────────────────────────────┐
│     CDN Cache (CloudFront/Cloudflare)   │
│     - Static Assets (CSS, JS, Images)   │
│     TTL: 1 week                         │
└─────────────────┬───────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│     Application Cache (Redis)           │
│     - Session Data                      │
│     - Frequently Accessed Courses      │
│     TTL: 1 hour                         │
└─────────────────┬───────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│     Database Queries (MongoDB)          │
│     - Indexed Fields (_id, email)       │
│     - Aggregation Pipeline              │
│     TTL: As configured                  │
└─────────────────────────────────────────┘


Database Indexing Strategy:
═══════════════════════════════════════════════════════════════

Users Collection:
- email: 1 (unique)
- role: 1
- enrolledCourses.course: 1

Courses Collection:
- category: 1
- level: 1
- isPublished: 1
- instructor: 1
- tags: 1

Orders Collection:
- user: 1
- course: 1
- status: 1
- createdAt: -1
```

---

**This visual guide provides a complete understanding of how all components work together!** 🎨
