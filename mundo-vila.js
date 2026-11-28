/* O relógio da Vila e o cadastro do robô reconstituem o mapa em qualquer visita. */
globalThis.MundoVila = (() => {
  const semente = "vila-aurora-fronteira-v1";
  const marco = 1795888800000; // 28/11/2026, 15h de Brasília
  const diaMs = 86400000, minuto = 60000;
  const borda = -480, largura = 144, fundo = 288, vilasAntigas = 3, capacidade = 20;
  const nomes = ["Bosque dos Marcos", "Colinas do Vigia", "Prado das Pedras",
    "Passo dos Pinheiros", "Vale da Sentinela", "Descida do Carvalho"];
  const zonas = ["floresta", "ruina", "prado", "estrada", "pomar", "floresta"];

  function regiao(id, hash) {
    const sorte = hash(semente + ":" + id);
    const leste = borda - (id - 1) * largura;
    const x = leste - largura / 2;
    const saida = marco + (id - 1) * 6 * diaMs + (60 + sorte % 15) * minuto;
    const percurso = {x: leste + 24, z: 0, bordaX: leste};
    const chegada = saida + (percurso.x - percurso.bordaX) * 2500;
    const volta = Math.floor((id - 1) / nomes.length);
    return {id, nome: nomes[(id - 1) % nomes.length] + (volta ? " " + (volta + 1) : ""),
      leste, oeste: leste - largura, x, z: 0, fundo, saida, chegada, percurso,
      vila: vilasAntigas + id - 1, capacidade, estradaDe: vilasAntigas + id - 2,
      achados: {onde: zonas[(id - 1) % zonas.length], x: x - 53, z: 0},
      relevo: {modelo: "hills_" + "ABC"[sorte % 3], x: x + sorte % 23 - 11, z: 81 + sorte % 38},
      arvore: sorte % 2 ? "tree_A" : "tree_B"};
  }

  function total(agora, hash) {
    const ultimo = Math.floor((agora - marco) / (6 * diaMs)) + 1;
    if(ultimo<=0)return 0;
    return agora>=regiao(ultimo,hash).chegada?ultimo:ultimo-1;
  }

  function aberturas(agora, hash, moradores) {
    // O cadastro recebido pelo mapa esta ordenado por chegada e exclui NPCs.
    let inicio=0, fim=moradores.length;
    while(inicio<fim){
      const meio=Math.floor((inicio+fim)/2);
      if(moradores[meio].joinedAt<=agora)inicio=meio+1;
      else fim=meio;
    }
    const relogio=total(agora,hash);
    const necessidade=Math.max(0,Math.ceil(inicio/capacidade)-vilasAntigas-relogio);
    return {relogio,necessidade};
  }

  function historico(agora, hash) {
    return Array.from({length:total(agora,hash)},(_,i)=>regiao(i+1,hash));
  }

  function lider(r, moradores) {
    // O vigia da capital cobre expedições sem voluntários inscritos.
    return moradores.find(m => !m.npc && !m.discreto && m.joinedAt <= r.saida)?.id || "npc-teo";
  }

  function posicao(r, agora) {
    const {x, z, bordaX} = r.percurso;
    const f = Math.max(0, 1 - Math.abs(agora - r.chegada) / (r.chegada - r.saida));
    return {x: x + (bordaX - x) * f, z};
  }

  function doAchado(onde, dia, saida, hash, moradores) {
    if (dia % 2 !== 0) return null;
    const {relogio,necessidade}=aberturas(saida,hash,moradores);
    const abertas=relogio+necessidade, ciclos=Math.floor(abertas/zonas.length);
    const posicoes=zonas.flatMap((zona,i)=>zona===onde?[i+1]:[]);
    const ultimas=posicoes.filter(i=>i<=abertas%zonas.length);
    const regulares=ciclos*posicoes.length, quantidade=regulares+ultimas.length;
    if(!quantidade)return null;
    const i=hash(semente+":achado:"+dia)%quantidade;
    const id=i<regulares
      ? Math.floor(i/posicoes.length)*zonas.length+posicoes[i%posicoes.length]
      : ciclos*zonas.length+ultimas[i-regulares];
    return regiao(id,hash);
  }

  return {semente, marco, diaMs, borda, largura, vilasAntigas, capacidade, regiao, aberturas, historico, lider, posicao, doAchado};
})();
