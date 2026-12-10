const { DataTypes } = require('sequelize');
const db = require('../config/database');
module.exports = db.define('Emprestimo', {
  dataEmprestimo: { type: DataTypes.DATEONLY, allowNull: false },
  dataDevolucao: { type: DataTypes.DATEONLY, allowNull: true }
}, { tableName: 'Emprestimos' });
