const { uniqueNamesGenerator, adjectives, animals } = require('unique-names-generator');
const Alias = require('../models/Alias');

const getAlias = async (userId, communityId) => {
    let record = await Alias.findOne({ userId, communityId });
    if (!record) {
        const alias = uniqueNamesGenerator({
            dictionaries: [adjectives, animals],
            separator: '_',
            length: 2,
            style: 'lowerCase'
        }) + '_' + Math.floor(Math.random() * 100);

        record = await Alias.create({ userId, communityId, alias });
    }
    return record.alias;
};

module.exports = {
    getAlias
};
