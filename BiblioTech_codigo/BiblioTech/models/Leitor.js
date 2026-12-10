const { DataTypes } = require('sequelize');
const db = require('../config/database');
module.exports = db.define('Leitor', {
  nome: { type: DataTypes.STRING, allowNull: false, validate: { notEmpty: true } },
  email: { type: DataTypes.STRING, allowNull: false, validate: { isEmail: true } }
});
