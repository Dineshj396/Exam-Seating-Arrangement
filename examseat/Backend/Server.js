const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const mysql = require('mysql2');
const nodemailer = require('nodemailer');
require('dotenv').config();  // For environment variables

const app = express();
const PORT = 5002;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// MySQL database connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'harish2005',  // Use environment variable for sensitive data
    database: 'exam_seating'
});

db.connect((err) => {
    if (err) {
        console.error('Error connecting to the database:', err);
        process.exit(1); // Exit if unable to connect
    } else {
        console.log('Connected to the MySQL database.');
    }
});

// Configure your email transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'mkrh51110@gmail.com',  
        pass: 'izlf diqe kebr zqzi',  
    },
    logger: true,  // Enable logging for debugging
    debug: true,   // Enable debug output
});

// Root route
app.get('/', (req, res) => {
    res.send('Welcome to the Exam Seating Allotment Backend!');
});

// API endpoint to get student data
app.get('/api/students', (req, res) => {
    const query = 'SELECT * FROM students';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Error fetching data from database:', err);
            res.status(500).json({ error: 'Internal Server Error' });
        } else {
            res.json(results);
        }
    });
});

// API endpoint to send seating plan emails
app.post('/send-emails', async (req, res) => {
    const { seatingPlan } = req.body;

    try {
        // Fetch all students' email and roll number mapping from the database
        const query = 'SELECT name, rollNumber, department, email FROM students';
        db.query(query, async (err, students) => {
            if (err) {
                console.error('Error fetching student emails from database:', err);
                return res.status(500).json({ error: 'Internal Server Error' });
            }

            // Create a map for roll numbers and emails
            const emailMap = {};
            students.forEach(student => {
                emailMap[student.rollNumber] = { name: student.name, email: student.email };
            });

            // Process the seating plan and send emails
            for (let hallIndex = 0; hallIndex < seatingPlan.length; hallIndex++) {
                const hall = seatingPlan[hallIndex];

                for (let rowIndex = 0; rowIndex < hall.length; rowIndex++) {
                    const row = hall[rowIndex];

                    for (let colIndex = 0; colIndex < row.length; colIndex++) {
                        const studentSeat = row[colIndex];
                        const seats = studentSeat.split(', ');

                        for (const seat of seats) {
                            if (seat !== "Empty") {
                                const [studentName, rollNumberWithParen] = seat.split(' (');
                                const rollNumber = rollNumberWithParen.replace(')', '');

                                // Check if email exists for the roll number
                                if (emailMap[rollNumber]) {
                                    const { name, email } = emailMap[rollNumber];
                                    const hallNumber = hallIndex + 1; // Hall number is index + 1
                                    const rowNumber = rowIndex + 1;   // Row number is index + 1
                                    const columnNumber = colIndex + 1; // Column number is index + 1

                                    try {
                                        await transporter.sendMail({
                                            from: 'mkrh51110@gmail.com',  // Use environment variable for email
                                            to: email,
                                            subject: 'Exam Seating Allotment',
                                            text: `Dear ${name},\n\nYour seat has been allocated as follows:\n\nHall: ${hallNumber}\nRow: ${rowNumber}\nColumn: ${columnNumber}\nSeat: ${studentSeat}\n\nBest of luck for your exam!`,
                                        });

                                        console.log(`Email sent to ${email}`);
                                    } catch (error) {
                                        console.error(`Error sending email to ${email}:`, error);
                                    }
                                } else {
                                    console.warn(`No email found for roll number: ${rollNumber}`);
                                }
                            }
                        }
                    }
                }
            }

            res.status(200).send('Emails sent successfully');
        });
    } catch (error) {
        console.error('Error sending emails:', error);
        res.status(500).send('Error sending emails');
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
