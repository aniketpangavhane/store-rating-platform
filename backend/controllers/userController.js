const bcrypt = require('bcryptjs');
const { User, Store, Rating } = require('../models');
const { Op } = require('sequelize');


// ================= CREATE USER =================
exports.createUser = async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: "Email already exists" });
    }

    // ✅ VALIDATIONS
    if (name.length < 20 || name.length > 60) {
      return res.status(400).json({
        message: "Name must be 20–60 characters"
      });
    }

    const strongPassword =
      /^(?=.*[A-Z])(?=.*[!@#$%^&*]).{8,}$/;

    if (!strongPassword.test(password)) {
      return res.status(400).json({
        message:
          "Password must contain 8 chars, uppercase & special char"
      });
    }

    const hashed = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name,
      email,
      password: hashed,
      address,
      role
    });

    res.status(201).json({
      message: "User created successfully",
      user: newUser
    });

  } catch (error) {
    res.status(500).json({ message: "Error creating user" });
  }
};


// ================= SEARCH USERS =================
exports.searchUsers = async (req, res) => {
  try {
    const { name, email, role } = req.query;

    const users = await User.findAll({
      where: {
        ...(name && { name: { [Op.iLike]: `%${name}%` } }),
        ...(email && { email: { [Op.iLike]: `%${email}%` } }),
        ...(role && { role })
      },
      attributes: { exclude: ['password'] }
    });

    res.json(users);

  } catch (error) {
    res.status(500).json({ message: "Error searching users" });
  }
};


// ================= GET ALL USERS =================
exports.getAllUsers = async (req, res) => {
  try {

    const { search, sort } = req.query;

    // ================= SEARCH FILTER =================
    let whereClause = {};

   if (search) {
  whereClause = {
    [Op.or]: [
      { name: { [Op.iLike]: `%${search}%` } },
      { email: { [Op.iLike]: `%${search}%` } },
      { address: { [Op.iLike]: `%${search}%` } },

      // FIX → ENUM search handled properly
      {
        role: {
          [Op.in]: ['ADMIN', 'USER', 'STORE_OWNER'].filter(r =>
            r.toLowerCase().includes(search.toLowerCase())
          )
        }
      }
    ]
  };
}


    // ================= SORTING =================
    let order = [['name', 'ASC']];

    if (sort === 'email') {
      order = [['email', 'ASC']];
    }

    if (sort === 'role') {
      order = [['role', 'ASC']];
    }

    // ================= FETCH =================
    const users = await User.findAll({
      where: whereClause,
      order,
      attributes: { exclude: ['password'] }
    });

    res.status(200).json(users);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error fetching users"
    });
  }
};



// ================= UPDATE USER =================
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, address, role } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    await user.update({
      name,
      email,
      address,
      role
    });

    res.json({
      message: "User updated successfully",
      user
    });

  } catch (error) {
    res.status(500).json({
      message: "Error updating user"
    });
  }
};


// ================= DELETE USER =================
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    await user.destroy();

    res.json({
      message: "User deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: "Error deleting user"
    });
  }
};


// ================= ADMIN DASHBOARD =================
exports.getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.count();
    const totalStores = await Store.count();
    const totalRatings = await Rating.count();

    res.status(200).json({
      totalUsers,
      totalStores,
      totalRatings
    });

  } catch (error) {
    res.status(500).json({
      message: "Error fetching dashboard stats",
      error: error.message
    });
  }
};
