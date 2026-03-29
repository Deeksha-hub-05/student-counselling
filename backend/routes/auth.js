// Frontend JavaScript for Student Counseling App

// Utility functions
const utils = {
    // Check if user is logged in
    checkAuth: () => {
        const user = localStorage.getItem('currentUser');
        const admin = localStorage.getItem('currentAdmin');
        
        // If on dashboard pages without authentication, redirect to appropriate login
        if (window.location.href.includes('dashboard.html')) {
            if (window.location.href.includes('admin-dashboard.html') && !admin) {
                window.location.href = 'admin-login.html';
                return { user: null, admin: null };
            }
            if (window.location.href.includes('student-dashboard.html') && !user) {
                window.location.href = 'student-login.html';
                return { user: null, admin: null };
            }
        }
        
        return { 
            user: user ? JSON.parse(user) : null, 
            admin: admin ? JSON.parse(admin) : null 
        };
    },
    
    // Show notification
    showNotification: (message, type = 'success') => {
        // Remove any existing notifications first
        const existingNotifications = document.querySelectorAll('.alert');
        existingNotifications.forEach(notification => notification.remove());
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `alert alert-${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 1000;
            max-width: 300px;
        `;
        
        // Add to page
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 3000);
    },
    
    // Format date
    formatDate: (dateString) => {
        if (!dateString) return 'Not set';
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    }
};

// Initialize sample data if not exists
const initializeSampleData = () => {
    if (!localStorage.getItem('sampleDataInitialized')) {
        // Sample admin account
        const admins = [{
            id: 1,
            name: 'Admin User',
            email: 'admin@counseling.edu',
            password: 'admin123',
            createdAt: new Date().toISOString()
        }];
        localStorage.setItem('admins', JSON.stringify(admins));
        
        // Sample students
        const students = [{
            id: 1,
            name: 'John Doe',
            email: 'john@example.com',
            phone: '1234567890',
            password: 'password123',
            createdAt: new Date().toISOString()
        }, {
            id: 2,
            name: 'Jane Smith',
            email: 'jane@example.com',
            phone: '0987654321',
            password: 'password123',
            createdAt: new Date().toISOString()
        }];
        localStorage.setItem('students', JSON.stringify(students));
        
        // Sample academic data
        const academicData = [{
            studentId: 1,
            fullName: 'John Doe',
            dob: '2000-01-15',
            address: '123 Main St, City, State',
            parentName: 'Robert Doe',
            hsMath: 85,
            hsScience: 88,
            hsEnglish: 92,
            hsHindi: 78,
            twelvePhysics: 90,
            twelveChemistry: 85,
            twelveMath: 95,
            twelveTotal: 270,
            branchChoice1: 'Computer Science',
            branchChoice2: 'Electronics Engineering',
            allocatedBranch: 'Computer Science',
            branchAccepted: true,
            paymentStatus: 'verified',
            paymentReceipt: 'receipt_001.jpg',
            offerLetterGenerated: true
        }, {
            studentId: 2,
            fullName: 'Jane Smith',
            dob: '2001-03-20',
            address: '456 Oak Ave, City, State',
            parentName: 'Mary Smith',
            hsMath: 92,
            hsScience: 94,
            hsEnglish: 88,
            hsHindi: 85,
            twelvePhysics: 88,
            twelveChemistry: 92,
            twelveMath: 90,
            twelveTotal: 270,
            branchChoice1: 'Electrical Engineering',
            branchChoice2: 'Mechanical Engineering',
            allocatedBranch: 'Electrical Engineering',
            branchAccepted: false,
            paymentStatus: 'pending',
            paymentReceipt: null,
            offerLetterGenerated: false
        }];
        localStorage.setItem('academicData', JSON.stringify(academicData));
        
        localStorage.setItem('sampleDataInitialized', 'true');
    }
};

