const { db, Livro, Leitor, Emprestimo } = require('../models');
const { Transaction } = require('sequelize');
const hoje = () => new Date().toISOString().slice(0, 10);
exports.listar = async (req, res) => {
  const registros = await Emprestimo.findAll({ include: [Livro, Leitor], order: [['id', 'DESC']] });
  res.render('emprestimos', { registros: registros.map(r => r.get({ plain: true })) });
};
exports.novo = async (req, res) => {
  const ativos = await Emprestimo.findAll({ where: { dataDevolucao: null } });
  const livros = (await Livro.findAll()).filter(l => !ativos.some(e => e.livroId === l.id));
  const leitores = await Leitor.findAll();
  res.render('novo-emprestimo', { livros: livros.map(l => l.get({ plain: true })), leitores: leitores.map(l => l.get({ plain: true })) });
};
exports.salvar = async (req, res) => {
  const { livroId, leitorId } = req.body;
  // A transação impede dois empréstimos simultâneos do mesmo exemplar.
  await db.transaction({ type: Transaction.TYPES.IMMEDIATE }, async t => {
    if (!await Livro.findByPk(livroId, { transaction: t }) || !await Leitor.findByPk(leitorId, { transaction: t })) throw new Error('Livro ou leitor inválido.');
    if (await Emprestimo.findOne({ where: { livroId, dataDevolucao: null }, transaction: t })) throw new Error('Este livro já está emprestado.');
    await Emprestimo.create({ livroId, leitorId, dataEmprestimo: hoje() }, { transaction: t });
  });
  res.redirect('/emprestimos');
};
exports.devolver = async (req, res) => {
  const [total] = await Emprestimo.update({ dataDevolucao: hoje() }, { where: { id: req.params.id, dataDevolucao: null } });
  if (!total) return res.status(400).render('erro', { mensagem: 'Empréstimo inexistente ou já devolvido.' });
  res.redirect('/emprestimos');
};
