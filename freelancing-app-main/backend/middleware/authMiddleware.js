const jwt = require("jsonwebtoken");

function userMiddleware(req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({
             message: "No token provided"
            });
        }

        const token = authHeader;
        const words = token.split(" ");
        const jwtToken = words[1];

        const decodedValue = jwt.verify(jwtToken, process.env.JWT_SECRET);
        req.user = decodedValue;

        next();

    } catch (err) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
}

module.exports = userMiddleware;