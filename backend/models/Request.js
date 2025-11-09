const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
    equipment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Equipment',
        required: [true, 'Please provide equipment ID']
    },
    requestedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Please provide user ID']
    },
    quantity: {
        type: Number,
        required: [true, 'Please provide quantity'],
        min: 1
    },
    requestDate: {
        type: Date,
        required: [true, 'Please provide request date']
    },
    returnDate: {
        type: Date,
        required: [true, 'Please provide return date']
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected', 'issued', 'returned'],
        default: 'pending'
    },
    purpose: {
        type: String,
        trim: true
    },
    approvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    issuedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    actualReturnDate: {
        type: Date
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

requestSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

// Index to prevent overlapping bookings
requestSchema.index({ equipment: 1, requestDate: 1, returnDate: 1 });

module.exports = mongoose.model('Request', requestSchema);

