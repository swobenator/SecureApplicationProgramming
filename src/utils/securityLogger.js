const {db} = require('../database/database');

//Record a security related event in the database
function logSecurityEvent(userId, eventType, outcome){
    const sql = `Insert Into security_logs (user_id, event_type, outcome)
                 Values(?, ?, ?)`;
    
    db.run(sql, [userId ?? null, eventType, outcome], (error) =>{
        if(error){
            console.error('Security logging error:', error.message);
        }
    });
}

module.exports = {logSecurityEvent};