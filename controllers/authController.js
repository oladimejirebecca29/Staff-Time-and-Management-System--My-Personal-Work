const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validateRegister } = require('../utils/validators');

// ADMIN ONLY: Register a new worker
exports.adminRegisterUser = async (req, res) => {
  try {
    // 1. Validate the input using the Joi utility
    const { error } = validateRegister(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const { surname, othername, phonenumber, email, password, role } = req.body;

    // 2. Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "User with this email already exists" });
    }

    // 3. Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 4. Create the new user
    const newUser = await User.create({
      surname,
      othername,
      phonenumber,
      email,
      password: hashedPassword,
      role: role || 'STAFF'
    });

    res.status(201).json({ 
      message: "Worker registered successfully by Admin", 
      user: {
        id: newUser._id,
        email: newUser.email,
        role: newUser.role
      } 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// SIGN IN (Generate JWT)
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Find user by email
    const user = await User.findOne({ email });
    
    // 2. Check if user exists and password matches
    if (user && (await bcrypt.compare(password, user.password))) {
      // 3. Generate JWT Token
      const token = jwt.sign(
        { id: user._id, role: user.role }, 
        process.env.JWT_SECRET, 
        { expiresIn: '30d' }
      );

      res.json({ 
        token, 
        user: {
          id: user._id,
          surname: user.surname,
          role: user.role
        } 
      });
    } else {
      res.status(401).json({ message: "Invalid email or password" });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};