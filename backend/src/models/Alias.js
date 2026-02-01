const mongoose = require('mongoose');

const AliasSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    communityId: { type: String, required: true },
    alias: { type: String, required: true }
}, { timestamps: true });

AliasSchema.index({ userId: 1, communityId: 1 }, { unique: true });

module.exports = mongoose.model('Alias', AliasSchema);
