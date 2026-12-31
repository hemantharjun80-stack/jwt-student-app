
import React, { useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "https://jwt-student-app2-1anb.onrender.com/api";

function App() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const [token, setToken] = useState(
        localStorage.getItem("token") || ""
    );

    const [students, setStudents] = useState([]);
    const [name, setName] = useState("");
    const [course, setCourse] = useState("");
    const [message, setMessage] = useState("");

    // Login
    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const response = await axios.post(
                `${API_URL}/login`,
                { username, password }
            );

            const receivedToken = response.data.token;

            localStorage.setItem("token", receivedToken);
            setToken(receivedToken);
            setMessage("Login successful!");

            await fetchStudents(receivedToken);

        } catch (error) {
            console.error("Login error:", error.response?.data || error.message);

            setMessage(
                error.response?.data?.message ||
                error.response?.data?.error ||
                "Login failed"
            );
        }
    };

    // Fetch Students
    const fetchStudents = async (jwtToken = token) => {
        try {
            const response = await axios.get(
                `${API_URL}/students`,
                {
                    headers: {
                        Authorization: `Bearer ${jwtToken}`
                    }
                }
            );

            setStudents(response.data.students);
            setMessage("Students retrieved successfully!");

        } catch (error) {
            console.error("Fetch error:", error.response?.data || error.message);

            setMessage(
                error.response?.data?.message ||
                "Unable to fetch students"
            );
        }
    };

    // Add Student
    const addStudent = async (e) => {
        e.preventDefault();

        try {
            await axios.post(
                `${API_URL}/students`,
                { name, course },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setName("");
            setCourse("");

            setMessage("Student added successfully!");

            await fetchStudents();

        } catch (error) {
            console.error("Add student error:", error.response?.data || error.message);

            setMessage(
                error.response?.data?.message ||
                "Unable to add student"
            );
        }
    };

    // Delete Student
    const deleteStudent = async (id) => {
        try {
            await axios.delete(
                `${API_URL}/students/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setMessage("Student deleted successfully!");

            await fetchStudents();

        } catch (error) {
            console.error("Delete error:", error.response?.data || error.message);

            setMessage(
                error.response?.data?.message ||
                "Delete failed"
            );
        }
    };

    // Logout
    const logout = () => {
        localStorage.removeItem("token");

        setToken("");
        setStudents([]);
        setUsername("");
        setPassword("");

        setMessage("Logged out successfully");
    };

    return (
        <div className="container">

            <h1>Secure Student Management</h1>

            <p className="message">{message}</p>

            {!token ? (

                // Login Form
                <form onSubmit={handleLogin} className="login">

                    <h2>User Login</h2>

                    <input
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <button type="submit">Login</button>

                </form>

            ) : (

                // Student Dashboard
                <div>

                    <h2>Student Dashboard</h2>

                    <p>JWT Authentication Successful!</p>

                    <button onClick={logout}>
                        Logout
                    </button>

                    <button onClick={() => fetchStudents()}>
                        Get Students
                    </button>

                    {/* Add Student */}
                    <form onSubmit={addStudent} className="add-form">

                        <h3>Add New Student</h3>

                        <input
                            placeholder="Student Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />

                        <input
                            placeholder="Course"
                            value={course}
                            onChange={(e) => setCourse(e.target.value)}
                            required
                        />

                        <button type="submit">
                            Add Student
                        </button>

                    </form>

                    {/* Student List */}
                    <h3>Student List</h3>

                    <table>

                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Course</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>

                            {students.map((student) => (

                                <tr key={student.id}>

                                    <td>{student.id}</td>
                                    <td>{student.name}</td>
                                    <td>{student.course}</td>

                                    <td>
                                        <button
                                            onClick={() =>
                                                deleteStudent(student.id)
                                            }
                                        >
                                            Delete
                                        </button>
                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            )}

        </div>
    );
}

export default App;