// Student authentication functions
const studentAuth = {
    // Student signup
    signup: (name, email, phone, password) => {
        // Check if student already exists
        const students = JSON.parse(localStorage.getItem('students')) || [];
        const existingStudent = students.find(s => s.email === email);
        
        if (existingStudent) {
            utils.showNotification('Student with this email already exists', 'danger');
            return false;
        }
        
        // Create new student
        const newStudent = {
            id: students.length > 0 ? Math.max(...students.map(s => s.id)) + 1 : 1,
            name,
            email,
            phone,
            password,
            createdAt: new Date().toISOString()
        };
        
        students.push(newStudent);
        localStorage.setItem('students', JSON.stringify(students));
        
        utils.showNotification('Account created successfully! Please login.');
        return true;
    },
    
    // Student login
    login: (email, password) => {
        const students = JSON.parse(localStorage.getItem('students')) || [];
        const student = students.find(s => s.email === email && s.password === password);
        
        if (student) {
            // Remove password before storing
            const { password, ...studentWithoutPassword } = student;
            localStorage.setItem('currentUser', JSON.stringify(studentWithoutPassword));
            utils.showNotification('Login successful!');
            return true;
        } else {
            utils.showNotification('Invalid email or password', 'danger');
            return false;
        }
    },
    
    // Student logout
    logout: () => {
        localStorage.removeItem('currentUser');
        window.location.href = 'student-index.html';
    }
};

// Admin authentication functions
const adminAuth = {
    // Admin signup
    signup: (name, email, password) => {
        // Check if admin already exists
        const admins = JSON.parse(localStorage.getItem('admins')) || [];
        const existingAdmin = admins.find(a => a.email === email);
        
        if (existingAdmin) {
            utils.showNotification('Admin with this email already exists', 'danger');
            return false;
        }
        
        // Create new admin
        const newAdmin = {
            id: admins.length > 0 ? Math.max(...admins.map(a => a.id)) + 1 : 1,
            name,
            email,
            password,
            createdAt: new Date().toISOString()
        };
        
        admins.push(newAdmin);
        localStorage.setItem('admins', JSON.stringify(admins));
        
        utils.showNotification('Admin account created successfully! Please login.');
        return true;
    },
    
    // Admin login
    login: (email, password) => {
        console.log('Attempting admin login with:', email, password);
        
        const admins = JSON.parse(localStorage.getItem('admins')) || [];
        console.log('Available admins:', admins);
        
        const admin = admins.find(a => a.email === email && a.password === password);
        
        if (admin) {
            console.log('Admin found:', admin);
            // Remove password before storing
            const { password, ...adminWithoutPassword } = admin;
            localStorage.setItem('currentAdmin', JSON.stringify(adminWithoutPassword));
            utils.showNotification('Admin login successful!');
            return true;
        } else {
            console.log('Admin not found or password incorrect');
            utils.showNotification('Invalid email or password', 'danger');
            return false;
        }
    },
    
    // Admin logout
    logout: () => {
        localStorage.removeItem('currentAdmin');
        window.location.href = 'admin-login.html';
    }
};

