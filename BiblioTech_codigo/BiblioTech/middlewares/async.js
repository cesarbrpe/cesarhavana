// Encaminha erros de funções assíncronas para o tratamento de erros do Express.
module.exports = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
