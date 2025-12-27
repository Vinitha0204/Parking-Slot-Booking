const express = require('express');
const Slot = require('../models/Slot');
const router = express.Router();

// Get all slots
router.get('/', async (req, res) => {
    try {
        const slots = await Slot.find();
        res.json(slots);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Book a slot
router.post('/book', async (req, res) => {
    try {
        const { slotId, userId } = req.body;
        const slot = await Slot.findById(slotId);
        if (!slot) return res.status(404).json({ message: 'Slot not found' });
        if (slot.isBooked) return res.status(400).json({ message: 'Slot already booked' });

        slot.isBooked = true;
        slot.bookedBy = userId;
        slot.bookingTime = new Date();
        await slot.save();

        res.json({ message: 'Slot booked successfully', slot });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Unbook a slot
router.post('/unbook', async (req, res) => {
    try {
        const { slotId, userId } = req.body;
        const slot = await Slot.findById(slotId);
        if (!slot) return res.status(404).json({ message: 'Slot not found' });
        if (!slot.isBooked) return res.status(400).json({ message: 'Slot is not booked' });

        // Verify if the user unbooking is the one who booked it
        if (slot.bookedBy.toString() !== userId) {
            return res.status(403).json({ message: 'You can only unbook your own slots' });
        }

        slot.isBooked = false;
        slot.bookedBy = null;
        slot.bookingTime = null;
        await slot.save();

        res.json({ message: 'Slot unbooked successfully', slot });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Seed slots (for testing)
router.post('/seed', async (req, res) => {
    try {
        const count = await Slot.countDocuments();
        if (count > 0) return res.status(400).json({ message: 'Slots already seeded' });

        const slots = [];
        for (let i = 1; i <= 20; i++) {
            slots.push({ slotNumber: `A${i}` });
        }
        await Slot.insertMany(slots);
        res.json({ message: 'Slots seeded successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