// Student dashboard functions
const studentDashboard = {
    // Initialize student dashboard
    init: () => {
        const { user } = utils.checkAuth();
        if (!user) {
            window.location.href = 'student-login.html';
            return;
        }
        
        console.log('Initializing student dashboard for:', user);
        
        // Set student name in header
        const studentNameElement = document.getElementById('studentName');
        if (studentNameElement) {
            studentNameElement.textContent = user.name;
        }
        
        // Set up tab navigation
        const tabLinks = document.querySelectorAll('.sidebar a');
        tabLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                
                // Remove active class from all links and tabs
                tabLinks.forEach(l => l.classList.remove('active'));
                document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
                
                // Add active class to clicked link
                link.classList.add('active');
                
                // Show corresponding tab
                const tabId = link.getAttribute('data-tab') + '-tab';
                const tabElement = document.getElementById(tabId);
                if (tabElement) {
                    tabElement.classList.add('active');
                }
            });
        });
        
        // Set up logout button
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                studentAuth.logout();
            });
        }
        
        // Load student data
        studentDashboard.loadStudentData(user.id);
    },
    
    // Load student data
    loadStudentData: (studentId) => {
        const academicData = JSON.parse(localStorage.getItem('academicData')) || [];
        const studentData = academicData.find(d => d.studentId === studentId);
        
        console.log('Loading student data for ID:', studentId, 'Found:', studentData);
        
        if (studentData) {
            // Populate personal information form
            if (document.getElementById('personalForm')) {
                document.getElementById('fullName').value = studentData.fullName || '';
                document.getElementById('dob').value = studentData.dob || '';
                document.getElementById('address').value = studentData.address || '';
                document.getElementById('parentName').value = studentData.parentName || '';
            }
            
            // Populate academic details form
            if (document.getElementById('academicForm')) {
                document.getElementById('hsMath').value = studentData.hsMath || '';
                document.getElementById('hsScience').value = studentData.hsScience || '';
                document.getElementById('hsEnglish').value = studentData.hsEnglish || '';
                document.getElementById('hsHindi').value = studentData.hsHindi || '';
                document.getElementById('twelvePhysics').value = studentData.twelvePhysics || '';
                document.getElementById('twelveChemistry').value = studentData.twelveChemistry || '';
                document.getElementById('twelveMath').value = studentData.twelveMath || '';
                document.getElementById('branchChoice1').value = studentData.branchChoice1 || '';
                document.getElementById('branchChoice2').value = studentData.branchChoice2 || '';
            }
            
            // Update branch allocation tab
            studentDashboard.updateBranchTab(studentData);
            
            // Update payment tab
            studentDashboard.updatePaymentTab(studentData);
            
            // Update offer letter tab
            studentDashboard.updateOfferTab(studentData);
        }
        
        // Set up form submissions
        studentDashboard.setupFormHandlers(studentId);
    },
    
    // Update branch allocation tab
    updateBranchTab: (studentData) => {
        const branchInfo = document.getElementById('branchInfo');
        if (!branchInfo) return;
        
        if (studentData.allocatedBranch) {
            branchInfo.innerHTML = `
                <div class="card">
                    <h3>Branch Allocation Status</h3>
                    <p><strong>Allocated Branch:</strong> ${studentData.allocatedBranch}</p>
                    <p><strong>Status:</strong> ${studentData.branchAccepted ? 'Accepted' : 'Pending Acceptance'}</p>
                    ${!studentData.branchAccepted ? 
                        `<button id="acceptBranchBtn" class="btn btn-success">Accept Branch</button>
                         <button id="rejectBranchBtn" class="btn btn-danger" style="margin-left: 10px;">Reject Branch</button>` : 
                        ''}
                </div>`;
            
            // Add event listeners for branch acceptance
            if (!studentData.branchAccepted) {
                setTimeout(() => {
                    const acceptBtn = document.getElementById('acceptBranchBtn');
                    const rejectBtn = document.getElementById('rejectBranchBtn');
                    
                    if (acceptBtn) {
                        acceptBtn.addEventListener('click', () => {
                            studentDashboard.acceptBranch(studentData.studentId);
                        });
                    }
                    
                    if (rejectBtn) {
                        rejectBtn.addEventListener('click', () => {
                            studentDashboard.rejectBranch(studentData.studentId);
                        });
                    }
                }, 100);
            }
        } else {
            branchInfo.innerHTML = 
                '<p>Your academic details are being processed. Branch allocation will be displayed here once completed.</p>';
        }
    },
    
    // Update payment tab
    updatePaymentTab: (studentData) => {
        const paymentInfo = document.getElementById('paymentInfo');
        if (!paymentInfo) return;
        
        if (studentData.branchAccepted) {
            let paymentHTML = `<div class="card">
                <h3>Payment Information</h3>
                <p><strong>Status:</strong> ${studentData.paymentStatus}</p>`;
            
            if (studentData.paymentStatus === 'pending') {
                paymentHTML += `
                    <div class="form-group">
                        <label for="paymentReceipt">Upload Payment Receipt</label>
                        <input type="file" id="paymentReceipt" class="form-control" accept=".jpg,.jpeg,.png,.pdf">
                    </div>
                    <button id="submitPaymentBtn" class="btn">Submit Payment Proof</button>
                `;
            } else if (studentData.paymentStatus === 'submitted') {
                paymentHTML += `<p>Your payment receipt has been submitted and is awaiting verification.</p>`;
            } else if (studentData.paymentStatus === 'verified') {
                paymentHTML += `<p>Your payment has been verified. You can now generate your offer letter.</p>`;
            }
            
            paymentHTML += `</div>`;
            paymentInfo.innerHTML = paymentHTML;
            
            // Add event listener for payment submission
            if (studentData.paymentStatus === 'pending') {
                setTimeout(() => {
                    const submitBtn = document.getElementById('submitPaymentBtn');
                    if (submitBtn) {
                        submitBtn.addEventListener('click', () => {
                            studentDashboard.submitPayment(studentData.studentId);
                        });
                    }
                }, 100);
            }
        } else {
            paymentInfo.innerHTML = 
                '<p>Payment details will be available after branch allocation and acceptance.</p>';
        }
    },
    
    // Update offer letter tab
    updateOfferTab: (studentData) => {
        const offerInfo = document.getElementById('offerInfo');
        if (!offerInfo) return;
        
        if (studentData.paymentStatus === 'verified') {
            offerInfo.innerHTML = `
                <div class="card">
                    <h3>Offer Letter</h3>
                    <p>Your payment has been verified. You can now download your offer letter.</p>
                    <button id="generateOfferBtn" class="btn btn-success">Generate Offer Letter</button>
                </div>
            `;
            
            setTimeout(() => {
                const generateBtn = document.getElementById('generateOfferBtn');
                if (generateBtn) {
                    generateBtn.addEventListener('click', () => {
                        studentDashboard.generateOfferLetter(studentData.studentId, studentData);
                    });
                }
            }, 100);
        } else {
            offerInfo.innerHTML = 
                '<p>Your offer letter will be generated after payment verification.</p>';
        }
    },
    
    // Setup form handlers
    setupFormHandlers: (studentId) => {
        const personalForm = document.getElementById('personalForm');
        if (personalForm) {
            personalForm.addEventListener('submit', (e) => {
                e.preventDefault();
                studentDashboard.savePersonalInfo(studentId);
            });
        }
        
        const academicForm = document.getElementById('academicForm');
        if (academicForm) {
            academicForm.addEventListener('submit', (e) => {
                e.preventDefault();
                studentDashboard.saveAcademicInfo(studentId);
            });
        }
    },
    
    // [Rest of the studentDashboard functions remain the same as previous version]
    // ... (savePersonalInfo, saveAcademicInfo, acceptBranch, rejectBranch, submitPayment, generateOfferLetter)
};

