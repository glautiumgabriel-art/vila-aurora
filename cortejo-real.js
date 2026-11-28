/* Coreografia partilhada pela simulação e pelo Modo Diretor. Coordenadas da capital. */
const CortejoReal = (() => {
  const regra = "Domingos às 15h (Brasília)";
  const semana = 7 * 86400000;
  const marco = Date.UTC(2026, 10, 8, 18);
  const trechoMs = 120000;
  const patio = {xMin:26.75, xMax:33.25, zMin:14.2, zMax:16.4};
  const atores = [
    {id:"guarda-frente", nome:"Guarda da frente", x:27.5, destino:[4.8,-1.85], profissao:"soldado"},
    {id:"rei", nome:"Rei Aurélio", x:29.1, destino:[5.4,-.85], profissao:"cavaleiro", cor:0xb3202a, atq:260, def:170},
    {id:"rainha", nome:"Rainha Isolda", x:30.9, destino:[5.4,.85], profissao:"mago", sexo:"f", cor:0x7a2fb5, atq:240, def:190},
    {id:"guarda-retaguarda", nome:"Guarda da retaguarda", x:32.5, destino:[7.6,.75], profissao:"soldado"}
  ];
  const acesso = [[23,15.6],[23,.2]];
  const caminhos = atores.map(a => {
    const pontos = [[a.x,15.6], ...acesso, [10,.2], a.destino];
    let total = 0;
    const segmentos = pontos.slice(1).map(([x,z], i) => {
      const [ax,az] = pontos[i], dx = x-ax, dz = z-az;
      const len = Math.hypot(dx,dz), ini = total;
      total += len;
      return {ax,az,dx,dz,len,ini};
    });
    return {total,segmentos};
  });
  const distanciaMaxima = Math.max(...caminhos.map(c=>c.total));
  function datas(ts, quantidade=3) {
    const primeiro = marco + (Math.floor((ts-marco)/semana)+1)*semana;
    return Array.from({length:quantidade}, (_,i)=>primeiro+i*semana);
  }
  function fase(ms) {
    if(ms<0 || ms>=3*trechoMs) return "castelo";
    if(ms<trechoMs) return "ida";
    if(ms<2*trechoMs) return "praca";
    return "volta";
  }
  function pose(ms, i) {
    const atual = fase(ms);
    if(atual==="castelo") return {x:atores[i].x,z:15.6,ang:0,andando:false};
    const progresso = atual==="ida" ? ms/trechoMs : atual==="volta" ? (3*trechoMs-ms)/trechoMs : 1;
    const {total,segmentos} = caminhos[i], d = Math.min(total, distanciaMaxima*progresso);
    const s = segmentos.find(s=>d<s.ini+s.len) || segmentos.at(-1);
    const t = (d-s.ini)/s.len, volta = atual==="volta" ? -1 : 1;
    return {x:s.ax+s.dx*t,z:s.az+s.dz*t,ang:Math.atan2(s.dx*volta,s.dz*volta),andando:d<total && atual!=="praca"};
  }
  function decorrido(ts) { return ((ts-marco)%semana+semana)%semana; }
  return {regra,patio,atores,acesso,datas,fase,pose,decorrido};
})();
