const express = require("express");
const mongoose = require("mongoose");
const Student = require("./models/Student");

const app = express();
const cors = require("cors");

app.use(cors());
app.use(express.json());

mongoose.connect("mongodb://127.0.0.1:27017/attendanceDB")
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

// View attendance by roll number
app.post("/attendance", async (req, res) => {
  const rollNumber = Number(req.body.roll);

  const student = await Student.findOne({ roll: rollNumber });

  if (!student) {
    return res.json({ success: false });
  }

  res.json({ success: true, student });
});

// Add a new student
app.post("/add-student", async (req, res) => {
  const { roll, name } = req.body;

  if (!roll || !name) {
    return res.json({ success: false, message: "Roll and name are required." });
  }

  try {
    const existingStudent = await Student.findOne({ roll: Number(roll) });
    if (existingStudent) {
      return res.json({ success: false, message: "Student already exists." });
    }

    const newStudent = new Student({ roll: Number(roll), name, attendance: [] });
    await newStudent.save();
    res.json({ success: true, student: newStudent });
  } catch (error) {
    res.json({ success: false, message: "Error adding student.", error: error.message });
  }
});

// Get all students
app.get("/students", async (req, res) => {
  try {
    const students = await Student.find({}, "-_id -__v");
    res.json({ success: true, students });
  } catch (error) {
    res.json({ success: false, message: "Error fetching students.", error: error.message });
  }
});

// Mark attendance
app.post("/mark-attendance", async (req, res) => {
  const { roll, date, present } = req.body;

  if (!roll || !date || present === undefined) {
    return res.json({ success: false, message: "Roll, date, and present status are required." });
  }

  try {
    const student = await Student.findOne({ roll: Number(roll) });
    if (!student) {
      return res.json({ success: false, message: "Student not found." });
    }

    // Check if attendance for this date already exists
    const existingRecordIndex = student.attendance.findIndex(a => a.date === date);
    if (existingRecordIndex !== -1) {
      student.attendance[existingRecordIndex].present = present;
    } else {
      student.attendance.push({ date, present });
    }

    await student.save();
    res.json({ success: true, message: "Attendance marked successfully.", student });
  } catch (error) {
    res.json({ success: false, message: "Error marking attendance.", error: error.message });
  }
});

app.listen(6969, () => {
  console.log("Server running at http://localhost:6969");
});