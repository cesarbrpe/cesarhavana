require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const { db, Autor, Livro, Leitor } = require('./models');
async function popular() {
  await db.sync();
  const [autor] = await Autor.findOrCreate({ where: { nome: 'Machado de Assis' } });
  await Livro.findOrCreate({ where: { titulo: 'Dom Casmurro' }, defaults: { ano: 1899, autorId: autor.id } });
  const [autor2] = await Autor.findOrCreate({ where: { nome: 'Clarice Lispector' } });
  await Livro.findOrCreate({ where: { titulo: 'A Hora da Estrela' }, defaults: { ano: 1977, autorId: autor2.id } });
  await Leitor.findOrCreate({ where: { email: 'leitor@example.com' }, defaults: { nome: 'Leitor de demonstração' } });
  console.log('Dados de demonstração criados.');
}
popular().catch(err => { console.error(err); process.exitCode = 1; }).finally(() => db.close());
