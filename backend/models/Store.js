const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Store = sequelize.define('Store', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },

    name: {
      type: DataTypes.STRING,
      allowNull: false
    },

    email: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { isEmail: true }
    },

    address: {
      type: DataTypes.STRING,
      validate: { len: [0, 400] }
    },

    // ⭐ ADD THIS
    ownerId: {
      type: DataTypes.INTEGER,
      allowNull: true
    },

    averageRating: {
      type: DataTypes.FLOAT,
      defaultValue: 0
    }

  });

  return Store;
};
