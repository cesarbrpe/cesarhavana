const db = require('../config/database');
const Usuario = require('./Usuario');
const Autor = require('./Autor');
const Livro = require('./Livro');
const Leitor = require('./Leitor');
const Emprestimo = require('./Emprestimo');
// Um autor possui vários livros; cada livro possui um autor.
Autor.hasMany(Livro, { foreignKey: { name: 'autorId', allowNull: false }, onDelete: 'RESTRICT' });
Livro.belongsTo(Autor, { foreignKey: 'autorId' });
Livro.hasMany(Emprestimo, { foreignKey: { name: 'livroId', allowNull: false }, onDelete: 'RESTRICT' });
Emprestimo.belongsTo(Livro, { foreignKey: 'livroId' });
Leitor.hasMany(Emprestimo, { foreignKey: { name: 'leitorId', allowNull: false }, onDelete: 'RESTRICT' });
Emprestimo.belongsTo(Leitor, { foreignKey: 'leitorId' });
module.exports = { db, Usuario, Autor, Livro, Leitor, Emprestimo };
