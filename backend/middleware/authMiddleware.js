const jwt = require('jsonwebtoken');
require('dotenv').config();


const verifyToken = (req, res, next) => {
    const token = req.header('Authorization');
    if (!token) return res.status(401).json({ message: "Access Denied. No token provided." });

    try {
      
        const tokenString = token.startsWith('Bearer ') ? token.slice(7, token.length) : token;
        
        const verified = jwt.verify(tokenString, process.env.JWT_SECRET);
        req.user = verified; 
        next();
    } catch (error) {
        res.status(400).json({ message: "Invalid Token" });
    }
};


const checkRole = (roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ 
                message: "Access Forbidden: You do not have the required role." 
            });
        }
        next();
    };
};

module.exports = { verifyToken, checkRole };