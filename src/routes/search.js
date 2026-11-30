const express = require("express")
const {db} = require('../database/database')

const router = express.Router();

router.get('/', (req, res) =>{
    const searchTerm = typeof req.query.q === 'string' ? req.query.q.trim() : '';

    if(searchTerm.length > 100){
        return res.status(400).send('Search term is too long')
    }

    //Retrieve all posts using paramaretised sql query
    db.all(
        `Select posts.post_id, posts.title, posts.content, posts.created_at, users.display_name
        From posts Join users ON posts.user_id = users.user_id
        Where posts.title Like ? Or posts.content Like ? order by posts.created_at Desc`,
        [`%${searchTerm}`, `%${searchTerm}`],
        (error, rows) =>{
            if(error){
                console.error('Search error:', error.message);

                return res.status(500).send('Unable to search posts');
            }

            //HTML-encode database content to prevent it from being interperted as HTML.
            //Based this on OWASP guidance for output encoding in HTML contexts
            //Reference- OWASP Cross Site Sripting Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html
            function escapeHtml(value){
                return String(value).replace(/[&<>"']/g, char => ({
                    '&': '&amp',
                    '<': '&lt;',
                    '>': '&gt;',
                    '"': '&quot;',
                    "'": '&#39;'
                })[char]);
            }

            const resultsHtml = rows.map(post => `
                <article class="card mb-3">
                    <div class="card-body">
                        <h3>${escapeHtml(post.title)}<h3>
                        <p>${escapeHtml(post.content)}</p>
                        <small>Posted by ${escapeHtml(post.display_name)}</small>
                    </div>
                </article>`).join('');
            
            //Intentionally vulnerable- searchTerm is reflected without HTML encoding
            res.type('html').send(`
                <!DOCTYPE html>
                <html lang="en">
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Search Results - SecureBlog</title>
                    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
                </head>
                <body>
                    <nav class="navbar navbar-dark bg-dark">
                        <div class="container">
                            <a class="navbar-brand" href="/">SecureBlog</a>
                        </div>
                    </nav>
                    <main class="container mt-5">
                        <h2>Search results for: ${searchTerm}</h2>
                        ${resultsHtml || '<p>No matching posts found.</p>'}
                        <a href="/" class="btn btn-secondary">Back to Home</a>
                    </main>
                </body>
                </html>
            `);
        }     
        );
});

module.exports = router;