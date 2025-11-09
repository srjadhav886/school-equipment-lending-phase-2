const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Equipment = require('../models/Equipment');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const path = require('path');
const fs = require('fs');

// @route   GET /api/equipment
// @desc    Get all equipment with optional filtering
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { category, search, availability } = req.query;
        let query = {};

        if (category) {
            query.category = category;
        }

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        if (availability === 'available') {
            query.availability = { $gt: 0 };
        }

        const equipment = await Equipment.find(query).sort({ createdAt: -1 });
        res.json({ equipment });
    } catch (error) {
        console.error('Get equipment error:', error);
        res.status(500).json({ message: 'Server error fetching equipment' });
    }
});

// @route   GET /api/equipment/:id
// @desc    Get single equipment by ID
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const equipment = await Equipment.findById(req.params.id);
        
        if (!equipment) {
            return res.status(404).json({ message: 'Equipment not found' });
        }

        res.json({ equipment });
    } catch (error) {
        console.error('Get equipment error:', error);
        res.status(500).json({ message: 'Server error fetching equipment' });
    }
});

// @route   POST /api/equipment
// @desc    Create new equipment
// @access  Private/Admin
router.post('/', [
    protect,
    authorize('admin', 'staff'),
    upload.single('image'), // Handle image upload (field name: 'image')
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Equipment name is required'),
    body('category')
        .trim()
        .notEmpty()
        .withMessage('Category is required')
        .isIn(['Sports', 'Lab Equipment', 'Camera', 'Musical Instrument', 'Project Materials', 'Other'])
        .withMessage('Invalid category. Must be one of: Sports, Lab Equipment, Camera, Musical Instrument, Project Materials, Other'),
    body('quantity')
        .notEmpty()
        .withMessage('Quantity is required')
        .custom((value) => {
            const numValue = typeof value === 'string' ? parseInt(value, 10) : Number(value);
            if (isNaN(numValue)) {
                throw new Error('Quantity must be a valid number');
            }
            if (numValue < 1) {
                throw new Error('Quantity must be at least 1');
            }
            return true;
        }),
    body('condition')
        .optional({ checkFalsy: true })
        .trim()
        .isIn(['Excellent', 'Good', 'Fair', 'Poor'])
        .withMessage('Invalid condition. Must be one of: Excellent, Good, Fair, Poor'),
    body('availability')
        .optional({ checkFalsy: true })
        .custom((value) => {
            const numValue = typeof value === 'string' ? parseInt(value, 10) : Number(value);
            if (isNaN(numValue)) {
                throw new Error('Availability must be a valid number');
            }
            if (numValue < 0) {
                throw new Error('Availability must be 0 or greater');
            }
            return true;
        })
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ 
                message: 'Validation errors', 
                errors: errors.array() 
            });
        }

        // Ensure availability is set to quantity if not provided
        const equipmentData = {
            ...req.body,
            createdBy: req.user._id
        };
        
        // Handle image upload - store path if file was uploaded
        if (req.file) {
            // Store the path relative to the uploads directory
            equipmentData.image = `/uploads/equipment/${req.file.filename}`;
        }
        
        // Convert quantity to number (handles both string and number inputs)
        if (equipmentData.quantity !== undefined && equipmentData.quantity !== null) {
            equipmentData.quantity = typeof equipmentData.quantity === 'string' 
                ? parseInt(equipmentData.quantity, 10) 
                : Number(equipmentData.quantity);
        }
        
        // Convert availability to number if provided
        if (equipmentData.availability !== undefined && equipmentData.availability !== null && equipmentData.availability !== '') {
            equipmentData.availability = typeof equipmentData.availability === 'string' 
                ? parseInt(equipmentData.availability, 10) 
                : Number(equipmentData.availability);
        }
        
        // Set availability to quantity if not provided
        if ((equipmentData.availability === undefined || equipmentData.availability === null || equipmentData.availability === '') && equipmentData.quantity) {
            equipmentData.availability = equipmentData.quantity;
        }
        
        const equipment = await Equipment.create(equipmentData);

        res.status(201).json({
            message: 'Equipment created successfully',
            equipment
        });
    } catch (error) {
        console.error('Create equipment error:', error);
        
        // Handle Multer errors
        if (error.name === 'MulterError') {
            if (error.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({ 
                    message: 'File too large', 
                    errors: [{ field: 'image', message: 'Image file size must be less than 5MB' }]
                });
            }
            return res.status(400).json({ 
                message: 'File upload error', 
                errors: [{ field: 'image', message: error.message }]
            });
        }
        
        // Handle file filter errors (wrong file type)
        if (error.message === 'Only image files are allowed') {
            return res.status(400).json({ 
                message: 'Invalid file type', 
                errors: [{ field: 'image', message: 'Only image files are allowed' }]
            });
        }
        
        // Handle Mongoose validation errors
        if (error.name === 'ValidationError') {
            const validationErrors = Object.values(error.errors).map(err => ({
                field: err.path,
                message: err.message
            }));
            return res.status(400).json({ 
                message: 'Validation errors', 
                errors: validationErrors 
            });
        }
        
        res.status(500).json({ message: 'Server error creating equipment' });
    }
});

