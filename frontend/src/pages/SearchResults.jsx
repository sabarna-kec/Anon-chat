import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { Link, useSearchParams } from 'react-router-dom';
import PostCard from '../components/PostCard';

const SearchResults = () => {
    const [searchParams] = useSearchParams();
    const query = searchParams.get('q');
    const [posts, setPosts] = useState([]);
    const [communities, setCommunities] = useState([]);
    const [allCommunities, setAllCommunities] = useState([]);
    const [loading, setLoading] = useState(true);
    const { joinCommunity, joinedCommunities } = useAuth();

    useEffect(() => {
        if (query) {
            fetchResults();
        }
    }, [query]);

    const fetchResults = async () => {
        setLoading(true);
        try {
            const [postsRes, commsRes, allCommsRes] = await Promise.all([
                axios.get(`http://localhost:5000/api/posts/search?q=${query}`),
                axios.get(`http://localhost:5000/api/communities/search?q=${query}`),
                axios.get('http://localhost:5000/api/communities')
            ]);
            setPosts(postsRes.data);
            setCommunities(commsRes.data);
            setAllCommunities(allCommsRes.data);
        } catch (err) {
            console.error('Search error', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="loading">Searching for "{query}"...</div>;

    return (
        <div className="search-results-page">
            <header className="results-header">
                <h2>Search results for "{query}"</h2>
            </header>

            <section className="results-section">
                <h3>Communities</h3>
                <div className="communities-grid">
                    {communities.length === 0 ? (
                        <p className="no-results">No communities found.</p>
                    ) : (
                        communities.map(c => (
                            <div key={c.id} className="search-comm-card glass">
                                <Link to={`/c/${c.id}`} className="comm-info">
                                    <span className="comm-icon">#</span>
                                    <div>
                                        <span className="comm-name">{c.name}</span>
                                        <p className="comm-desc">{c.description}</p>
                                    </div>
                                </Link>
                                {!joinedCommunities.includes(c.id) && (
                                    <button
                                        className="btn-join-small"
                                        onClick={() => joinCommunity(c.id)}
                                    >
                                        Join
                                    </button>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </section>

            <section className="results-section">
                <h3>Posts</h3>
                <div className="feed-stream">
                    {posts.length === 0 ? (
                        <p className="no-results">No posts found.</p>
                    ) : (
                        posts.map(post => {
                            const community = allCommunities.find(c => c.id === post.communityId);
                            return (
                                <PostCard
                                    key={post._id}
                                    post={post}
                                    communityName={community?.name}
                                    onUpdate={fetchResults}
                                />
                            );
                        })
                    )}
                </div>
            </section>
        </div>
    );
};

export default SearchResults;