// Admin dashboard functions
const adminDashboard = {
    // Initialize admin dashboard
    init: () => {
        const { admin } = utils.checkAuth();
        if (!admin) {
            window.location.href = 'admin-login.html';
            return;
        }
        
        console.log('Initializing admin dashboard for:', admin);
        
        // Set admin name in header
        const adminNameElement = document.getElementById('adminName');
        if (adminNameElement) {
            adminNameElement.textContent = admin.name;
        }
        
        // Set up tab navigation
        const tabLinks = document.querySelectorAll('.sidebar a');
        tabLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                
                // Remove active class from all links and tabs
                tabLinks.forEach(l => l.classList.remove('active'));
                document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
                
                // Add active class to clicked link
                link.classList.add('active');
                
                // Show corresponding tab
                const tabId = link.getAttribute('data-tab') + '-tab';
                const tabElement = document.getElementById(tabId);
                if (tabElement) {
                    tabElement.classList.add('active');
                }
                
                // Load tab-specific data
                const tabName = link.getAttribute('data-tab');
                if (tabName === 'students') {
                    adminDashboard.loadStudentsList();
                } else if (tabName === 'payments') {
                    adminDashboard.loadPaymentsList();
                }
            });
        });
        
        // Set up logout button
        const logoutBtn = document.getElementById('adminLogoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                adminAuth.logout();
            });
        }
        
        // Set up branch allocation button
        const allocateBtn = document.getElementById('allocateBranchesBtn');
        if (allocateBtn) {
            allocateBtn.addEventListener('click', () => {
                adminDashboard.allocateBranches();
            });
        }
        
        // Set up offer generation button
        const generateBtn = document.getElementById('generateOffersBtn');
        if (generateBtn) {
            generateBtn.addEventListener('click', () => {
                adminDashboard.generateOfferLetters();
            });
        }
        
        // Load initial data
        adminDashboard.loadStudentsList();
    },
    
    // [Rest of the adminDashboard functions remain the same as previous version]
    // ... (loadStudentsList, loadPaymentsList, allocateBranches, etc.)
};

