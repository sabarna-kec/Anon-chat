const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./mongoose');
const Community = require('../models/Community');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const User = require('../models/User');
const Membership = require('../models/Membership');

dotenv.config();

const seedData = async () => {
    try {
        await connectDB();

        console.log('Cleaning existing data...');
        await Community.deleteMany({});
        await Post.deleteMany({});
        await Comment.deleteMany({});
        await User.deleteMany({});
        await Membership.deleteMany({});

        console.log('Inserting User...');
        const adminUser = await User.create({ username: 'system_admin' });

        console.log('Inserting Communities...');
        const communities = await Community.insertMany([
            {
                id: 'anon-updates',
                name: 'Anonymous Updates',
                description: 'Official feature updates and module news.'
            },
            {
                id: 'dev-help',
                name: 'Developer Help',
                description: 'A place to ask coding questions and discuss architecture.'
            },
            {
                id: 'startup-ideas',
                name: 'Startup Ideas',
                description: 'Validate your next big idea anonymously.'
            },
            {
                id: 'confessions',
                name: 'Confessions',
                description: 'Speak your mind freely.'
            }
        ]);

        console.log('Inserting Posts...');
        const posts = await Post.insertMany([
            {
                communityId: 'anon-updates',
                title: 'Welcome to the new Anonymous Chat Module!',
                body: 'We have just launched the community-based discussion system. Enjoy your stay!',
                authorName: 'system_admin',
                authorId: adminUser._id,
                upvotes: 100
            },
            {
                communityId: 'dev-help',
                title: 'Best way to learn Rust in 2026?',
                body: 'I have been doing JS for years, looking to get into systems programming.',
                authorName: 'curious_crab_42',
                authorId: adminUser._id, // Using same admin for simplicity in mock
                upvotes: 15
            },
            {
                communityId: 'confessions',
                title: 'I actually like coding in PHP',
                body: 'Everyone hates on it, but modern PHP (Laravel) is actually really productive.',
                authorName: 'brave_lion_12',
                authorId: adminUser._id,
                upvotes: 120
            }
        ]);

        console.log('Inserting Comments...');
        const phpPost = posts.find(p => p.title.includes('PHP'));

        if (phpPost) {
            await Comment.insertMany([
                {
                    postId: phpPost._id,
                    body: 'You are not alone! Laravel is amazing.',
                    authorName: 'loyal_dog_88',
                    authorId: adminUser._id
                },
                {
                    postId: phpPost._id,
                    body: 'Blink twice if you are being held hostage.',
                    authorName: 'sarcastic_cat_00',
                    authorId: adminUser._id
                }
            ]);
        }

        console.log('Seed Data Inserted Successfully!');
        process.exit();
    } catch (error) {
        console.error('Error seeding data:', error);
        process.exit(1);
    }
};

seedData();
