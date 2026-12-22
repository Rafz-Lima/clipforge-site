// Identifica a prévia sem alterar os títulos do site publicado.
if (location.protocol === 'file:' || ['127.0.0.1', 'localhost'].includes(location.hostname)) {
  const section = document.body.classList.contains('legal') ? document.title.slice('LimaSlice'.length) : ''
  document.title = '[Codex] Site LimaSlice' + section
}