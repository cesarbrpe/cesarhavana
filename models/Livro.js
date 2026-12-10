const { DataTypes } = require('sequelize');
const db = require('../config/database');
module.exports = db.define('Livro', {
  titulo: { type: DataTypes.STRING, allowNull: false, validate: { notEmpty: true } },
  ano: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1, max: 2100 } }
});