// Initialize the application based on current page
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing app...');
    
    // Initialize sample data
    initializeSampleData();
    
    // Initialize based on current page
    const currentPage = window.location.pathname.split('/').pop() || window.location.href;
    console.log('Current page:', currentPage);
    
    if (currentPage.includes('student-signup.html') || window.location.href.includes('student-signup.html')) {
        // Student signup page
        console.log('Initializing student signup page');
        document.getElementById('signupForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const phone = document.getElementById('phone').value;
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            
            if (password !== confirmPassword) {
                utils.showNotification('Passwords do not match', 'danger');
                return;
            }
            
            if (studentAuth.signup(name, email, phone, password)) {
                setTimeout(() => {
                    window.location.href = 'student-login.html';
                }, 1500);
            }
        });
    } 
    else if (currentPage.includes('student-login.html') || window.location.href.includes('student-login.html')) {
        // Student login page
        console.log('Initializing student login page');
        document.getElementById('loginForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            if (studentAuth.login(email, password)) {
                setTimeout(() => {
                    window.location.href = 'student-dashboard.html';
                }, 1000);
            }
        });
    }
    else if (currentPage.includes('admin-signup.html') || window.location.href.includes('admin-signup.html')) {
        // Admin signup page
        console.log('Initializing admin signup page');
        document.getElementById('adminSignupForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const name = document.getElementById('adminName').value;
            const email = document.getElementById('adminEmail').value;
            const password = document.getElementById('adminPassword').value;
            const confirmPassword = document.getElementById('adminConfirmPassword').value;
            
            if (password !== confirmPassword) {
                utils.showNotification('Passwords do not match', 'danger');
                return;
            }
            
            if (adminAuth.signup(name, email, password)) {
                setTimeout(() => {
                    window.location.href = 'admin-login.html';
                }, 1500);
            }
        });
    }
    else if (currentPage.includes('admin-login.html') || window.location.href.includes('admin-login.html')) {
        // Admin login page
        console.log('Initializing admin login page');
        
        const form = document.getElementById('adminLoginForm');
        if (form) {
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                console.log('Admin login form submitted');
                
                const email = document.getElementById('adminEmail').value;
                const password = document.getElementById('adminPassword').value;
                
                console.log('Login attempt with:', email, password);
                
                if (adminAuth.login(email, password)) {
                    console.log('Login successful, redirecting...');
                    setTimeout(() => {
                        window.location.href = 'admin-dashboard.html';
                    }, 1000);
                } else {
                    console.log('Login failed');
                }
            });
        } else {
            console.error('Admin login form not found!');
        }
    }
    else if (currentPage.includes('student-dashboard.html') || window.location.href.includes('student-dashboard.html')) {
        // Student dashboard
        console.log('Initializing student dashboard');
        studentDashboard.init();
    }
    else if (currentPage.includes('admin-dashboard.html') || window.location.href.includes('admin-dashboard.html')) {
        // Admin dashboard
        console.log('Initializing admin dashboard');
        adminDashboard.init();
    }
    else if (currentPage.includes('student-index.html') || currentPage === '' || window.location.href.includes('student-index.html')) {
        // Home page - no specific initialization needed
        console.log('Initializing home page');
    }
});