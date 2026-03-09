// LMS Platform JavaScript

// Check if user is logged in (simple demo)
let isLoggedIn = false;
let userEmail = '';

// Login Form Handler
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const remember = document.getElementById('remember').checked;
            
            // Simple validation (in real app, this would call an API)
            if (email && password) {
                // Demo: Accept any credentials or use demo credentials
                if (email === 'student@lms.com' && password === 'password123') {
                    loginUser(email);
                } else {
                    // For demo purposes, allow any login
                    console.log('Demo mode: accepting any credentials');
                    loginUser(email);
                }
            }
        });
    }
    
    // Update user email on dashboard if available
    const savedEmail = localStorage.getItem('userEmail');
    if (savedEmail && document.getElementById('userEmail')) {
        document.getElementById('userEmail').textContent = `Welcome, ${savedEmail.split('@')[0]}!`;
    }
});

// Login user function
function loginUser(email) {
    isLoggedIn = true;
    userEmail = email;
    
    // Save to localStorage for persistence
    localStorage.setItem('userEmail', email);
    localStorage.setItem('isLoggedIn', 'true');
    
   alert(`Login successful! Welcome, ${email.split('@')[0]}`);
    
    // Redirect to dashboard
    window.location.href = 'dashboard.html';
}

// Logout function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('userEmail');
        localStorage.removeItem('isLoggedIn');
        isLoggedIn = false;
        userEmail = '';
        window.location.href = 'index.html';
    }
}

// Tab functionality for course content
function showTab(tabName) {
    // Hide all tabs
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all buttons
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    const selectedTab = document.getElementById(tabName);
    if (selectedTab) {
        selectedTab.classList.add('active');
    }
    
    // Add active class to clicked button
    event.target.classList.add('active');
}

// Quiz functionality
function submitQuiz() {
    const quizForm = document.getElementById('quizForm');
    const quizResult = document.getElementById('quizResult');
    
    if (!quizForm || !quizResult) return;
    
    let score = 0;
    const totalQuestions = 3;
    
    // Get answers
    const q1 = quizForm.querySelector('input[name="q1"]:checked');
    const q2 = quizForm.querySelector('input[name="q2"]:checked');
    const q3 = quizForm.querySelector('input[name="q3"]:checked');
    
    // Check answers
    if (q1 && q1.value === 'a') score++;
    if (q2 && q2.value === 'b') score++;
    if (q3 && q3.value === 'c') score++;
    
    // Display result
    const percentage = Math.round((score / totalQuestions) * 100);
    let message = '';
    
    if (percentage === 100) {
        message = '🎉 Perfect score! Excellent work!';
    } else if (percentage >= 67) {
        message = '✅ Good job! You passed the quiz.';
    } else {
        message = '📚 Keep studying and try again!';
    }
    
    quizResult.innerHTML = `
        <div style="background: #f8f9fa; padding: 20px; border-radius: 5px; margin-top: 20px;">
            <h4>Quiz Results</h4>
            <p><strong>Score:</strong> ${score}/${totalQuestions} (${percentage}%)</p>
            <p>${message}</p>
        </div>
    `;
}

// Mark lesson as complete
function markComplete() {
    if (confirm('Mark this lesson as complete?')) {
       alert('✓ Lesson marked as complete! Great progress!');
        
        // In a real app, this would update the database
        const lessonStatus = document.querySelector('.lesson-status');
        if (lessonStatus) {
            lessonStatus.textContent = '✓';
            lessonStatus.classList.add('completed');
        }
    }
}

// Course enrollment (placeholder)
function enrollCourse(courseName) {
    if (!isLoggedIn) {
       alert('Please login to enroll in courses.');
        window.location.href = 'login.html';
    } else {
       alert(`Successfully enrolled in ${courseName}!`);
        // In a real app, this would add the course to user's dashboard
    }
}

// Progress bar animation
function animateProgressBar() {
    const progressBars = document.querySelectorAll('.progress');
    
    progressBars.forEach(bar => {
        const width = bar.style.width;
        bar.style.width = '0';
        setTimeout(() => {
            bar.style.width = width;
        }, 100);
    });
}

// Run animation when page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', animateProgressBar);
} else {
    animateProgressBar();
}

// Discussion comment functionality
function addComment() {
    const textarea = document.querySelector('textarea');
    if (textarea && textarea.value.trim()) {
       alert('Comment posted successfully!');
        textarea.value = '';
    } else {
       alert('Please enter a comment.');
    }
}

// Download resource (placeholder)
function downloadResource(resourceName) {
   alert(`${resourceName} downloaded successfully!`);
}

// Keyboard navigation for course content
document.addEventListener('keydown', function(e) {
    // Ctrl+Enter to mark lesson as complete
    if (e.ctrlKey && e.key === 'Enter') {
        const markCompleteBtn = document.querySelector('.btn-primary[onclick="markComplete()"]');
        if (markCompleteBtn) {
            markCompleteBtn.click();
        }
    }
});

// Auto-save quiz progress
function autoSaveQuiz() {
    const quizForm = document.getElementById('quizForm');
    if (quizForm) {
        const inputs = quizForm.querySelectorAll('input[type="radio"]');
        inputs.forEach(input => {
            input.addEventListener('change', function() {
                // Save selected answer to localStorage
                const questionName = this.name;
                const selectedValue = this.value;
                localStorage.setItem(`quiz_${questionName}`, selectedValue);
            });
        });
        
        // Restore saved answers
        inputs.forEach(input => {
            const savedAnswer = localStorage.getItem(`quiz_${input.name}`);
            if (savedAnswer === input.value) {
                input.checked = true;
            }
        });
    }
}

// Initialize auto-save if on quiz page
document.addEventListener('DOMContentLoaded', autoSaveQuiz);

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href= this.getAttribute('href');
        if (href !== '#' && href.length > 1) {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        }
    });
});

// Console welcome message
console.log('%c🚀 Welcome to My LMS Platform!', 'color: #3498db; font-size: 20px; font-weight: bold;');
console.log('%cHappy Learning! 📚', 'color: #27ae60; font-size: 14px;');
