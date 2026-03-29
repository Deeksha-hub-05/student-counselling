/// Utility functions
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
        const admins = JSON.parse(localStorage.getItem('admins')) || [];
        const admin = admins.find(a => a.email === email && a.password === password);
        
        if (admin) {
            // Remove password before storing
            const { password, ...adminWithoutPassword } = admin;
            localStorage.setItem('currentAdmin', JSON.stringify(adminWithoutPassword));
            utils.showNotification('Admin login successful!');
            return true;
        } else {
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
        } else {
            // Initialize empty student data
            const emptyStudentData = {
                studentId: studentId,
                fullName: '',
                dob: '',
                address: '',
                parentName: '',
                hsMath: '',
                hsScience: '',
                hsEnglish: '',
                hsHindi: '',
                twelvePhysics: '',
                twelveChemistry: '',
                twelveMath: '',
                branchChoice1: '',
                branchChoice2: '',
                allocatedBranch: null,
                branchAccepted: false,
                paymentStatus: 'pending'
            };
            
            studentDashboard.updateBranchTab(emptyStudentData);
            studentDashboard.updatePaymentTab(emptyStudentData);
            studentDashboard.updateOfferTab(emptyStudentData);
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
            const paymentStatus = studentData.paymentStatus || 'pending';
            
            let paymentHTML = `<div class="card">
                <h3>Payment Information</h3>
                <p><strong>Allocated Branch:</strong> ${studentData.allocatedBranch || 'Not allocated'}</p>
                <p><strong>Fee Amount:</strong> ₹50,000</p>
                <p><strong>Payment Status:</strong> <span class="payment-status-${paymentStatus}">${paymentStatus.toUpperCase()}</span></p>`;
            
            if (paymentStatus === 'pending') {
                paymentHTML += `
                    <div class="payment-instructions">
                        <h4>Payment Instructions:</h4>
                        <ol>
                            <li>Pay ₹50,000 to the following bank account:</li>
                            <li><strong>Bank:</strong> State Bank of India</li>
                            <li><strong>Account Name:</strong> Student Counseling App</li>
                            <li><strong>Account Number:</strong> 12345678901</li>
                            <li><strong>IFSC Code:</strong> SBIN0001234</li>
                        </ol>
                    </div>
                    <div class="form-group">
                        <label for="paymentReceipt">Upload Payment Receipt (JPG/PNG/PDF)</label>
                        <input type="file" id="paymentReceipt" class="form-control" accept=".jpg,.jpeg,.png,.pdf" required>
                    </div>
                    <div class="form-group">
                        <label for="transactionId">Transaction ID</label>
                        <input type="text" id="transactionId" class="form-control" placeholder="Enter bank transaction ID" required>
                    </div>
                    <div class="form-group">
                        <label for="paymentDate">Payment Date</label>
                        <input type="date" id="paymentDate" class="form-control" required>
                    </div>
                    <button id="submitPaymentBtn" class="btn btn-success">Submit Payment Proof</button>
                `;
            } else if (paymentStatus === 'submitted') {
                paymentHTML += `
                    <div class="alert alert-warning">
                        <p>Your payment receipt has been submitted and is awaiting verification.</p>
                        <p><strong>Submitted on:</strong> ${utils.formatDate(studentData.paymentSubmittedAt)}</p>
                        ${studentData.transactionId ? `<p><strong>Transaction ID:</strong> ${studentData.transactionId}</p>` : ''}
                    </div>
                `;
            } else if (paymentStatus === 'verified') {
                paymentHTML += `
                    <div class="alert alert-success">
                        <p>Your payment has been verified on ${utils.formatDate(studentData.paymentVerifiedAt)}.</p>
                        <p>You can now generate your offer letter.</p>
                    </div>
                `;
            } else if (paymentStatus === 'rejected') {
                paymentHTML += `
                    <div class="alert alert-danger">
                        <p>Your payment was rejected. Reason: ${studentData.paymentRejectReason || 'Not specified'}</p>
                        <p>Please submit a valid payment receipt.</p>
                    </div>
                    <div class="form-group">
                        <label for="paymentReceipt">Upload New Payment Receipt</label>
                        <input type="file" id="paymentReceipt" class="form-control" accept=".jpg,.jpeg,.png,.pdf" required>
                    </div>
                    <div class="form-group">
                        <label for="transactionId">Transaction ID</label>
                        <input type="text" id="transactionId" class="form-control" placeholder="Enter bank transaction ID" required>
                    </div>
                    <button id="submitPaymentBtn" class="btn btn-success">Resubmit Payment Proof</button>
                `;
            }
            
            paymentHTML += `</div>`;
            paymentInfo.innerHTML = paymentHTML;
            
            // Add event listener for payment submission
            if (paymentStatus === 'pending' || paymentStatus === 'rejected') {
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
            paymentInfo.innerHTML = `
                <div class="card">
                    <h3>Payment Information</h3>
                    <div class="alert alert-info">
                        <p>Payment details will be available after you accept your allocated branch.</p>
                    </div>
                </div>
            `;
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
            
            // Add real-time validation for branch preferences
            const branchChoice1 = document.getElementById('branchChoice1');
            const branchChoice2 = document.getElementById('branchChoice2');
            
            if (branchChoice1 && branchChoice2) {
                const validateBranchPreferences = () => {
                    const value1 = branchChoice1.value;
                    const value2 = branchChoice2.value;
                    
                    if (value1 && value2 && value1 === value2) {
                        branchChoice1.style.borderColor = 'var(--danger)';
                        branchChoice2.style.borderColor = 'var(--danger)';
                        
                        // Show error message
                        let errorElement = document.getElementById('branchError');
                        if (!errorElement) {
                            errorElement = document.createElement('div');
                            errorElement.id = 'branchError';
                            errorElement.className = 'error-message';
                            errorElement.style.cssText = 'color: var(--danger); font-size: 0.875rem; margin-top: 0.5rem;';
                            branchChoice2.parentNode.appendChild(errorElement);
                        }
                        errorElement.textContent = 'You cannot choose the same branch for both preferences';
                    } else {
                        branchChoice1.style.borderColor = '';
                        branchChoice2.style.borderColor = '';
                        
                        // Remove error message
                        const errorElement = document.getElementById('branchError');
                        if (errorElement) {
                            errorElement.remove();
                        }
                    }
                };
                
                branchChoice1.addEventListener('change', validateBranchPreferences);
                branchChoice2.addEventListener('change', validateBranchPreferences);
            }
        }
    },
    
    // Save personal information
    savePersonalInfo: (studentId) => {
        const personalData = {
            studentId,
            fullName: document.getElementById('fullName').value,
            dob: document.getElementById('dob').value,
            address: document.getElementById('address').value,
            parentName: document.getElementById('parentName').value,
            updatedAt: new Date().toISOString()
        };
        
        const academicData = JSON.parse(localStorage.getItem('academicData')) || [];
        const existingIndex = academicData.findIndex(d => d.studentId === studentId);
        
        if (existingIndex >= 0) {
            academicData[existingIndex] = { ...academicData[existingIndex], ...personalData };
        } else {
            academicData.push(personalData);
        }
        
        localStorage.setItem('academicData', JSON.stringify(academicData));
        utils.showNotification('Personal information saved successfully!');
    },
    
    // Save academic information
    saveAcademicInfo: (studentId) => {
        const branchChoice1 = document.getElementById('branchChoice1').value;
        const branchChoice2 = document.getElementById('branchChoice2').value;
        
        // Check if branch preferences are the same
        if (branchChoice1 && branchChoice2 && branchChoice1 === branchChoice2) {
            utils.showNotification('You cannot choose the same branch for both preferences. Please select different branches.', 'danger');
            return false;
        }
        
        const academicInfo = {
            studentId,
            hsMath: parseFloat(document.getElementById('hsMath').value),
            hsScience: parseFloat(document.getElementById('hsScience').value),
            hsEnglish: parseFloat(document.getElementById('hsEnglish').value),
            hsHindi: parseFloat(document.getElementById('hsHindi').value),
            twelvePhysics: parseFloat(document.getElementById('twelvePhysics').value),
            twelveChemistry: parseFloat(document.getElementById('twelveChemistry').value),
            twelveMath: parseFloat(document.getElementById('twelveMath').value),
            branchChoice1: branchChoice1,
            branchChoice2: branchChoice2,
            twelveTotal: parseFloat(document.getElementById('twelvePhysics').value) + 
                        parseFloat(document.getElementById('twelveChemistry').value) + 
                        parseFloat(document.getElementById('twelveMath').value),
            updatedAt: new Date().toISOString()
        };
        
        const academicData = JSON.parse(localStorage.getItem('academicData')) || [];
        const existingIndex = academicData.findIndex(d => d.studentId === studentId);
        
        let notificationMessage = 'Academic information submitted successfully!';
        
        if (existingIndex >= 0) {
            academicData[existingIndex] = { ...academicData[existingIndex], ...academicInfo };
            notificationMessage = 'Academic information updated successfully!';
        } else {
            academicData.push(academicInfo);
        }
        
        localStorage.setItem('academicData', JSON.stringify(academicData));
        utils.showNotification(notificationMessage);
        
        // Reload the page to reflect changes
        setTimeout(() => {
            window.location.reload();
        }, 1500);
        
        return true;
    },
    
    // Accept allocated branch
    acceptBranch: (studentId) => {
        const academicData = JSON.parse(localStorage.getItem('academicData')) || [];
        const studentIndex = academicData.findIndex(d => d.studentId === studentId);
        
        if (studentIndex >= 0) {
            academicData[studentIndex].branchAccepted = true;
            academicData[studentIndex].branchAcceptedAt = new Date().toISOString();
            localStorage.setItem('academicData', JSON.stringify(academicData));
            
            utils.showNotification('Branch accepted successfully!');
            setTimeout(() => {
                window.location.reload();
            }, 1000);
        }
    },
    
    // Reject allocated branch
    rejectBranch: (studentId) => {
        if (confirm('Are you sure you want to reject this branch allocation? This action cannot be undone.')) {
            const academicData = JSON.parse(localStorage.getItem('academicData')) || [];
            const studentIndex = academicData.findIndex(d => d.studentId === studentId);
            
            if (studentIndex >= 0) {
                academicData[studentIndex].allocatedBranch = null;
                academicData[studentIndex].branchAccepted = false;
                localStorage.setItem('academicData', JSON.stringify(academicData));
                
                utils.showNotification('Branch allocation rejected. Please wait for re-allocation.', 'warning');
                setTimeout(() => {
                    window.location.reload();
                }, 1000);
            }
        }
    },
    
    // Submit payment proof
    submitPayment: (studentId) => {
        const receiptFile = document.getElementById('paymentReceipt').files[0];
        const transactionId = document.getElementById('transactionId').value;
        const paymentDate = document.getElementById('paymentDate').value;
        
        if (!receiptFile) {
            utils.showNotification('Please select a payment receipt file', 'danger');
            return;
        }
        
        if (!transactionId) {
            utils.showNotification('Please enter transaction ID', 'danger');
            return;
        }
        
        if (!paymentDate) {
            utils.showNotification('Please select payment date', 'danger');
            return;
        }
        
        // Validate file type
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
        if (!validTypes.includes(receiptFile.type)) {
            utils.showNotification('Please upload JPG, PNG, or PDF files only', 'danger');
            return;
        }
        
        // Validate file size (max 5MB)
        if (receiptFile.size > 5 * 1024 * 1024) {
            utils.showNotification('File size should be less than 5MB', 'danger');
            return;
        }
        
        // Simulate file upload (in real app, this would upload to server)
        const fileName = `receipt_${studentId}_${Date.now()}_${receiptFile.name}`;
        
        const academicData = JSON.parse(localStorage.getItem('academicData')) || [];
        const studentIndex = academicData.findIndex(d => d.studentId === studentId);
        
        if (studentIndex >= 0) {
            academicData[studentIndex].paymentStatus = 'submitted';
            academicData[studentIndex].paymentReceipt = fileName;
            academicData[studentIndex].transactionId = transactionId;
            academicData[studentIndex].paymentDate = paymentDate;
            academicData[studentIndex].paymentAmount = '50000';
            academicData[studentIndex].paymentSubmittedAt = new Date().toISOString();
            academicData[studentIndex].paymentRejectReason = null;
            
            localStorage.setItem('academicData', JSON.stringify(academicData));
            
            utils.showNotification('Payment receipt submitted successfully! Awaiting verification.');
            setTimeout(() => {
                window.location.reload();
            }, 1500);
        } else {
            utils.showNotification('Student data not found', 'danger');
        }
    },
    
    // Generate offer letter
    generateOfferLetter: (studentId, studentData) => {
        // Create offer letter content
        const offerLetter = `
            STUDENT COUNSELING APP - OFFER LETTER
            
            Date: ${new Date().toLocaleDateString()}
            
            Dear ${studentData.fullName},
            
            We are pleased to inform you that you have been allocated the following branch:
            
            Branch: ${studentData.allocatedBranch}
            
            Your payment has been verified and your admission is confirmed.
            
            Please report to the administration office on or before the specified date
            with all required documents.
            
            Congratulations and welcome to our institution!
            
            Sincerely,
            The Administration
            Student Counseling App
        `;
        
        // Create download link
        const blob = new Blob([offerLetter], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `offer-letter-${studentData.fullName}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        // Update offer letter status
        const academicData = JSON.parse(localStorage.getItem('academicData')) || [];
        const studentIndex = academicData.findIndex(d => d.studentId === studentId);
        
        if (studentIndex >= 0) {
            academicData[studentIndex].offerLetterGenerated = true;
            academicData[studentIndex].offerLetterGeneratedAt = new Date().toISOString();
            localStorage.setItem('academicData', JSON.stringify(academicData));
        }
        
        utils.showNotification('Offer letter generated successfully!');
    }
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
    
    // Load students list
    loadStudentsList: () => {
        const academicData = JSON.parse(localStorage.getItem('academicData')) || [];
        const students = JSON.parse(localStorage.getItem('students')) || [];
        
        // Filter students with academic data and calculate ranks
        const studentsWithAcademicData = academicData
            .filter(d => d.twelveTotal)
            .map(d => {
                const student = students.find(s => s.id === d.studentId);
                return {
                    ...d,
                    name: student ? student.name : 'Unknown',
                    email: student ? student.email : 'Unknown'
                };
            })
            .sort((a, b) => b.twelveTotal - a.twelveTotal)
            .map((student, index) => ({
                ...student,
                rank: index + 1
            }));
        
        // Populate students table
        const tbody = document.querySelector('#studentsTable tbody');
        tbody.innerHTML = '';
        
        studentsWithAcademicData.forEach(student => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${student.rank}</td>
                <td>${student.name}</td>
                <td>${student.email}</td>
                <td>${student.twelveTotal}</td>
                <td>${student.branchChoice1 || 'Not specified'}</td>
                <td>${student.branchChoice2 || 'Not specified'}</td>
                <td>${student.allocatedBranch || 'Not allocated'}</td>
                <td>
                    ${!student.allocatedBranch ? 
                        `<button class="btn btn-sm" onclick="adminDashboard.allocateBranch(${student.studentId})">Allocate</button>` : 
                        `<span>Allocated</span>`}
                </td>
            `;
            tbody.appendChild(row);
        });
    },
    
    // Load payments list
    loadPaymentsList: () => {
        const academicData = JSON.parse(localStorage.getItem('academicData')) || [];
        const students = JSON.parse(localStorage.getItem('students')) || [];
        
        const paymentsData = academicData
            .filter(d => d.branchAccepted && (d.paymentStatus === 'submitted' || d.paymentStatus === 'verified'))
            .map(d => {
                const student = students.find(s => s.id === d.studentId);
                return {
                    ...d,
                    name: student ? student.name : 'Unknown'
                };
            });
        
        // Populate payments table
        const tbody = document.querySelector('#paymentsTable tbody');
        tbody.innerHTML = '';
        
        paymentsData.forEach(payment => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${payment.name}</td>
                <td>${payment.allocatedBranch}</td>
                <td><span class="payment-status-${payment.paymentStatus}">${payment.paymentStatus.toUpperCase()}</span></td>
                <td>${payment.transactionId || 'N/A'}</td>
                <td>₹${payment.paymentAmount || '0'}</td>
                <td>
                    ${payment.paymentStatus === 'submitted' ? 
                        `<button class="btn btn-success btn-sm" onclick="adminDashboard.verifyPayment(${payment.studentId})">Verify</button>
                         <button class="btn btn-danger btn-sm" onclick="adminDashboard.rejectPayment(${payment.studentId})">Reject</button>` : 
                        '<span class="text-success">Verified</span>'}
                </td>
            `;
            tbody.appendChild(row);
        });
    },
    
    // Allocate branches to all students
    allocateBranches: () => {
        const academicData = JSON.parse(localStorage.getItem('academicData')) || [];
        const students = JSON.parse(localStorage.getItem('students')) || [];
        
        // Get students with academic data but no allocation, sorted by rank
        const studentsToAllocate = academicData
            .filter(d => d.twelveTotal && !d.allocatedBranch)
            .map(d => {
                const student = students.find(s => s.id === d.studentId);
                return {
                    ...d,
                    name: student ? student.name : 'Unknown'
                };
            })
            .sort((a, b) => b.twelveTotal - a.twelveTotal);
        
        // Check for students with duplicate branch preferences
        const studentsWithDuplicatePreferences = studentsToAllocate.filter(
            student => student.branchChoice1 && student.branchChoice1 === student.branchChoice2
        );
        
        if (studentsWithDuplicatePreferences.length > 0) {
            let duplicateList = '<h4>Students with duplicate branch preferences:</h4><ul>';
            studentsWithDuplicatePreferences.forEach(student => {
                duplicateList += `<li>${student.name} - Both preferences: ${student.branchChoice1}</li>`;
            });
            duplicateList += '</ul><p>These students need to update their branch preferences before allocation.</p>';
            
            document.getElementById('allocationResults').innerHTML = duplicateList;
            utils.showNotification('Cannot allocate branches: Some students have duplicate preferences', 'danger');
            return;
        }
        
        // Simple allocation algorithm (based on rank and preferences)
        const branchQuotas = {
            'Computer Science': 5,
            'Mechanical Engineering': 5,
            'Electrical Engineering': 5,
            'Civil Engineering': 5,
            'Electronics Engineering': 5
        };
        
        let allocationResults = '<h3>Allocation Results</h3><ul>';
        let allocatedCount = 0;
        
        studentsToAllocate.forEach(student => {
            let allocatedBranch = null;
            
            // Try first choice
            if (branchQuotas[student.branchChoice1] > 0) {
                allocatedBranch = student.branchChoice1;
                branchQuotas[student.branchChoice1]--;
            } 
            // Try second choice
            else if (branchQuotas[student.branchChoice2] > 0) {
                allocatedBranch = student.branchChoice2;
                branchQuotas[student.branchChoice2]--;
            }
            // Allocate any available branch
            else {
                for (const branch in branchQuotas) {
                    if (branchQuotas[branch] > 0) {
                        allocatedBranch = branch;
                        branchQuotas[branch]--;
                        break;
                    }
                }
            }
            
            if (allocatedBranch) {
                // Update student allocation
                const studentIndex = academicData.findIndex(d => d.studentId === student.studentId);
                if (studentIndex >= 0) {
                    academicData[studentIndex].allocatedBranch = allocatedBranch;
                    academicData[studentIndex].allocatedAt = new Date().toISOString();
                    allocatedCount++;
                }
                
                allocationResults += `<li>${student.name}: ${allocatedBranch}</li>`;
            } else {
                allocationResults += `<li>${student.name}: No branch available</li>`;
            }
        });
        
        allocationResults += `</ul><p><strong>Total allocated: ${allocatedCount} students</strong></p>`;
        
        // Save updated data
        localStorage.setItem('academicData', JSON.stringify(academicData));
        
        // Show results
        document.getElementById('allocationResults').innerHTML = allocationResults;
        utils.showNotification(`Branches allocated to ${allocatedCount} students successfully!`);
        
        // Refresh students list
        setTimeout(() => {
            adminDashboard.loadStudentsList();
        }, 1000);
    },
    
    // Allocate branch to specific student
    allocateBranch: (studentId) => {
        const academicData = JSON.parse(localStorage.getItem('academicData')) || [];
        const studentIndex = academicData.findIndex(d => d.studentId === studentId);
        
        if (studentIndex >= 0) {
            const student = academicData[studentIndex];
            
            // Check if student has duplicate preferences
            if (student.branchChoice1 && student.branchChoice1 === student.branchChoice2) {
                utils.showNotification('This student has duplicate branch preferences. Please ask them to update their preferences first.', 'danger');
                return;
            }
            
            // Create modal/dropdown container
            const modal = document.createElement('div');
            modal.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.5);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 1000;
            `;
            
            // Create dropdown content
            const dropdownContent = document.createElement('div');
            dropdownContent.style.cssText = `
                background: white;
                padding: 20px;
                border-radius: 8px;
                width: 300px;
                box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            `;
            
            dropdownContent.innerHTML = `
                <h3>Allocate Branch for ${student.fullName || 'student'}</h3>
                <select id="branchDropdown" style="width: 100%; padding: 10px; margin: 15px 0; border: 1px solid #ddd; border-radius: 4px;">
                    <option value="">Select a branch</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Electrical Engineering">Electrical Engineering</option>
                    <option value="Mechanical Engineering">Mechanical Engineering</option>
                    <option value="Civil Engineering">Civil Engineering</option>
                    <option value="Chemical Engineering">Chemical Engineering</option>
                </select>
                <div style="display: flex; justify-content: flex-end; gap: 10px;">
                    <button id="cancelBtn" style="padding: 8px 16px; background: #f0f0f0; border: none; border-radius: 4px; cursor: pointer;">Cancel</button>
                    <button id="confirmBtn" style="padding: 8px 16px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">Allocate</button>
                </div>
            `;
            
            modal.appendChild(dropdownContent);
            document.body.appendChild(modal);
            
            // Set default value to student's first choice
            const dropdown = document.getElementById('branchDropdown');
            if (student.branchChoice1) {
                dropdown.value = student.branchChoice1;
            }
            
            // Event listeners
            document.getElementById('cancelBtn').addEventListener('click', () => {
                document.body.removeChild(modal);
            });
            
            document.getElementById('confirmBtn').addEventListener('click', () => {
                const selectedBranch = dropdown.value;
                
                if (!selectedBranch) {
                    alert('Please select a branch');
                    return;
                }
                
                academicData[studentIndex].allocatedBranch = selectedBranch;
                academicData[studentIndex].allocatedAt = new Date().toISOString();
                localStorage.setItem('academicData', JSON.stringify(academicData));
                
                document.body.removeChild(modal);
                utils.showNotification('Branch allocated successfully!');
                
                setTimeout(() => {
                    adminDashboard.loadStudentsList();
                }, 500);
            });
            
            // Close modal when clicking outside
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    document.body.removeChild(modal);
                }
            });
        }
    },
    
    // Verify payment
    verifyPayment: (studentId) => {
        const academicData = JSON.parse(localStorage.getItem('academicData')) || [];
        const studentIndex = academicData.findIndex(d => d.studentId === studentId);
        
        if (studentIndex >= 0) {
            academicData[studentIndex].paymentStatus = 'verified';
            academicData[studentIndex].paymentVerifiedAt = new Date().toISOString();
            localStorage.setItem('academicData', JSON.stringify(academicData));
            
            utils.showNotification('Payment verified successfully!');
            setTimeout(() => {
                adminDashboard.loadPaymentsList();
            }, 500);
        }
    },
    
    // Reject payment
    rejectPayment: (studentId) => {
        const reason = prompt('Please enter reason for rejection:');
        if (reason === null) return; // User cancelled
        
        const academicData = JSON.parse(localStorage.getItem('academicData')) || [];
        const studentIndex = academicData.findIndex(d => d.studentId === studentId);
        
        if (studentIndex >= 0 && reason.trim() !== '') {
            academicData[studentIndex].paymentStatus = 'rejected';
            academicData[studentIndex].paymentRejectReason = reason;
            localStorage.setItem('academicData', JSON.stringify(academicData));
            
            utils.showNotification('Payment rejected. Student will need to resubmit.', 'warning');
            setTimeout(() => {
                adminDashboard.loadPaymentsList();
            }, 500);
        }
    },
    
    // Generate offer letters for verified payments
    generateOfferLetters: () => {
        const academicData = JSON.parse(localStorage.getItem('academicData')) || [];
        const students = JSON.parse(localStorage.getItem('students')) || [];
        
        const verifiedStudents = academicData.filter(d => d.paymentStatus === 'verified' && !d.offerLetterGenerated);
        
        if (verifiedStudents.length === 0) {
            utils.showNotification('No students with verified payments found.', 'warning');
            return;
        }
        
        let results = `<h3>Offer Letters Generated</h3><ul>`;
        
        verifiedStudents.forEach(student => {
            const studentInfo = students.find(s => s.id === student.studentId);
            const studentIndex = academicData.findIndex(d => d.studentId === student.studentId);
            
            if (studentIndex >= 0) {
                academicData[studentIndex].offerLetterGenerated = true;
                academicData[studentIndex].offerLetterGeneratedAt = new Date().toISOString();
                
                results += `<li>${studentInfo.name} - ${student.allocatedBranch}</li>`;
            }
        });
        
        results += `</ul><p><strong>Total: ${verifiedStudents.length} offer letters generated</strong></p>`;
        
        localStorage.setItem('academicData', JSON.stringify(academicData));
        document.getElementById('offerResults').innerHTML = results;
        utils.showNotification(`${verifiedStudents.length} offer letters generated successfully!`);
    }
};

