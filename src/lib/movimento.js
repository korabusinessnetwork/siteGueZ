// Animações desligadas no aparelho, ou economia de dados: nada se move sozinho.
export const prefereParado = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches || Boolean(navigator.connection?.saveData)
