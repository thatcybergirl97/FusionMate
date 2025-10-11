const Feedback = require('../models/feedbackModel');

const submitFeedback = async (req, res) => {
    try {
        const { feedbackText } = req.body;
        if (!feedbackText) {
            return res.status(400).json({ status: 'fail', message: 'Feedback text cannot be empty.' });
        }

        await Feedback.create({ feedbackText });

        res.status(201).json({ status: 'success', message: 'Feedback submitted successfully.' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: `An error occurred: ${error.message}` });
    }
};
module.exports = { submitFeedback };