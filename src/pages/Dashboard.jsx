import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Car, CheckCircle, XCircle, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const [slots, setSlots] = useState([]);
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
            navigate('/login');
            return;
        }
        setUser(JSON.parse(storedUser));
        fetchSlots();
    }, []);

    const fetchSlots = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/slots');
            setSlots(res.data);
        } catch (err) {
            console.error('Error fetching slots', err);
        }
    };

    const bookSlot = async (slotId) => {
        try {
            await axios.post('http://localhost:5000/api/slots/book', { slotId, userId: user.id });
            fetchSlots();
            alert('Slot booked successfully!');
        } catch (err) {
            alert(err.response?.data?.message || 'Booking failed');
        }
    };

    const unbookSlot = async (e, slotId) => {
        e.stopPropagation(); // Prevent triggering the card's onClick
        try {
            await axios.post('http://localhost:5000/api/slots/unbook', { slotId, userId: user.id });
            fetchSlots();
            alert('Booking cancelled successfully!');
        } catch (err) {
            alert(err.response?.data?.message || 'Unbooking failed');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <div>
            <nav className="navbar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                    <h1 style={{ fontSize: '1.2rem', color: '#1f2937' }}>Parking Slots</h1>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <span style={{ color: '#4b5563' }}>User: <strong>{user?.name}</strong></span>
                    <button onClick={handleLogout} className="btn-primary" style={{ padding: '0.4rem 0.8rem', background: 'transparent', border: '1px solid #d1d5db', color: '#4b5563' }}>
                        <LogOut size={16} /> Logout
                    </button>
                </div>
            </nav>

            <main style={{ padding: '2rem 5%' }}>
                <div style={{ marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Parking Dashboard</h2>
                    <p style={{ color: '#6b7280' }}>Click an available (green) slot to book it.</p>
                </div>

                <div className="slot-grid">
                    {slots.map((slot) => {
                        const isMyBookedSlot = slot.isBooked && slot.bookedBy === user?.id;

                        return (
                            <div
                                key={slot._id}
                                className={`slot-card ${slot.isBooked ? 'slot-booked' : 'slot-available'} ${isMyBookedSlot ? 'slot-active-user' : ''}`}
                                onClick={() => !slot.isBooked && bookSlot(slot._id)}
                            >
                                <Car size={28} style={{ marginBottom: '0.5rem' }} />
                                <div style={{ fontWeight: '600', fontSize: '1.1rem' }}>{slot.slotNumber}</div>
                                <div style={{ fontSize: '0.85rem', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                        {slot.isBooked ? (
                                            <><XCircle size={14} /> Booked</>
                                        ) : (
                                            <><CheckCircle size={14} /> Available</>
                                        )}
                                    </div>

                                    {isMyBookedSlot && (
                                        <button
                                            onClick={(e) => unbookSlot(e, slot._id)}
                                            className="unbook-btn"
                                        >
                                            Unbook
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
