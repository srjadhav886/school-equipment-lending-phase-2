const mongoose = require('mongoose');

const equipmentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide equipment name'],
        trim: true
    },
    category: {
        type: String,
        required: [true, 'Please provide category'],
        enum: ['Sports', 'Lab Equipment', 'Camera', 'Musical Instrument', 'Project Materials', 'Other'],
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    condition: {
        type: String,
        enum: ['Excellent', 'Good', 'Fair', 'Poor'],
        default: 'Good'
    },
    quantity: {
        type: Number,
        required: [true, 'Please provide quantity'],
        min: 1
    },
    availability: {
        type: Number,
        min: 0
    },
    image: {
        type: String,
        default: ''
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

equipmentSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    // Set availability to quantity if not provided or if it's a new document
    if (this.isNew && (this.availability === undefined || this.availability === null)) {
        this.availability = this.quantity;
    }
    // Ensure availability doesn't exceed quantity
    if (this.availability > this.quantity) {
        this.availability = this.quantity;
    }
    next();
});

module.exports = mongoose.model('Equipment', equipmentSchema);