// Initialize the application based on current page
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    utils.checkAuth();
    
    // Add spinner-small style
    const spinnerStyle = document.createElement('style');
    spinnerStyle.textContent = `
        .spinner-small {
            width: 16px;
            height: 16px;
            border: 2px solid transparent;
            border-left: 2px solid currentColor;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            display: inline-block;
            margin-right: 0.5rem;
        }
        
        .btn.loading {
            pointer-events: none;
            opacity: 0.8;
        }
        
        .form-control.error {
            border-color: var(--danger);
            box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
        }
        
        .error-message {
            color: var(--danger);
            font-size: 0.875rem;
            margin-top: 0.5rem;
        }
        
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
    `;
    document.head.appendChild(spinnerStyle);
    
    // Enhanced UI Interactions
    // Add loading states to buttons
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            if (this.type === 'submit' || this.getAttribute('type') === 'submit') {
                const originalText = this.innerHTML;
                this.setAttribute('data-original-text', originalText);
                this.classList.add('loading');
                this.innerHTML = '<div class="spinner-small"></div> Processing...';
                
                // Revert after 2 seconds for demo
                setTimeout(() => {
                    this.classList.remove('loading');
                    this.innerHTML = originalText;
                }, 2000);
            }
        });
    });

    // Enhanced form validation
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            const inputs = this.querySelectorAll('input[required], select[required], textarea[required]');
            let isValid = true;
            
            inputs.forEach(input => {
                if (!input.value.trim()) {
                    isValid = false;
                    input.classList.add('error');
                    
                    // Add error message
                    if (!input.nextElementSibling || !input.nextElementSibling.classList.contains('error-message')) {
                        const errorMsg = document.createElement('div');
                        errorMsg.className = 'error-message';
                        errorMsg.textContent = 'This field is required';
                        errorMsg.style.cssText = 'color: var(--danger); font-size: 0.875rem; margin-top: 0.5rem;';
                        input.parentNode.appendChild(errorMsg);
                    }
                } else {
                    input.classList.remove('error');
                    const errorMsg = input.nextElementSibling;
                    if (errorMsg && errorMsg.classList.contains('error-message')) {
                        errorMsg.remove();
                    }
                }
            });
            
            if (!isValid) {
                e.preventDefault();
                utils.showNotification('Please fill in all required fields', 'danger');
            }
        });
    });

    // Add smooth scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Add keyboard navigation
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            // Close any open modals or dropdowns
            document.querySelectorAll('.modal, .dropdown').forEach(el => {
                el.style.display = 'none';
            });
        }
    });
    
    // Initialize based on current page
    if (window.location.href.includes('student-signup.html')) {
        // Student signup page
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
    else if (window.location.href.includes('student-login.html')) {
        // Student login page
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
    else if (window.location.href.includes('admin-signup.html')) {
        // Admin signup page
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
    else if (window.location.href.includes('admin-login.html')) {
        // Admin login page
        document.getElementById('adminLoginForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('adminEmail').value;
            const password = document.getElementById('adminPassword').value;
            
            if (adminAuth.login(email, password)) {
                setTimeout(() => {
                    window.location.href = 'admin-dashboard.html';
                }, 1000);
            }
        });
    }
    else if (window.location.href.includes('student-dashboard.html')) {
        // Student dashboard
        studentDashboard.init();
    }
    else if (window.location.href.includes('admin-dashboard.html')) {
        // Admin dashboard
        adminDashboard.init();
    }
});