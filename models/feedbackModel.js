const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
    feedbackText: {
        type: String,
        required: [true, 'Feedback text cannot be empty.'],
        maxlength: 250
    },
    // In a real app with login, you would link this to the user
    user: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const Feedback = mongoose.model('Feedback', feedbackSchema);
module.exports = Feedback;