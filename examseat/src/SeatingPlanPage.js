import React from 'react';
import { useLocation } from 'react-router-dom';
import Swal from 'sweetalert2';
const SeatingPlanPage = () => {
    const location = useLocation();
    const { seatingPlan } = location.state || {};

    if (!seatingPlan || seatingPlan.length === 0) {
        return <div>No seating plan available. Please go back and generate the plan first.</div>;
    }
    const handleEmailSend = async () => {
        try {
            const response = await fetch('http://localhost:5002/send-emails', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ seatingPlan }),
            });
    
            if (response.ok) {
                Swal.fire({
                    title: 'Success!',
                    text: 'Seating plan sent successfully!',
                    icon: 'success',
                    confirmButtonText: 'OK'
                });
            } else {
                Swal.fire({
                    title: 'Error!',
                    text: 'Failed to send emails.',
                    icon: 'error',
                    confirmButtonText: 'OK'
                });
            }
        } catch (error) {
            console.error('Error:', error);
            Swal.fire({
                title: 'Error!',
                text: 'An error occurred while sending emails.',
                icon: 'error',
                confirmButtonText: 'OK'
            });
        }
    };
    
    return (
        <div>
            <h1>Seating Plan</h1>
            {seatingPlan.map((hall, hallIndex) => (
                <div key={hallIndex}>
                    <h3>Hall {hallIndex + 1}</h3>
                    {hall.map((row, rowIndex) => (
                        <div key={rowIndex} style={{ display: 'flex' }}>
                            {row.map((seat, colIndex) => (
                                <div key={colIndex} style={{ border: '1px solid #ccc', padding: '10px', margin: '5px' }}>
                                    {seat}
                                </div>
                            ))}
                        </div>
                    ))}
                    <button onClick={handleEmailSend}>Send Email</button>

                </div>
            ))}
        </div>
    );
};

export default SeatingPlanPage;
