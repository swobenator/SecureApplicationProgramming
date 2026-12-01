const express = require('express');
const {db} = require('../database/database');
const {requireAdmin} = require("../middleware/authMiddleware");

const router = express.Router();

//Only admins can access user information
router.get('/', requireAdmin, (req, res)=>{
    //Only retrieve the information needed.
    //Password hashes and email addresses are not included
    const sql = `Select user_id, display_name, role, created_at 
                from users Order By user_id`;
    
    db.all(sql, [], (error, rows)=>{
        if(error){
            console.error('Error retrieving users:', error.message);

            return res.status(500).json({
                message: 'Unable to retireve users.'
            });
        }
        return res.json(rows);
    }); 
});

module.exports = router;

