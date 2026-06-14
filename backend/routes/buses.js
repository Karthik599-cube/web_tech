const express = require('express');
const router = express.Router();
const Bus = require('../models/Bus');
const { protect, adminOnly } = require('../middleware/auth');

// @GET /api/buses - Get all buses
router.get('/', async (req, res) => {
  try {
    const { busType, isActive = true, page = 1, limit = 20 } = req.query;
    const filter = { isActive: isActive === 'true' || isActive === true };
    if (busType) filter.busType = busType;

    const buses = await Bus.find(filter)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ busName: 1 });

    const total = await Bus.countDocuments(filter);
    res.json({ success: true, buses, total, page: Number(page) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @GET /api/buses/:id
router.get('/:id', async (req, res) => {
  try {
    const bus = await Bus.findById(req.params.id);
    if (!bus) return res.status(404).json({ success: false, message: 'Bus not found' });
    res.json({ success: true, bus });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @POST /api/buses - Admin only
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const bus = await Bus.create(req.body);
    res.status(201).json({ success: true, message: 'Bus created successfully', bus });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @PUT /api/buses/:id - Admin only
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const bus = await Bus.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!bus) return res.status(404).json({ success: false, message: 'Bus not found' });
    res.json({ success: true, message: 'Bus updated successfully', bus });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @DELETE /api/buses/:id - Admin only
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const bus = await Bus.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!bus) return res.status(404).json({ success: false, message: 'Bus not found' });
    res.json({ success: true, message: 'Bus deactivated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
