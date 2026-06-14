const express = require('express');
const router = express.Router();
const Route = require('../models/Route');
const { protect, adminOnly } = require('../middleware/auth');

// @GET /api/routes - Get all routes
router.get('/', async (req, res) => {
  try {
    const { source, destination, isActive = true } = req.query;
    const filter = {};
    if (isActive !== 'all') filter.isActive = isActive === 'true';
    if (source) filter.source = new RegExp(source, 'i');
    if (destination) filter.destination = new RegExp(destination, 'i');

    const routes = await Route.find(filter).sort({ source: 1 });
    res.json({ success: true, routes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @GET /api/routes/cities - Get unique cities for autocomplete
router.get('/cities', async (req, res) => {
  try {
    const sources = await Route.distinct('source', { isActive: true });
    const destinations = await Route.distinct('destination', { isActive: true });
    const cities = [...new Set([...sources, ...destinations])].sort();
    res.json({ success: true, cities });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @GET /api/routes/popular - Get popular routes
router.get('/popular', async (req, res) => {
  try {
    const routes = await Route.find({ isActive: true }).limit(8).sort({ distance: 1 });
    res.json({ success: true, routes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @GET /api/routes/:id
router.get('/:id', async (req, res) => {
  try {
    const route = await Route.findById(req.params.id);
    if (!route) return res.status(404).json({ success: false, message: 'Route not found' });
    res.json({ success: true, route });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @POST /api/routes - Admin only
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const route = await Route.create(req.body);
    res.status(201).json({ success: true, message: 'Route created successfully', route });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @PUT /api/routes/:id - Admin only
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const route = await Route.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!route) return res.status(404).json({ success: false, message: 'Route not found' });
    res.json({ success: true, message: 'Route updated successfully', route });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @DELETE /api/routes/:id - Admin only
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const route = await Route.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!route) return res.status(404).json({ success: false, message: 'Route not found' });
    res.json({ success: true, message: 'Route deactivated' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