// @route   PUT /api/equipment/:id
// @desc    Update equipment
// @access  Private/Admin
router.put('/:id', [
    protect,
    authorize('admin', 'staff'),
    upload.single('image') // Handle image upload (field name: 'image')
], async (req, res) => {
    try {
        let equipment = await Equipment.findById(req.params.id);
        
        if (!equipment) {
            return res.status(404).json({ message: 'Equipment not found' });
        }

        const updateData = { ...req.body };

        // Handle image upload - store path if new file was uploaded
        if (req.file) {
            // Delete old image file if it exists
            if (equipment.image && equipment.image.startsWith('/uploads/')) {
                const oldImagePath = path.join(__dirname, '..', equipment.image);
                if (fs.existsSync(oldImagePath)) {
                    fs.unlinkSync(oldImagePath);
                }
            }
            // Store the path relative to the uploads directory
            updateData.image = `/uploads/equipment/${req.file.filename}`;
        }

        // Convert quantity to number if provided
        if (updateData.quantity !== undefined && updateData.quantity !== null) {
            updateData.quantity = typeof updateData.quantity === 'string' 
                ? parseInt(updateData.quantity, 10) 
                : Number(updateData.quantity);
        }

        // Convert availability to number if provided
        if (updateData.availability !== undefined && updateData.availability !== null && updateData.availability !== '') {
            updateData.availability = typeof updateData.availability === 'string' 
                ? parseInt(updateData.availability, 10) 
                : Number(updateData.availability);
        }

        equipment = await Equipment.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        res.json({
            message: 'Equipment updated successfully',
            equipment
        });
    } catch (error) {
        console.error('Update equipment error:', error);
        
        // Handle Multer errors
        if (error.name === 'MulterError') {
            if (error.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({ 
                    message: 'File too large', 
                    errors: [{ field: 'image', message: 'Image file size must be less than 5MB' }]
                });
            }
            return res.status(400).json({ 
                message: 'File upload error', 
                errors: [{ field: 'image', message: error.message }]
            });
        }
        
        // Handle file filter errors (wrong file type)
        if (error.message === 'Only image files are allowed') {
            return res.status(400).json({ 
                message: 'Invalid file type', 
                errors: [{ field: 'image', message: 'Only image files are allowed' }]
            });
        }
        
        // Handle Mongoose validation errors
        if (error.name === 'ValidationError') {
            const validationErrors = Object.values(error.errors).map(err => ({
                field: err.path,
                message: err.message
            }));
            return res.status(400).json({ 
                message: 'Validation errors', 
                errors: validationErrors 
            });
        }
        
        res.status(500).json({ message: 'Server error updating equipment' });
    }
});

// @route   DELETE /api/equipment/:id
// @desc    Delete equipment
// @access  Private/Admin
router.delete('/:id', [protect, authorize('admin')], async (req, res) => {
    try {
        const equipment = await Equipment.findById(req.params.id);
        
        if (!equipment) {
            return res.status(404).json({ message: 'Equipment not found' });
        }

        // Delete associated image file if it exists
        if (equipment.image && equipment.image.startsWith('/uploads/')) {
            const imagePath = path.join(__dirname, '..', equipment.image);
            if (fs.existsSync(imagePath)) {
                try {
                    fs.unlinkSync(imagePath);
                } catch (err) {
                    console.error('Error deleting image file:', err);
                }
            }
        }

        await Equipment.findByIdAndDelete(req.params.id);

        res.json({ message: 'Equipment deleted successfully' });
    } catch (error) {
        console.error('Delete equipment error:', error);
        res.status(500).json({ message: 'Server error deleting equipment' });
    }
});

module.exports = router;

