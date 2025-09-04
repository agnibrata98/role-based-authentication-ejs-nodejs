const express = require('express');
const authController = require('../../controllers/ejs/auth.controller');
const Auth = require('../../middleware/EjsAuthCheck');
const RoleCheck = require('../../middleware/EjsRoleCheck');
const UserOnly = require('../../middleware/UserOnly');
const AdminOnly = require('../../middleware/AdminOnly');
const router = express.Router();


router.get('/', authController.getHomePage);

// get route for register page
router.get('/register', authController.getRegisterPage);

// post route for register page
router.post('/sign-up/create', authController.registerUser);

// get route for login page
router.get('/login', authController.getLoginPage);

// post route for user login page
router.post('/login/authenticate', authController.loginUser);

// get route for user dashboard page
router.get('/user-dashboard', Auth, UserOnly, authController.checkAuth, authController.getUserDashboardPage);

// get route for admin dashboard page
router.get('/admin-dashboard', Auth, AdminOnly, authController.checkAuth, authController.getAdminDashboardPage);

// get route for user logout
router.get('/logout', authController.logoutUser);

// get route for admin logout
router.get('/admin/logout', authController.logoutAdmin);

module.exports = router;