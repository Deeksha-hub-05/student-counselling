const express = require("express");
const db = require("../db");

const router = express.Router();
router.get("/rank", (req, res) => {
  db.query("SELECT * FROM students ORDER BY marks DESC", (err, result) => {
    if (err) return res.status(500).send(err);
    res.json(result);
  });
});
router.post("/allocate", (req, res) => {
  const { student_id, seat_number, branch } = req.body;
  db.query(
    "INSERT INTO seat_allocations (student_id, seat_number, branch, status) VALUES (?, ?, ?, 'Allocated')",
    [student_id, seat_number, branch],
    (err) => {
      if (err) return res.status(500).send(err);
      res.send("Seat allocated!");
      // After allocation, force refresh the results
function refreshAllocationCount() {
    // Reload allocation data from server
    location.reload(); // Or make an ajax call
}
    }
  );
});

module.exports = router;
