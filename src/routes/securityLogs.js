const express = require('express');
const {db} = require('../database/database');
const {requireAdmin} = require('../middleware/authMiddleware')

const router = express.Router();

//Allow admins to review recent seccurity events
router.get('/', requireAdmin, (req, res) => {
    const sql = `Select log_id, user_id, event_type, outcome, created_at
                 From security_logs Order By log_id Desc Limit 100`;
    
    db.all(sql, [], (error, rows) =>{
        if (error){
            console.error('Error retrieving security logs', error.message);
            return res.status(500).json({
                message: 'Unable to retrieve security logs'
            });
        }
        return res.json(rows);
    })
});

module.exports = router;
