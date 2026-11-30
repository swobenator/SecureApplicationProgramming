const express = require('express');
const {db} = require('../database/database');

const router = express.Router();

//Intentionally vunlnerable; exposes user info without requiring info

router.get('/', (req, res) =>{
    const sql = `Select * from users Order By user_id`;

    db.all(sql, [], (error, rows)=>{
        if(error){
            console.error('Error retrieving users:', error.message);
            return res.status(500).json({
                message:'Unable to retrieve users'
            })
        }
        return res.json(rows);
    });
})

module.exports = router;