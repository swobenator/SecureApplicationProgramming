const {logSecurityEvent} = require('../utils/securityLogger');

//check if the user is logged in
function requireAuth(req, res, next){
    if(!req.session.user){
        logSecurityEvent(null, 'UNAUTHENTICATED_ACCESS', 'REJECTED');
        return res.status(401).json({
            message: 'You must be logged in to access this resource'
        });
    }
    next();
}

//check if the user is logged in as an admin
function requireAdmin(req,res,next){
    if(!req.session.user){
        logSecurityEvent(req.session.user.user_id,'UNAUTHORISED_ACTION_DENIED','REJECTED');
        return res.status(401).json({
            message: "You do not have permission to perform this action"
        });
    }
    if (req.session.user.role !== 'admin'){
        logSecurityEvent(req.session.user.user_id,'ADMIN_ACCESS_DENIED','REJECTED');
        return res.status(403).json({
            message: 'You do not have permission to perform this action'
        });
    }
    next();
}

module.exports = {requireAuth, requireAdmin};
