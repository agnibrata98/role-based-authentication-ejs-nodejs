const hashedPassword = require ('../../helper/HashPassword');
const jwt = require ('jsonwebtoken');
const bcrypt = require ('bcryptjs');
const UserModel = require ('../../models/user.model');

class AuthController {
  async getHomePage (req, res) {
    try {
      res.render ('index', {
        title: 'Home Page',
      });
    } catch (error) {
      console.log (error);
    }
  }

  async checkAuth (req, res, next) {
    if (req.user) {
      next ();
    } else {
      return res.redirect ('/login');
    }
  }

  async getRegisterPage (req, res) {
    try {
      res.render ('register', {
        title: 'Register',
        errorMessage: req.flash ('error'),
      });
    } catch (error) {
      console.log (error);
    }
  }

  async registerUser (req, res) {
    try {
      const {name, email, phone, password} = req.body;
      // Perform registration logic here

      if (!name || !email || !phone || !password) {
        // Handle missing fields
        req.flash ('error', 'All fields are required.');
        return res.redirect ('/register');
      }
      const existingUser = await UserModel.findOne ({email});
      if (existingUser) {
        req.flash ('error', 'User already exists.');
        return res.redirect ('/register');
      }

      const hashedUserPassword = await hashedPassword (password);

      const newUser = new UserModel ({
        name,
        email,
        phone,
        password: hashedUserPassword,
      });
      const savedUser = await newUser.save ();

      if (savedUser && savedUser._id) {
        req.flash ('success', 'Registration successful. Please log in.');
        res.redirect ('/login');
      } else {
        req.flash ('error', 'Registration failed. Please try again.');
        res.redirect ('/register');
      }
    } catch (error) {
      console.log (error);
      req.flash ('error', 'An error occurred. Please try again.');
      res.redirect ('/register');
    }
  }

  async getLoginPage (req, res) {
    try {
      res.render ('login', {
        title: 'Login',
        errorMessage: req.flash ('error'),
        successMessage: req.flash ('success'),
      });
    } catch (error) {
      console.log (error);
    }
  }

  async loginUser (req, res) {
    try {
      const {email, password, rememberMe} = req.body;

      // Validate input
      if (!email || !password) {
        console.log ('All fields are required');
        req.flash ('error', 'All fields are required.');
        return res.redirect ('/login');
      }

      const user = await UserModel.findOne ({email});
      // console.log('user',user);
      // console.log(req.body);

      // comparing passwords
      const isMatchPassword = await bcrypt.compare (password, user.password);
      if (user && isMatchPassword) {
        const token = jwt.sign (
          {
            id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            password: user.password,
            role: user.role,
          },
          process.env.JWT_SECRET,
          {expiresIn: rememberMe ? '30d' : '1h'}
        );
        // console.log(user, "user");

        // Set cookie for remember me
        // if (rememberMe) {
        //   res.cookie ('rememberMe', JSON.stringify ({email, password}), {
        //     httpOnly: false, // must be false so frontend JS can read it
        //     maxAge: 30 * 24 * 60 * 60 * 1000,
        //   });
        // }

        // Setting cookie for authentication
        if (token) {
          res.cookie ('userToken', token, {
            httpOnly: true,
            secure: false,
            sameSite: 'Strict', // CSRF protection
            path: '/', // Set the path for the cookie
            maxAge: rememberMe ? 30 * 24 * 60 * 60 * 1000 : 3600000, // 30 days if remember me checked, else 1 hour
          });
          req.flash ('success', 'Login successful.');

          // Redirect based on user role
          if (user.role === 'admin') {
            return res.redirect ('/admin-dashboard');
          }
          return res.redirect ('/user-dashboard');
        }
      } else {
        req.flash ('error', 'Invalid email or password.');
        return res.redirect ('/login');
      }
    } catch (error) {
      console.log (error);
      req.flash ('error', 'An error occurred. Please try again.');
      return res.redirect ('/login');
    }
  }

  async getUserDashboardPage (req, res) {
    try {
      res.render ('user-dashboard', {
        title: 'User Dashboard',
        data: req.user,
        successMessage: req.flash ('success'),
      });
      //   console.log (req.user);
    } catch (error) {
      console.log (error);
    }
  }

  async getAdminDashboardPage (req, res) {
    try {
        res.render ('admin-dashboard', {
        title: 'Admin Dashboard',
        data: req.user,
        successMessage: req.flash ('success'),
      });
    } catch (error) {
      console.log (error);
    }
  }

  async logoutUser (req, res) {
    res.clearCookie ('userToken');
    res.redirect ('/login');
  }
}

module.exports = new AuthController ();
