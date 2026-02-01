import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';

const PostDetail = () => {
    const { postId } = useParams();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [commentBody, setCommentBody] = useState('');
    const [replyingTo, setReplyingTo] = useState(null);
    const [replyBody, setReplyBody] = useState('');
    const [postUpvoted, setPostUpvoted] = useState(false);
    const [upvotedComments, setUpvotedComments] = useState(new Set());
    const { user } = useAuth();

    useEffect(() => {
        fetchPostDetails();
    }, [postId]);

    const fetchPostDetails = async () => {
        try {
            const res = await axios.get(`http://localhost:5000/api/posts/details/${postId}`);
            setData(res.data);
        } catch (err) {
            console.error('Error fetching post details', err);
        } finally {
            setLoading(false);
        }
    };

    const handleUpvotePost = async () => {
        if (postUpvoted) return;
        try {
            await axios.post(`http://localhost:5000/api/posts/${postId}/upvote`);
            setPostUpvoted(true);
            fetchPostDetails();
        } catch (err) {
            console.error('Error upvoting post', err);
        }
    };

    const handleUpvoteComment = async (commentId) => {
        if (upvotedComments.has(commentId)) return;
        try {
            await axios.post(`http://localhost:5000/api/posts/comments/${commentId}/upvote`);
            setUpvotedComments(prev => new Set(prev).add(commentId));
            fetchPostDetails();
        } catch (err) {
            console.error('Error upvoting comment', err);
        }
    };

    const handleReportComment = async (commentId) => {
        if (!confirm('Report this comment for community review?')) return;
        try {
            await axios.post(`http://localhost:5000/api/posts/comments/${commentId}/report`);
            fetchPostDetails();
        } catch (err) {
            console.error('Error reporting comment', err);
        }
    };

    const handleAddComment = async (e, parentId = null) => {
        e.preventDefault();
        const body = parentId ? replyBody : commentBody;
        if (!body.trim() || !user) return;

        try {
            await axios.post(`http://localhost:5000/api/posts/${postId}/comments`, {
                body,
                userId: user._id,
                parentId
            });
            if (parentId) {
                setReplyBody('');
                setReplyingTo(null);
            } else {
                setCommentBody('');
            }
            fetchPostDetails();
        } catch (err) {
            console.error('Error adding comment', err);
        }
    };

    if (loading) return (
        <div className="loading-container">
            <div className="loader"></div>
            <p>Gathering the discussion...</p>
        </div>
    );

    if (!data) return (
        <div className="error-container glass">
            <h2>Post Not Found</h2>
            <p>The post you're looking for might have been removed or never existed.</p>
            <Link to="/" className="btn-primary">Back to Discovery</Link>
        </div>
    );

    const { post, comments } = data;

    // Build comment tree logic
    const topLevelComments = comments.filter(c => !c.parentId);
    const getReplies = (parentId) => comments.filter(c => c.parentId === parentId);

    return (
        <div className="post-detail-wrapper">
            <div className="detail-navigation">
                <Link to="/" className="back-btn">
                    <span className="icon">←</span> Back to Feed
                </Link>
            </div>

            <div className="detail-layout">
                <div className="detail-main">
                    <article className="full-post-container glass">
                        <header className="post-detail-header">
                            <div className="detail-meta">
                                <Link to={`/c/${post.communityId}`} className="detail-community">
                                    c/{post.communityId}
                                </Link>
                                <span className="separator">•</span>
                                <span className="detail-author">u/{post.authorName}</span>
                                <span className="separator">•</span>
                                <span className="detail-time">{formatDistanceToNow(new Date(post.createdAt))} ago</span>
                            </div>
                            <h1 className="detail-title">{post.title}</h1>
                        </header>

                        <div className="detail-content">
                            {post.body.split('\n').map((para, i) => para.trim() && <p key={i}>{para}</p>)}
                        </div>

                        <footer className="detail-actions">
                            <button
                                className={`interaction-btn upvote ${postUpvoted ? 'active' : ''}`}
                                onClick={handleUpvotePost}
                                disabled={postUpvoted}
                            >
                                <span className="icon">👍</span>
                                <span className="count">{post.upvotes || 0}</span>
                            </button>
                            <div className="interaction-btn comments">
                                <span className="icon">💬</span>
                                <span className="count">{post.commentCount || 0}</span>
                            </div>
                            <button className="interaction-btn share" onClick={() => {
                                navigator.clipboard.writeText(window.location.href);
                                alert('Link copied to clipboard!');
                            }}>
                                <span className="icon">🔗</span> Share
                            </button>
                        </footer>
                    </article>

                    <section className="comments-area">
                        <div className="comments-header">
                            <h3>Discussion</h3>
                            <span className="comment-stats">{comments.length} comments</span>
                        </div>

                        <div className="comment-composer glass">
                            {user ? (
                                <form onSubmit={(e) => handleAddComment(e)}>
                                    <textarea
                                        placeholder="What are your thoughts?"
                                        value={commentBody}
                                        onChange={(e) => setCommentBody(e.target.value)}
                                        required
                                    ></textarea>
                                    <div className="composer-footer">
                                        <div className="user-indicator">
                                            Commenting as <span className="username">u/{user.username}</span>
                                        </div>
                                        <button type="submit" className="btn-primary" disabled={!commentBody.trim()}>
                                            Submit Comment
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <div className="auth-prompt">
                                    <p>Join the conversation to share your thoughts.</p>
                                    <Link to="/setup" className="btn-secondary">Get Identified</Link>
                                </div>
                            )}
                        </div>

                        <div className="comments-tree">
                            {topLevelComments.length === 0 ? (
                                <div className="empty-comments">
                                    <div className="empty-icon">💬</div>
                                    <p>No comments yet. Start the conversation!</p>
                                </div>
                            ) : (
                                topLevelComments.map(comment => (
                                    <CommentNode
                                        key={comment._id}
                                        comment={comment}
                                        getReplies={getReplies}
                                        onUpvote={handleUpvoteComment}
                                        onReport={handleReportComment}
                                        onReply={handleAddComment}
                                        replyingTo={replyingTo}
                                        setReplyingTo={setReplyingTo}
                                        replyBody={replyBody}
                                        setReplyBody={setReplyBody}
                                        isUpvoted={upvotedComments.has(comment._id)}
                                        user={user}
                                    />
                                ))
                            )}
                        </div>
                    </section>
                </div>

                <aside className="detail-sidebar">
                    <div className="sidebar-widget glass">
                        <h3>Community Info</h3>
                        <div className="comm-preview">
                            <span className="comm-id">c/{post.communityId}</span>
                            <p className="comm-hint">Focusing on discussions within this space.</p>
                            <Link to={`/c/${post.communityId}`} className="btn-secondary full-width">
                                View Community
                            </Link>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
};

// Recursive Comment Component
const CommentNode = ({
    comment,
    getReplies,
    onUpvote,
    onReport,
    onReply,
    replyingTo,
    setReplyingTo,
    replyBody,
    setReplyBody,
    isUpvoted,
    user,
    depth = 0
}) => {
    const replies = getReplies(comment._id);

    return (
        <div className={`comment-thread-container depth-${depth}`}>
            <div className="comment-thread glass">
                <div className="comment-line"></div>
                <div className="comment-node">
                    <div className="comment-meta">
                        <span className="author">u/{comment.authorName}</span>
                        <span className="time">{formatDistanceToNow(new Date(comment.createdAt))} ago</span>
                        {comment.upvotes > 0 && <span className="comment-upvotes">+{comment.upvotes}</span>}
                    </div>
                    <div className="comment-text">
                        {comment.body}
                    </div>
                    <div className="comment-footer">
                        <button
                            className={`comment-action ${isUpvoted ? 'active' : ''}`}
                            onClick={() => onUpvote(comment._id)}
                        >
                            Upvote
                        </button>
                        <button
                            className="comment-action"
                            onClick={() => setReplyingTo(replyingTo === comment._id ? null : comment._id)}
                        >
                            Reply
                        </button>
                        <button className="comment-action" onClick={() => onReport(comment._id)}>Report</button>
                    </div>

                    {replyingTo === comment._id && (
                        <div className="reply-composer glass">
                            <textarea
                                autoFocus
                                placeholder={`Replying to u/${comment.authorName}...`}
                                value={replyBody}
                                onChange={(e) => setReplyBody(e.target.value)}
                            />
                            <div className="composer-footer">
                                <button className="btn-text" onClick={() => setReplyingTo(null)}>Cancel</button>
                                <button
                                    className="btn-primary-small"
                                    onClick={(e) => onReply(e, comment._id)}
                                    disabled={!replyBody.trim()}
                                >
                                    Post Reply
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {replies.length > 0 && (
                <div className="replies-list">
                    {replies.map(reply => (
                        <CommentNode
                            key={reply._id}
                            comment={reply}
                            getReplies={getReplies}
                            onUpvote={onUpvote}
                            onReport={onReport}
                            onReply={onReply}
                            replyingTo={replyingTo}
                            setReplyingTo={setReplyingTo}
                            replyBody={replyBody}
                            setReplyBody={setReplyBody}
                            isUpvoted={isUpvoted} // For simplification, we keep the set globally
                            user={user}
                            depth={depth + 1}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default PostDetail;
