const jwt = require("jsonwebtoken")
const RoleCheck = (req, res, next) => {
    if (req.cookies && req.cookies.userToken) {
        jwt.verify(req.cookies.userToken,  process.env.JWT_SECRET || "your_jwt_secret_key", (err, data) => {
            req.user = data
            // console.log(data, "data from middleware");
            if (data.role !== 'user' && data.role !== 'admin') {
                return res.redirect('/login');
            }
            if (data.role === 'user' && req.path === '/admin-dashboard') {
                return res.redirect('/user-dashboard');
            }

            if (data.role === 'admin' && req.path === '/user-dashboard') {
                return res.redirect('/admin-dashboard');
            }

            next()
        })
    } else {
        next()
    }
}

module.exports = RoleCheck;