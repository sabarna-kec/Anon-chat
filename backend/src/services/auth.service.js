const User = require('../models/User');
const Membership = require('../models/Membership');
const { uniqueNamesGenerator, adjectives, animals } = require('unique-names-generator');

const suggestUsername = () => {
    return uniqueNamesGenerator({
        dictionaries: [adjectives, animals],
        separator: '_',
        length: 2,
        style: 'lowerCase'
    }) + '_' + Math.floor(Math.random() * 100);
};

const registerUser = async (username) => {
    let user = await User.findOne({ username });
    if (user) {
        throw new Error('Username taken');
    }
    user = await User.create({ username });

    // Auto-join default community
    await Membership.create({
        userId: user._id,
        communityId: 'anon-updates'
    });

    return user;
};

const loginUser = async (username) => {
    const user = await User.findOne({ username });
    if (!user) {
        throw new Error('User not found. Please setup first.');
    }
    return user;
};

const getUserWithMemberships = async (userId) => {
    const user = await User.findById(userId);
    if (!user) return null;

    const memberships = await Membership.find({ userId });
    return {
        user,
        joinedCommunities: memberships.map(m => m.communityId)
    };
};

module.exports = {
    suggestUsername,
    registerUser,
    loginUser,
    getUserWithMemberships
};
