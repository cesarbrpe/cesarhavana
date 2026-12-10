const { Autor, Livro, Leitor } = require('../models');
// Os três cadastros usam as mesmas operações de CRUD, mudando o model e os campos.
const tipos = {
  autores: { model: Autor, titulo: 'Autores', campos: [{ nome: 'nome', rotulo: 'Nome', tipo: 'text' }] },
  leitores: { model: Leitor, titulo: 'Leitores', campos: [{ nome: 'nome', rotulo: 'Nome', tipo: 'text' }, { nome: 'email', rotulo: 'E-mail', tipo: 'email' }] },
  livros: { model: Livro, titulo: 'Livros', campos: [{ nome: 'titulo', rotulo: 'Título', tipo: 'text' }, { nome: 'ano', rotulo: 'Ano', tipo: 'number' }, { nome: 'autorId', rotulo: 'Autor', selecao: true }] }
};
function config(req) { return Object.hasOwn(tipos, req.params.tipo) ? tipos[req.params.tipo] : null; }
exports.validarTipo = (req, res, next) => config(req) ? next() : res.status(404).render('erro', { mensagem: 'Página não encontrada.' });
exports.listar = async (req, res) => {
  const c = config(req);
  const livros = req.params.tipo === 'livros';
  const registros = await c.model.findAll({ ...(livros ? { include: Autor } : {}), order: [['id', 'DESC']] });
  const linhas = registros.map(r => ({ id: r.id, valores: c.campos.map(f => f.selecao ? r.Autor?.nome : r[f.nome]) }));
  res.render('lista', { titulo: c.titulo, tipo: req.params.tipo, campos: c.campos, linhas });
};
async function formulario(req, res, registro = {}, erro = null) {
  const c = config(req);
  const autores = req.params.tipo === 'livros' ? await Autor.findAll({ order: [['nome', 'ASC']] }) : [];
  const campos = c.campos.map(f => ({ ...f, valor: registro[f.nome], opcoes: autores.map(a => ({ id: a.id, nome: a.nome, selecionado: String(a.id) === String(registro[f.nome]) })) }));
  res.render('formulario', { titulo: c.titulo, tipo: req.params.tipo, id: registro.id, campos, erro });
}
exports.novo = (req, res) => formulario(req, res);
exports.editar = async (req, res) => {
  const registro = await config(req).model.findByPk(req.params.id);
  if (!registro) return res.status(404).render('erro', { mensagem: 'Registro não encontrado.' });
  return formulario(req, res, registro);
};
exports.salvar = async (req, res) => {
  const c = config(req);
  const dados = Object.fromEntries(c.campos.map(f => [f.nome, String(req.body[f.nome] || '').trim()]));
  const registro = req.params.id ? await c.model.findByPk(req.params.id) : null;
  if (req.params.id && !registro) return res.status(404).render('erro', { mensagem: 'Registro não encontrado.' });
  try {
    if (req.params.tipo === 'livros' && (!Number.isInteger(Number(dados.ano)) || !await Autor.findByPk(dados.autorId))) throw new Error('Informe um ano inteiro e um autor existente.');
    if (registro) await registro.update(dados); else await c.model.create(dados);
    res.redirect('/cadastros/' + req.params.tipo);
  } catch (err) { res.status(400); return formulario(req, res, { ...dados, id: req.params.id }, 'Verifique os campos preenchidos.'); }
};
exports.excluir = async (req, res) => {
  try {
    const total = await config(req).model.destroy({ where: { id: req.params.id } });
    if (!total) return res.status(404).render('erro', { mensagem: 'Registro não encontrado.' });
    res.redirect('/cadastros/' + req.params.tipo);
  } catch (err) { res.status(409).render('erro', { mensagem: 'Não é possível excluir um registro vinculado a outro cadastro ou empréstimo.' }); }
};
