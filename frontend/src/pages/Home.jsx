import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import PostCard from '../components/PostCard';

const Home = () => {
    const [posts, setPosts] = useState([]);
    const [communities, setCommunities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('latest');
    const { joinedCommunities, joinCommunity } = useAuth();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [postsRes, communitiesRes] = await Promise.all([
                axios.get('http://localhost:5000/api/posts/discovery'),
                axios.get('http://localhost:5000/api/communities')
            ]);
            setPosts(postsRes.data);
            setCommunities(communitiesRes.data);
        } catch (err) {
            console.error('Error fetching discovery feed', err);
        } finally {
            setLoading(false);
        }
    };

    const handleJoin = async (e, communityId) => {
        e.preventDefault();
        e.stopPropagation();
        await joinCommunity(communityId);
    };

    const filteredPosts = () => {
        let sorted = [...posts];
        if (filter === 'latest') {
            return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        } else if (filter === 'popular') {
            return sorted.sort((a, b) => (b.upvotes || 0) - (a.upvotes || 0));
        }
        return sorted;
    };

    if (loading) return (
        <div className="discovery-loading">
            <div className="shimmer-card"></div>
            <div className="shimmer-card"></div>
            <div className="shimmer-card"></div>
        </div>
    );

    return (
        <div className="discovery-container">
            <div className="discovery-header">
                <div className="discovery-tabs glass">
                    <button
                        className={`tab-btn ${filter === 'latest' ? 'active' : ''}`}
                        onClick={() => setFilter('latest')}
                    >
                        Latest
                    </button>
                    <button
                        className={`tab-btn ${filter === 'popular' ? 'active' : ''}`}
                        onClick={() => setFilter('popular')}
                    >
                        Popular
                    </button>
                    <button
                        className="tab-btn"
                        onClick={() => setFilter('unanswered')}
                    >
                        Unanswered
                    </button>
                </div>
            </div>

            <div className="discovery-main">
                <div className="feed-stream">
                    {filteredPosts().map(post => {
                        const community = communities.find(c => c.id === post.communityId);
                        return (
                            <PostCard
                                key={post._id}
                                post={post}
                                communityName={community?.name}
                                onUpdate={fetchData}
                            />
                        );
                    })}
                </div>

                <aside className="discovery-sidebar">
                    <div className="sidebar-widget glass">
                        <h3>Trending Communities</h3>
                        <div className="trending-list">
                            {[...communities]
                                .sort((a, b) => (b.memberCount || 0) - (a.memberCount || 0))
                                .slice(0, 3)
                                .map(c => (
                                    <Link key={c.id} to={`/c/${c.id}`} className="trending-item">
                                        <div className="trending-icon">#</div>
                                        <div className="trending-info">
                                            <span className="t-name">{c.name}</span>
                                            <span className="t-stats">{c.memberCount || 0} members</span>
                                        </div>
                                    </Link>
                                ))}
                        </div>
                    </div>

                    <div className="sidebar-widget glass">
                        <h3>Module Updates</h3>
                        <p className="update-text">New: Threaded replies are now live! Stay anonymous and keep the conversation going.</p>
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default Home;
