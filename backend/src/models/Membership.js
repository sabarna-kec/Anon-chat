const mongoose = require('mongoose');

const MembershipSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    communityId: { type: String, required: true }, // using string ID from Community model
    joinedAt: { type: Date, default: Date.now }
});

// Compound index to prevent duplicate joins
MembershipSchema.index({ userId: 1, communityId: 1 }, { unique: true });

module.exports = mongoose.model('Membership', MembershipSchema);
