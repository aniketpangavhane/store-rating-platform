const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models'); // Import the User model we defined earlier
require('dotenv').config();

// Helper: Password Validation Regex
// ^ start, (?=.*[A-Z]) at least 1 upper, (?=.*[!@#$%^&*]) at least 1 special, .{8,16} length 8-16
const validatePassword = (password) => {
    const regex = /^(?=.*[A-Z])(?=.*[!@#$%^&*])[a-zA-Z0-9!@#$%^&*]{8,16}$/;
    return regex.test(password);
};

exports.signup = async (req, res) => {
    try {
        const { name, email, password, address, role } = req.body;

        // 1. Validate Password Constraints strictly
        if (!validatePassword(password)) {
            return res.status(400).json({
                message: "Password must be 8-16 chars, include 1 uppercase & 1 special character."
            });
        }

        // 2. Validate Name Length (Min 20 chars as per requirement)
        if (name.length < 20 || name.length > 60) {
            return res.status(400).json({ 
                message: "Name must be between 20 and 60 characters." 
            });
        }

        // 3. Check if user exists
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ message: "Email already in use." });
        }

        // 4. Hash Password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 5. Create User
        // Note: For security, 'role' should usually be restricted, but for this task 
        // we might allow it or default to 'USER' if not provided.
        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            address,
            role: role || 'USER' 
        });

        res.status(201).json({ message: "User registered successfully!" });

    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Find User
        const user = await User.findOne({ where: { email } });
        if (!user) return res.status(404).json({ message: "User not found." });

        // 2. Check Password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Invalid credentials." });

        // 3. Generate JWT Token
        // payload includes id and role so frontend knows what to show
        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET, 
            { expiresIn: '1d' }
        );

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};

exports.updatePassword = async (req, res) => {
  try {

    const { oldPassword, newPassword } = req.body;

    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    // ✅ Check old password
    const match = await bcrypt.compare(
      oldPassword,
      user.password
    );

    if (!match) {
      return res.status(400).json({
        message: "Old password incorrect"
      });
    }

    // ✅ Validate new password strength
    const strongPassword =
      /^(?=.*[A-Z])(?=.*[!@#$%^&*]).{8,16}$/;

    if (!strongPassword.test(newPassword)) {
      return res.status(400).json({
        message:
          "Password must be 8–16 chars with uppercase & special char"
      });
    }

    // ✅ Hash new password
    const hashed = await bcrypt.hash(newPassword, 10);

    user.password = hashed;
    await user.save();

    res.json({
      message: "Password updated successfully"
    });

  } catch (error) {

    res.status(500).json({
      message: "Error updating password"
    });

  }
};
