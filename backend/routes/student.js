const express = require('express');
const db = require('../db');
const router = express.Router();

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ message: 'Access token required' });
    }
    
    jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
        if (err) {
            return res.status(403).json({ message: 'Invalid token' });
        }
        req.user = user;
        next();
    });
};

// Save personal information
router.post('/personal-info', authenticateToken, (req, res) => {
    const { fullName, dob, address, parentName } = req.body;
    const studentId = req.user.id;
    
    // Check if academic info exists
    db.query('SELECT * FROM academic_info WHERE student_id = ?', [studentId], (err, results) => {
        if (err) throw err;
        
        if (results.length > 0) {
            // Update existing record
            db.query(
                `UPDATE academic_info SET 
                 full_name = ?, date_of_birth = ?, address = ?, parent_name = ?
                 WHERE student_id = ?`,
                [fullName, dob, address, parentName, studentId],
                (err) => {
                    if (err) throw err;
                    res.json({ message: 'Personal information updated successfully' });
                }
            );
        } else {
            // Insert new record
            db.query(
                `INSERT INTO academic_info 
                 (student_id, full_name, date_of_birth, address, parent_name) 
                 VALUES (?, ?, ?, ?, ?)`,
                [studentId, fullName, dob, address, parentName],
                (err) => {
                    if (err) throw err;
                    res.json({ message: 'Personal information saved successfully' });
                }
            );
        }
    });
});

// Save academic information
router.post('/academic-info', authenticateToken, (req, res) => {
    const {
        hsMath, hsScience, hsEnglish, hsHindi,
        twelvePhysics, twelveChemistry, twelveMath,
        branchChoice1, branchChoice2
    } = req.body;
    
    const studentId = req.user.id;
    const twelveTotal = parseFloat(twelvePhysics) + parseFloat(twelveChemistry) + parseFloat(twelveMath);
    
    db.query('SELECT * FROM academic_info WHERE student_id = ?', [studentId], (err, results) => {
        if (err) throw err;
        
        if (results.length > 0) {
            // Update existing record
            db.query(
                `UPDATE academic_info SET 
                 high_school_math = ?, high_school_science = ?, high_school_english = ?, 
                 high_school_hindi = ?, twelve_physics = ?, twelve_chemistry = ?, 
                 twelve_math = ?, twelve_total = ?, branch_choice_1 = ?, branch_choice_2 = ?
                 WHERE student_id = ?`,
                [hsMath, hsScience, hsEnglish, hsHindi, twelvePhysics, twelveChemistry, 
                 twelveMath, twelveTotal, branchChoice1, branchChoice2, studentId],
                (err) => {
                    if (err) throw err;
                    res.json({ message: 'Academic information updated successfully' });
                }
            );
        } else {
            // Insert new record
            db.query(
                `INSERT INTO academic_info 
                 (student_id, high_school_math, high_school_science, high_school_english, 
                  high_school_hindi, twelve_physics, twelve_chemistry, twelve_math, 
                  twelve_total, branch_choice_1, branch_choice_2) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [studentId, hsMath, hsScience, hsEnglish, hsHindi, twelvePhysics, 
                 twelveChemistry, twelveMath, twelveTotal, branchChoice1, branchChoice2],
                (err) => {
                    if (err) throw err;
                    res.json({ message: 'Academic information saved successfully' });
                }
            );
        }
    });
});

// Accept branch allocation
router.post('/accept-branch', authenticateToken, (req, res) => {
    const studentId = req.user.id;
    
    db.query(
        'UPDATE academic_info SET branch_accepted = TRUE WHERE student_id = ?',
        [studentId],
        (err) => {
            if (err) throw err;
            res.json({ message: 'Branch accepted successfully' });
        }
    );
});

// Submit payment proof
router.post('/submit-payment', authenticateToken, (req, res) => {
    const { receiptPath } = req.body;
    const studentId = req.user.id;
    
    db.query(
        `UPDATE academic_info SET 
         payment_status = 'submitted', payment_receipt = ? 
         WHERE student_id = ?`,
        [receiptPath, studentId],
        (err) => {
            if (err) throw err;
            res.json({ message: 'Payment proof submitted successfully' });
        }
    );
});

// Get student dashboard data
router.get('/dashboard', authenticateToken, (req, res) => {
    const studentId = req.user.id;
    
    db.query(
        `SELECT s.name, s.email, s.phone, ai.* 
         FROM students s 
         LEFT JOIN academic_info ai ON s.id = ai.student_id 
         WHERE s.id = ?`,
        [studentId],
        (err, results) => {
            if (err) throw err;
            
            if (results.length === 0) {
                return res.status(404).json({ message: 'Student not found' });
            }
            
            res.json(results[0]);
        }
    );
});

module.exports = router;