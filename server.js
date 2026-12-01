const express = require("express");
const path = require("path");
require('dotenv').config();

const session = require('express-session');
const { initializeDatabase } = require('./src/database/database');
const authRoutes = require('./src/routes/auth');
const postsRoutes = require('./src/routes/posts');
const usersRoutes = require('./src/routes/users');

const securityLogRoutes = require('./src/routes/securityLogs');


const app = express();
const PORT = process.env.PORT || 3000;

//parse the incoming request data
app.use(express.urlencoded({extended:false}));
app.use(express.json());

//Configure sessions to keep track of authenticated users 
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    //the session cookie expires after one hour
    cookie:{
        maxAge: 60*60*1000
    }
}))

app.use('/api/auth', authRoutes);
app.use('/api/posts', postsRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/security-logs', securityLogRoutes);

app.use(express.static(path.join(__dirname, 'public')));


app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        message: 'SecureBlog server is running'
    })
})

//Initialise the database before starting the server
async function startServer() {
    try {
        await initializeDatabase();
        app.listen(PORT, () => {
            console.log(`SecureBlog running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Failed to initialise database:', error.message);
        process.exit(1);
    }
}

startServer();