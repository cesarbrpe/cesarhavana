const { DataTypes } = require('sequelize');
const db = require('../config/database');
module.exports = db.define('Autor', {
  nome: { type: DataTypes.STRING, allowNull: false, validate: { notEmpty: true } }
});
