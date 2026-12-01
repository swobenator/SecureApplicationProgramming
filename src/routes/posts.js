const express = require('express');
const {db} = require('../database/database');
const { requireAuth } = require('../middleware/authMiddleware')
const { logSecurityEvent } = require('../utils/securityLogger')

const router = express.Router();

//Retrieve all blog posts with an optional search parameter
router.get('/', (req, res)=>{
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

    if(search.length > 100){
        return res.status(400).json({
            message: 'Search parameter is too long'
        });
    }
    //use parameterised queries to prevent user input from being interperted as SQL code 
    const sql = ` Select posts.post_id, posts.title, posts.content, posts.created_at, posts.updated_at, 
    posts.user_id, users.display_name From posts Join users ON posts.user_id = users.user_id Where posts.title like ? OR posts.content
    Like ? Order By posts.created_at Desc`;

    const searchTerm = `%${search}%`;

    db.all(sql, [searchTerm, searchTerm], (error, rows) =>{
        if(error){
            console.error('Error retrieving posts:', error.message);

            return res.status(500).json({
                message:'unable to retrieve blog posts'
            });
        }
        return res.json(rows);
    });
}) ;



//Retreive a certain blog post by its id
router.get('/:postId', (req, res)=>{
    const postId = Number(req.params.postId);

    if(!Number.isSafeInteger(postId) || postId <= 0){
        return res.status(400).json({
            message: 'Invalid post ID.'
        });
    }
    const sql = `Select posts.*, users.display_name
                From posts Join users ON posts.user_id = users.user_id
                Where posts.post_id = ?`;

    db.get(sql, [postId], (error, post) => {
        if(error){
            console.error('Error retrieving post:', error.message);

            return res.status(500).json({
                message: "Unable to retrieve blog post"
            });
        }

        if(!post){
            return res.status(404).json({
                message: 'Blog post not found.'
            });
        }
        return res.json(post);
    })
});

router.post('/', requireAuth, (req, res) => {
    const title = typeof req.body.title === 'string'
        ? req.body.title.trim() : '';

    const content = typeof req.body.content === 'string'
        ? req.body.content.trim() : '';

    if (!title || !content) {
        return res.status(400).json({
            message: 'Title and content are required.'
        });
    }

    if (title.length > 150 || content.length > 10000) {
        return res.status(400).json({
            message: 'Title or content exceeds the allowed length.'
        });
    }

    //Get the user ID from the authenticated session
    const userId = req.session.user.user_id;

    const sql = `
        Insert Into posts (user_id, title, content)
        Values (?, ?, ?)
    `;

    db.run(sql, [userId, title, content], function (error) {
        if (error) {
            console.error('Error creating post:', error.message);
            logSecurityEvent(userId, 'POST_CREATE_REJECTED', 'REJECTED');
            return res.status(500).json({
                message: 'Unable to create blog post.'
            });
        }
        logSecurityEvent(userId, 'POST_CREATED', 'SUCCESS');
        return res.status(201).json({
            message: 'Blog post created successfully.',
            post_id: this.lastID
        });
    });
});

//Edit an existing blog post
router.put('/:postId', requireAuth, (req, res) => {
    const postId = Number(req.params.postId);

    const title = typeof req.body.title === 'string'
        ? req.body.title.trim()
        : '';

    const content = typeof req.body.content === 'string'
        ? req.body.content.trim()
        : '';

    if (!Number.isSafeInteger(postId) || postId <= 0) {
        return res.status(400).json({
            message: 'Invalid post Id.'
        });
    }

    if (!title || !content) {
        return res.status(400).json({
            message: 'Both a title and content are required.'
        });
    }

    if (title.length > 150 || content.length > 10000) {
        return res.status(400).json({
            message: 'Title or content exceeds the allowed length'
        });
    }

    const userId = req.session.user.user_id;

    db.get(
        'Select user_id From posts Where post_id = ?',
        [postId],
        (error, post) => {
            if (error) {
                console.error('Error checking post ownership:', error.message);
                return res.status(500).json({
                    message: 'Unable to update blog post.'
                });
            }

            if (!post) {
                return res.status(404).json({
                    message: 'Blog post not found.'
                });
            }

            if (post.user_id !== userId) {
                logSecurityEvent(userId, 'POST_UPDATE_DENIED', 'REJECTED');
                return res.status(403).json({
                    message: 'You can only edit your own blog posts'
                });
            }

            const sql = `
                Update posts
                Set title = ?, content = ?, updated_at = CURRENT_TIMESTAMP
                Where post_id = ? AND user_id = ?
            `;

            db.run(sql, [title, content, postId, userId], function (error) {
                if (error) {
                    console.error('Error updating post:', error.message);

                    return res.status(500).json({
                        message: 'Unable to update blog post.'
                    });
                }
                logSecurityEvent(userId, 'POST_UPDATED', 'SUCCESS');
                return res.json({
                    message: 'Blog post updated successfully.'
                });
            });
        }
    );
});



// Delete a blog post
router.delete('/:postId', requireAuth, (req, res) => {
    const postId = Number(req.params.postId);

    if (!Number.isSafeInteger(postId) || postId <= 0) {
        return res.status(400).json({
            message: 'Invalid post ID.'
        });
    }
    const user = req.session.user;

    db.get(
        'Select user_id From posts Where post_id = ?',
        [postId],
        (error, post) => {
            if (error) {
                console.error('Error checking post:', error.message);
                return res.status(500).json({
                    message: 'Unable to delete blog post.'
                });
            }
            if (!post) {
                return res.status(404).json({
                    message: 'Blog post not found.'
                });
            }

            //only the author or an admin can delete the post
            if (post.user_id !== user.user_id && user.role !== 'admin') {
                logSecurityEvent(user.user_id, 'POST_DELETE_DENIED', 'REJECTED');
                return res.status(403).json({
                    message: 'You do not have permission to delete this post'
                });
            }
            db.run(
                'Delete From posts Where post_id = ?',
                [postId],
                function (error) {
                    if (error) {
                        console.error('Error deleting post:', error.message);

                        return res.status(500).json({
                            message: 'Unable to delete blog post.'
                        });
                    }
                    logSecurityEvent(user.user_id, 'POST_DELETED', 'SUCCESS');
                    return res.json({
                        message: 'Blog post was deleted successfully'
                    });
                }
            );
        }
    );
});

module.exports = router;