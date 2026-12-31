const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const app = express();

// Check JWT secret
if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing in environment variables");
}

// CORS configuration
const allowedOrigins = [
    "http://localhost:5173",
    "https://jwt-student-app2.vercel.app/",
    process.env.CLIENT_URL
].filter(Boolean);

app.use(cors({
    origin: function (origin, callback) {
        if (
            !origin ||
            allowedOrigins.includes(origin) ||
            origin.endsWith(".vercel.app")
        ) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    }
}));

app.use(express.json());

// Demo user and student data
let users = [];

let students = [
    { id: 1, name: "Ravi", course: "Java Full Stack" },
    { id: 2, name: "Kiran", course: "ReactJS" },
    { id: 3, name: "Suresh", course: "Angular" }
];

// Initialize default admin user
async function initializeUser() {
    const hashedPassword = await bcrypt.hash("admin123", 10);

    users = [{
        id: 1,
        username: "admin",
        password: hashedPassword
    }];

    console.log("Default admin user created");
}

// Health check
app.get("/", (req, res) => {
    res.json({
        message: "JWT Student API is running"
    });
});

// Login API
app.post("/api/login", async (req, res) => {
    try {
        const { username, password } = req.body || {};

        console.log("Login attempt:", username);
        console.log("Available users:", users.map(u => u.username));

        if (
            typeof username !== "string" ||
            typeof password !== "string" ||
            !username ||
            !password
        ) {
            return res.status(400).json({
                message: "Username and password are required"
            });
        }

        const user = users.find(
            u => u.username === username.trim()
        );

        if (!user) {
            return res.status(401).json({
                message: "Invalid username or password"
            });
        }

        const validPassword = await bcrypt.compare(
            password,
            user.password
        );

        if (!validPassword) {
            return res.status(401).json({
                message: "Invalid username or password"
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                username: user.username
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "1h"
            }
        );

        return res.json({
            message: "Login successful",
            token: token,
            username: user.username
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
});

// JWT authentication middleware
function verifyToken(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Access denied. Token missing."
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;
        next();

    } catch (error) {
        return res.status(403).json({
            message: "Invalid or expired token"
        });
    }
}

// GET students
app.get("/api/students", verifyToken, (req, res) => {
    res.json({
        message: "Students retrieved successfully",
        user: req.user.username,
        students: students
    });
});

// POST student
app.post("/api/students", verifyToken, (req, res) => {
    const { name, course } = req.body || {};

    if (
        typeof name !== "string" ||
        typeof course !== "string" ||
        !name.trim() ||
        !course.trim()
    ) {
        return res.status(400).json({
            message: "Name and course are required"
        });
    }

    const newStudent = {
        id: Date.now(),
        name: name.trim(),
        course: course.trim()
    };

    students.push(newStudent);

    res.status(201).json({
        message: "Student added successfully",
        student: newStudent
    });
});

// DELETE student
app.delete("/api/students/:id", verifyToken, (req, res) => {
    const id = Number(req.params.id);

    const initialLength = students.length;

    students = students.filter(s => s.id !== id);

    if (students.length === initialLength) {
        return res.status(404).json({
            message: "Student not found"
        });
    }

    res.json({
        message: "Student deleted successfully"
    });
});

// Start server
const PORT = process.env.PORT || 5000;

initializeUser()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch(error => {
        console.error("Server initialization failed:", error);
        process.exit(1);
    });
