const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Request = require('../models/Request');
const Equipment = require('../models/Equipment');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/requests
// @desc    Get all requests
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        let query = {};
        
        // Students can only see their own requests
        if (req.user.role === 'student') {
            query.requestedBy = req.user._id;
        }
        // Staff and admins can see all requests
        // Additional filtering can be added here

        const requests = await Request.find(query)
            .populate('equipment', 'name category condition')
            .populate('requestedBy', 'name email role')
            .populate('approvedBy', 'name email')
            .populate('issuedBy', 'name email')
            .sort({ createdAt: -1 });

        res.json({ requests });
    } catch (error) {
        console.error('Get requests error:', error);
        res.status(500).json({ message: 'Server error fetching requests' });
    }
});

// @route   GET /api/requests/:id
// @desc    Get single request by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const request = await Request.findById(req.params.id)
            .populate('equipment', 'name category condition')
            .populate('requestedBy', 'name email role')
            .populate('approvedBy', 'name email')
            .populate('issuedBy', 'name email');

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        // Check if user has access to this request
        if (req.user.role === 'student' && request.requestedBy._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        res.json({ request });
    } catch (error) {
        console.error('Get request error:', error);
        res.status(500).json({ message: 'Server error fetching request' });
    }
});

// @route   POST /api/requests
// @desc    Create new borrowing request
// @access  Private
router.post('/', [
    protect,
    body('equipment').notEmpty().withMessage('Equipment ID is required'),
    body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
    body('requestDate').isISO8601().withMessage('Request date must be valid'),
    body('returnDate').isISO8601().withMessage('Return date must be valid')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ message: 'Validation errors', errors: errors.array() });
        }

        const { equipment, quantity, requestDate, returnDate, purpose } = req.body;

        // Prevent admin from creating requests
        if (req.user.role === 'admin') {
            return res.status(403).json({ 
                message: 'Admins cannot request equipment. Please use the admin panel to manage equipment.' 
            });
        }

        // Validate return date is after request date
        const requestDateObj = new Date(requestDate);
        const returnDateObj = new Date(returnDate);
        if (returnDateObj <= requestDateObj) {
            return res.status(400).json({ 
                message: 'Return date must be after request date' 
            });
        }

        // Check if equipment exists and is available
        const equipmentItem = await Equipment.findById(equipment);
        if (!equipmentItem) {
            return res.status(404).json({ message: 'Equipment not found' });
        }

        if (equipmentItem.availability < quantity) {
            return res.status(400).json({ 
                message: `Only ${equipmentItem.availability} items available. Requested ${quantity}` 
            });
        }

        // Check for date conflicts
        const conflictingRequests = await Request.find({
            equipment,
            status: { $in: ['approved', 'issued'] },
            $or: [
                {
                    requestDate: { $lte: new Date(returnDate) },
                    returnDate: { $gte: new Date(requestDate) }
                }
            ]
        });

        // Calculate how many items are already booked in this period
        const bookedQuantity = conflictingRequests.reduce((sum, req) => sum + req.quantity, 0);
        
        if (equipmentItem.availability - bookedQuantity < quantity) {
            return res.status(400).json({ 
                message: 'Not enough items available for the requested dates' 
            });
        }

        // Create request
        const request = await Request.create({
            equipment,
            requestedBy: req.user._id,
            quantity,
            requestDate,
            returnDate,
            purpose
        });

        const populatedRequest = await Request.findById(request._id)
            .populate('equipment', 'name category condition')
            .populate('requestedBy', 'name email role');

        res.status(201).json({
            message: 'Request created successfully',
            request: populatedRequest
        });
    } catch (error) {
        console.error('Create request error:', error);
        res.status(500).json({ message: 'Server error creating request' });
    }
});

