const bcrypt = require('bcryptjs');
const { Usuario } = require('../models');
exports.login = async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const usuario = await Usuario.findOne({ where: { email } });
  if (!usuario || !await bcrypt.compare(String(req.body.senha || ''), usuario.senha)) {
    return res.status(401).render('login', { erro: 'E-mail ou senha inválidos.' });
  }
  req.session.regenerate(err => {
    if (err) return res.status(500).render('erro', { mensagem: 'Não foi possível iniciar a sessão.' });
    req.session.usuario = { id: usuario.id, nome: usuario.nome };
    req.session.save(err => err ? res.status(500).render('erro', { mensagem: 'Erro ao salvar sessão.' }) : res.redirect('/'));
  });
};
exports.cadastro = async (req, res) => {
  const nome = String(req.body.nome || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const senha = String(req.body.senha || '');
  if (!nome || senha.length < 6 || Buffer.byteLength(senha) > 72) return res.status(400).render('cadastro', { erro: 'Informe o nome e uma senha de 6 a 72 bytes.' });
  try {
    await Usuario.create({ nome, email, senha: await bcrypt.hash(senha, 10) });
    res.redirect('/login');
  } catch (err) {
    if (err.name.includes('Validation') || err.name.includes('Unique')) return res.status(400).render('cadastro', { erro: 'E-mail inválido ou já cadastrado.' });
    throw err;
  }
};
exports.logout = (req, res) => req.session.destroy(() => { res.clearCookie('connect.sid'); res.redirect('/login'); });
