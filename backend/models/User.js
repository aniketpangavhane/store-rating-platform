const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');

module.exports = (sequelize) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        len: {
          args: [20, 60],
          msg: "Name must be between 20 and 60 characters." 
        }
      }
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: {
          msg: "Must be a valid email address."
        }
      }
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false
      // Note: Length validation (8-16) and complexity checks are better done 
      // in the Controller before hashing, as the hashed string is long.
    },
    address: {
      type: DataTypes.STRING,
      validate: {
        len: [0, 400]
      }
    },
    role: {
      type: DataTypes.ENUM('ADMIN', 'USER', 'STORE_OWNER'),
      defaultValue: 'USER'
    }
  });

  return User;
};