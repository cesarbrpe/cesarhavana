require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const express = require('express');
const session = require('express-session');
const { engine } = require('express-handlebars');
const path = require('path');
const { db } = require('./models');
const app = express();
app.engine('handlebars', engine({ layoutsDir: path.join(__dirname, 'views', 'layouts') }));
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/bootstrap', express.static(path.join(__dirname, 'node_modules/bootstrap/dist')));
if (!process.env.SESSION_SECRET) throw new Error('Configure SESSION_SECRET no .env');
app.use(session({ secret: process.env.SESSION_SECRET, resave: false, saveUninitialized: false, cookie: { httpOnly: true, sameSite: 'lax', maxAge: 3600000 } }));
app.use((req, res, next) => { res.locals.usuario = req.session.usuario; next(); });
app.use(require('./routes'));
app.use((req, res) => res.status(404).render('erro', { mensagem: 'Página não encontrada.' }));
app.use((err, req, res, next) => { console.error(err); res.status(500).render('erro', { mensagem: 'Não foi possível concluir a operação. Verifique os dados e a disponibilidade do livro.' }); });
async function iniciar() {
  await db.sync(); // Cria as tabelas no SQLite se ainda não existirem.
  await db.query('CREATE UNIQUE INDEX IF NOT EXISTS emprestimo_ativo ON Emprestimos (livroId) WHERE dataDevolucao IS NULL');
  const porta = process.env.PORT || 3000;
  app.listen(porta, () => console.log(`BiblioTech: http://localhost:${porta}`));
}
iniciar().catch(err => { console.error(err); process.exit(1); });
