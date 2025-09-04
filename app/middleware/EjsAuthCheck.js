const jwt = require("jsonwebtoken")
const Auth = (req, res, next) => {
    if (req.cookies && req.cookies.userToken) {
        jwt.verify(req.cookies.userToken,  process.env.JWT_SECRET || "your_jwt_secret_key", (err, data) => {
            req.user = data
            // console.log(data, "data from middleware");
            next()
        })
    } else {
        next()
    }
}

module.exports = Auth;