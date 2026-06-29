import React, { useState } from 'react';
import Swal from 'sweetalert2';
import './Login.css'; // Custom styles for the login page

const Login = ({ onLoginSuccess }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    // Mock API call to simulate authentication
    const mockLoginApi = (username, password) => {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const validUsers = [
                    { username: 'harishs23cse@srishakthi.ac.in', password: 'harish2005' },
                    { username: 'dineshj23cse@srishakthi.ac.in', password: 'dinesh2005' },
                    { username: 'harinim23cse@srishakthi.ac.in', password: 'harini2005' },
                    { username: 'kabilr23cse@srishakthi.ac.in', password: 'kabil2005' },
                ];

                const user = validUsers.find(
                    (user) => user.username === username && user.password === password
                );

                if (user) {
                    resolve({ success: true });
                } else {
                    reject({ success: false });
                }
            }, 1000); // Simulates network delay
        });
    };

    const handleLogin = async (event) => {
        event.preventDefault();

        // Validation
        if (!username || !password) {
            Swal.fire({
                title: 'Validation Error',
                text: 'Both fields are required.',
                icon: 'warning',
                confirmButtonText: 'OK',
            });
            return;
        }

        setLoading(true);

        try {
            const response = await mockLoginApi(username, password);
            if (response.success) {
                onLoginSuccess(); // Callback for successful login
                Swal.fire({
                    title: 'Login Successful!',
                    text: 'You have logged in successfully!',
                    icon: 'success',
                    confirmButtonText: 'OK',
                });
            }
        } catch (error) {
            Swal.fire({
                title: 'Login Failed!',
                text: 'Invalid username or password.',
                icon: 'error',
                confirmButtonText: 'Try Again',
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <h2>Login</h2>
            <form onSubmit={handleLogin}>
                <div className="form-group">
                    <label htmlFor="username">Username</label>
                    <input
                        type="text"
                        id="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Enter your email"
                        required
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="password">Password</label>
                    <input
                        type="password"
                        id="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        required
                    />
                </div>
                <div className="form-group">
                    <button type="submit" disabled={loading}>
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default Login;
