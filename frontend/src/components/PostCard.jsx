import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

const PostCard = ({ post, communityName, onUpdate }) => {
    const { joinedCommunities, joinCommunity, leaveCommunity } = useAuth();
    const [upvoted, setUpvoted] = useState(false);
    const [showMenu, setShowMenu] = useState(false);

    const isJoined = joinedCommunities.includes(post.communityId);

    const handleUpvote = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (upvoted) return;

        try {
            await axios.post(`http://localhost:5000/api/posts/${post._id}/upvote`);
            setUpvoted(true);
            if (onUpdate) onUpdate();
        } catch (err) {
            console.error('Error upvoting', err);
        }
    };

    const handleJoin = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        await joinCommunity(post.communityId);
    };

    const handleLeave = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!confirm(`Are you sure you want to leave c/${communityName || post.communityId}?`)) return;
        await leaveCommunity(post.communityId);
        setShowMenu(false);
    };

    const handleReport = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!confirm('Are you sure you want to report this post?')) return;

        try {
            await axios.post(`http://localhost:5000/api/posts/${post._id}/report`);
            if (onUpdate) onUpdate();
        } catch (err) {
            console.error('Error reporting', err);
        }
    };

    return (
        <div className="post-card glass">
            <div className="post-header-stack">
                <div className="post-header-top">
                    <div className="community-branding">
                        <Link to={`/c/${post.communityId}`} className="post-community-link">
                            c/{communityName || post.communityId}
                        </Link>
                        {!isJoined && (
                            <button className="join-btn-small" onClick={handleJoin}>
                                Join
                            </button>
                        )}
                    </div>
                    <div className="post-more">
                        <button className="btn-icon" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowMenu(!showMenu); }}>
                            ⋮
                        </button>
                        {showMenu && (
                            <div className="post-menu glass">
                                <button onClick={handleReport} className="menu-item report">Report</button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="post-meta">
                    <span className="author">u/{post.authorName}</span>
                    <span className="dot">•</span>
                    <span className="time">{formatDistanceToNow(new Date(post.createdAt))} ago</span>
                </div>
            </div>

            <Link to={`/p/${post._id}`} className="post-content-link">
                <h3 className="post-title">{post.title}</h3>
                <p className="post-body-preview">{post.body.length > 150 ? post.body.substring(0, 150) + '...' : post.body}</p>
            </Link>

            <div className="post-footer">
                <button
                    className={`interaction-btn upvote ${upvoted ? 'active' : ''}`}
                    onClick={handleUpvote}
                    disabled={upvoted}
                >
                    👍 <span className="count">{post.upvotes || 0}</span>
                </button>
                <Link to={`/p/${post._id}`} className="interaction-btn comments">
                    💬 <span className="count">{post.commentCount || 0}</span>
                </Link>
            </div>
        </div>
    );
};

export default PostCard;
