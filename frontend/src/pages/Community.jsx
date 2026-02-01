import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import PostCard from '../components/PostCard';

const Community = () => {
    const { communityId } = useParams();
    const [posts, setPosts] = useState([]);
    const [community, setCommunity] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const { joinedCommunities, joinCommunity, leaveCommunity, user } = useAuth();

    const [newPost, setNewPost] = useState({ title: '', body: '' });

    useEffect(() => {
        fetchCommunityData();
    }, [communityId]);

    const fetchCommunityData = async () => {
        try {
            const [postsRes, communitiesRes] = await Promise.all([
                axios.get(`http://localhost:5000/api/posts/community/${communityId}`),
                axios.get('http://localhost:5000/api/communities')
            ]);
            setPosts(postsRes.data);
            const current = communitiesRes.data.find(c => c.id === communityId);
            setCommunity(current);
        } catch (err) {
            console.error('Error fetching community data', err);
        } finally {
            setLoading(false);
        }
    };

    const handleJoin = async () => {
        await joinCommunity(communityId);
    };

    const handleLeave = async () => {
        if (communityId === 'anon-updates') return;
        if (window.confirm(`Are you sure you want to leave ${community?.name || communityId}?`)) {
            await leaveCommunity(communityId);
        }
    };

    const handleCreatePost = async (e) => {
        e.preventDefault();
        if (!newPost.title || !newPost.body) return;

        try {
            // For MVP, we use the REST endpoint to create even though WS is supported.
            // Actually, since we want real-time, the implementation usually sends via WS.
            // But let's use a simple POST request for ease of response handling here.
            // Assuming we have a POST /api/posts route (which we need to add/ensure).

            // Let's assume the WebSocket will broadcast it and we'll receive it.
            // For now, let's just use the service logic via WS if possible or REST.
            // I'll add a REST endpoint for POST /api/posts in the backend if it's missing.

            const payload = {
                ...newPost,
                communityId,
                userId: user._id
            };

            await axios.post('http://localhost:5000/api/posts', payload);
            setNewPost({ title: '', body: '' });
            setShowCreateModal(false);
            fetchCommunityData(); // Refresh list
        } catch (err) {
            console.error('Error creating post', err);
        }
    };

    const isJoined = joinedCommunities.includes(communityId);

    if (loading) return <div className="loading">Loading community...</div>;
    if (!community) return <div className="error">Community not found</div>;

    return (
        <div className="community-page">
            <div className="community-banner">
                <div className="banner-content">
                    <h1>{community.name}</h1>
                    <div className="community-meta-pill">
                        <span className="member-count">{community.memberCount || 0} members joined</span>
                    </div>
                    <p>{community.description}</p>
                    <div className="banner-actions">
                        {isJoined ? (
                            <div className="joined-actions">
                                <button className="btn-primary" onClick={() => setShowCreateModal(true)}>
                                    + Create Post
                                </button>
                                <button
                                    className="btn-secondary"
                                    onClick={handleLeave}
                                    disabled={communityId === 'anon-updates'}
                                    title={communityId === 'anon-updates' ? 'Default community cannot be left' : ''}
                                >
                                    Joined
                                </button>
                            </div>
                        ) : (
                            <button className="btn-join-large" onClick={handleJoin}>
                                Join Community
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className="community-feed">
                {posts.length === 0 ? (
                    <div className="empty-feed">
                        <p>No posts yet. Be the first to share something!</p>
                    </div>
                ) : (
                    posts.map(post => (
                        <PostCard
                            key={post._id}
                            post={post}
                            communityName={community?.name}
                            onUpdate={fetchCommunityData}
                        />
                    ))
                )}
            </div>

            {showCreateModal && (
                <div className="modal-overlay">
                    <div className="modal-content glass">
                        <h2>Create Post in {community.name}</h2>
                        <form onSubmit={handleCreatePost}>
                            <input
                                type="text"
                                placeholder="Post Title"
                                value={newPost.title}
                                onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                                required
                            />
                            <textarea
                                placeholder="What's on your mind?"
                                value={newPost.body}
                                onChange={(e) => setNewPost({ ...newPost, body: e.target.value })}
                                required
                            ></textarea>
                            <div className="modal-buttons">
                                <button type="button" className="btn-text" onClick={() => setShowCreateModal(false)}>Cancel</button>
                                <button type="submit" className="btn-primary">Post</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Community;