// @route   PUT /api/requests/:id/approve
// @desc    Approve a request
// @access  Private/Staff/Admin
router.put('/:id/approve', [protect, authorize('staff', 'admin')], async (req, res) => {
    try {
        const request = await Request.findById(req.params.id)
            .populate('equipment');

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        if (request.status !== 'pending') {
            return res.status(400).json({ message: 'Request is not in pending status' });
        }

        // Check availability again
        const equipment = request.equipment;
        if (equipment.availability < request.quantity) {
            return res.status(400).json({ 
                message: 'Insufficient items available' 
            });
        }

        request.status = 'approved';
        request.approvedBy = req.user._id;
        await request.save();

        const populatedRequest = await Request.findById(request._id)
            .populate('equipment', 'name category condition')
            .populate('requestedBy', 'name email role')
            .populate('approvedBy', 'name email');

        res.json({
            message: 'Request approved successfully',
            request: populatedRequest
        });
    } catch (error) {
        console.error('Approve request error:', error);
        res.status(500).json({ message: 'Server error approving request' });
    }
});

// @route   PUT /api/requests/:id/reject
// @desc    Reject a request
// @access  Private/Staff/Admin
router.put('/:id/reject', [protect, authorize('staff', 'admin')], async (req, res) => {
    try {
        const request = await Request.findById(req.params.id);

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        if (request.status !== 'pending') {
            return res.status(400).json({ message: 'Request is not in pending status' });
        }

        request.status = 'rejected';
        request.approvedBy = req.user._id;
        await request.save();

        const populatedRequest = await Request.findById(request._id)
            .populate('equipment', 'name category condition')
            .populate('requestedBy', 'name email role');

        res.json({
            message: 'Request rejected successfully',
            request: populatedRequest
        });
    } catch (error) {
        console.error('Reject request error:', error);
        res.status(500).json({ message: 'Server error rejecting request' });
    }
});

// @route   PUT /api/requests/:id/issue
// @desc    Issue equipment to user
// @access  Private/Staff/Admin
router.put('/:id/issue', [protect, authorize('staff', 'admin')], async (req, res) => {
    try {
        const request = await Request.findById(req.params.id)
            .populate('equipment');

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        if (request.status !== 'approved') {
            return res.status(400).json({ message: 'Request must be approved before issuing' });
        }

        const equipment = request.equipment;
        
        // Update availability
        equipment.availability -= request.quantity;
        if (equipment.availability < 0) {
            equipment.availability = 0;
        }
        await equipment.save();

        request.status = 'issued';
        request.issuedBy = req.user._id;
        await request.save();

        const populatedRequest = await Request.findById(request._id)
            .populate('equipment', 'name category condition')
            .populate('requestedBy', 'name email role')
            .populate('approvedBy', 'name email')
            .populate('issuedBy', 'name email');

        res.json({
            message: 'Equipment issued successfully',
            request: populatedRequest
        });
    } catch (error) {
        console.error('Issue request error:', error);
        res.status(500).json({ message: 'Server error issuing equipment' });
    }
});

// @route   PUT /api/requests/:id/return
// @desc    Mark equipment as returned
// @access  Private/Staff/Admin
router.put('/:id/return', [protect, authorize('staff', 'admin')], async (req, res) => {
    try {
        const request = await Request.findById(req.params.id)
            .populate('equipment');

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        if (request.status !== 'issued') {
            return res.status(400).json({ message: 'Equipment must be issued before return' });
        }

        const equipment = request.equipment;
        
        // Update availability
        equipment.availability += request.quantity;
        await equipment.save();

        request.status = 'returned';
        request.actualReturnDate = new Date();
        await request.save();

        const populatedRequest = await Request.findById(request._id)
            .populate('equipment', 'name category condition')
            .populate('requestedBy', 'name email role')
            .populate('approvedBy', 'name email')
            .populate('issuedBy', 'name email');

        res.json({
            message: 'Equipment returned successfully',
            request: populatedRequest
        });
    } catch (error) {
        console.error('Return equipment error:', error);
        res.status(500).json({ message: 'Server error processing return' });
    }
});

module.exports = router;

