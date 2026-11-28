// O baú diário sorteia primeiro a raridade e depois um item dessa faixa.
globalThis.AchadosVila = (() => {
  const pesos = [["comum", 45], ["incomum", 28], ["raro", 17], ["epico", 8], ["lendario", 2]];
  const minuto = 60000;
  const diaMs = 1440 * minuto;

  function criar(itens, rnd, epoca) {
    const faixas = new Map(pesos.map(([k]) => [k, []]));
    for (const item of itens) faixas.get(item.rar.k).push(item);

    return function sortear(dia, moradores) {
      if (dia < 4 || !itens.length) return null;
      const r = rnd("bau:catalogo:" + dia);
      let faixa = r() * 100;
      let opcoes;
      for (const [k, peso] of pesos) {
        faixa -= peso;
        if (faixa < 0) { opcoes = faixas.get(k); break; }
      }
      if (!opcoes?.length) return null;
      const item = opcoes[Math.floor(r() * opcoes.length)];
      const hora = 10 + Math.floor(r() * 10);
      const achado = epoca + (dia - 1) * diaMs + (hora * 60 + Math.floor(r() * 60)) * minuto;
      const saida = achado - 3 * minuto;
      const elegiveis = moradores.filter(m => !m.npc && !m.discreto && m.joinedAt <= saida);
      if (!elegiveis.length) return null;
      return {dia, zona: item.onde, achado, saida, quem: elegiveis[Math.floor(r() * elegiveis.length)], item};
    };
  }

  return {criar};
})();

