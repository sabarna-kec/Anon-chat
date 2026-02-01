const mongoose = require('mongoose');

const CommunitySchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true }, // custom slug id
    name: { type: String, required: true },
    description: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Community', CommunitySchema);
