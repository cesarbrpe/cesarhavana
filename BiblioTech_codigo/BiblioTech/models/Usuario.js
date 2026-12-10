const { DataTypes } = require('sequelize');
const db = require('../config/database');
module.exports = db.define('Usuario', {
  nome: { type: DataTypes.STRING, allowNull: false, validate: { notEmpty: true } },
  email: { type: DataTypes.STRING, allowNull: false, unique: true, validate: { isEmail: true } },
  senha: { type: DataTypes.STRING, allowNull: false }
});
