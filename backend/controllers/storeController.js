const { Store, User, Rating } = require('../models');
const { Op } = require('sequelize');


// ================= CREATE STORE =================
exports.createStore = async (req, res) => {
  try {
    const { name, email, address, ownerId } = req.body;

    const existingStore = await Store.findOne({ where: { email } });
    if (existingStore) {
      return res.status(400).json({
        message: "Store with this email already exists."
      });
    }

    const newStore = await Store.create({
      name,
      email,
      address,
      ownerId: ownerId || null
    });

    res.status(201).json({
      message: "Store created successfully!",
      store: newStore
    });

  } catch (error) {
    res.status(500).json({
      message: "Error creating store",
      error: error.message
    });
  }
};


exports.getAllStores = async (req, res) => {
  try {
    const { search, sort } = req.query;
    const userId = req.user ? req.user.id : null;

    let whereClause = {};

    if (search) {
      whereClause = {
        [Op.or]: [
          { name: { [Op.iLike]: `%${search}%` } },
          { email: { [Op.iLike]: `%${search}%` } },
          { address: { [Op.iLike]: `%${search}%` } }
        ]
      };
    }

    // SORTING
    let order = [['name', 'ASC']];

    if (sort === 'name_desc') {
      order = [['name', 'DESC']];
    }

    if (sort === 'createdAt_desc') {
      order = [['createdAt', 'DESC']];
    }

    const stores = await Store.findAll({
      where: whereClause,
      order,
      include: [
        {
          model: Rating,
          attributes: ['value']
        }
      ]
    });

    // ✅ CALCULATE AVG + USER RATING
    const formatted = stores.map(store => {
      const s = store.toJSON();

      let avg = 0;

      if (s.Ratings.length > 0) {
        avg =
          s.Ratings.reduce((a, b) => a + b.value, 0) /
          s.Ratings.length;
      }

      let myRating = null;

      if (userId) {
        const r = s.Ratings.find(r => r.userId === userId);
        if (r) myRating = r.value;
      }

      return {
        ...s,
        averageRating: avg.toFixed(1),
        myRating
      };
    });

    res.json(formatted);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error fetching stores"
    });
  }
};


// ================= OWNER DASHBOARD =================
exports.getOwnerDashboard = async (req, res) => {
  try {
    const store = await Store.findOne({
      where: { ownerId: req.user.id },
      include: [{
        model: Rating,
        include: [{
          model: User,
          attributes: ['name', 'email']
        }]
      }]
    });

    if (!store) {
      return res.status(404).json({
        message: "No store assigned to this owner"
      });
    }

    res.json({
      storeName: store.name,
      averageRating: store.averageRating,
      ratings: store.Ratings
    });

  } catch (error) {
    res.status(500).json({
      message: "Error fetching dashboard"
    });
  }
};


// ================= UPDATE STORE =================
exports.updateStore = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, address, ownerId } = req.body;

    const store = await Store.findByPk(id);
    if (!store) {
      return res.status(404).json({
        message: "Store not found"
      });
    }

    await store.update({
      name,
      email,
      address,
      ownerId
    });

    res.json({
      message: "Store updated successfully",
      store
    });

  } catch (error) {
    res.status(500).json({
      message: "Error updating store"
    });
  }
};


// ================= DELETE STORE =================
exports.deleteStore = async (req, res) => {
  try {
    const { id } = req.params;

    const store = await Store.findByPk(id);
    if (!store) {
      return res.status(404).json({
        message: "Store not found"
      });
    }

    await store.destroy();

    res.json({
      message: "Store deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: "Error deleting store"
    });
  }
};
