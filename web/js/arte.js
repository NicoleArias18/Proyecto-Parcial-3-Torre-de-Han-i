/* Encargada de dibujar iconos, bases y discos. juego.js y campana.js piden las imágenes.
   No mueve discos ni cambia reglas: solo pinta. */
const Arte = (() => {
  const cache = new Map();
  const tinta = "#211c30";
  function lienzo(ancho, alto, dibujar) {
    // Encargada de crear un dibujo pequeño y devolverlo como imagen.
    const c = document.createElement("canvas");
    c.width = ancho; c.height = alto;
    const ctx = c.getContext("2d");
    const rect = (x,y,w,h,color) => { ctx.fillStyle = color; ctx.fillRect(x,y,w,h); };
    function pol(puntos, color) {
      for (let y=0; y<alto; y++) {
        const cruces = [];
        puntos.forEach(([x1,y1], i) => {
          const [x2,y2] = puntos[(i+1)%puntos.length];
          if ((y1 <= y+.5 && y2 > y+.5) || (y2 <= y+.5 && y1 > y+.5))
            cruces.push(x1+(y+.5-y1)*(x2-x1)/(y2-y1));
        });
        cruces.sort((a,b) => a-b);
        for(let j=0;j+1<cruces.length;j+=2) {
          const inicio=Math.ceil(cruces[j]-.5);
          rect(inicio,y,Math.ceil(cruces[j+1]-.5)-inicio,1,color);
        }
      }
    }
    dibujar(rect,pol);
    return c.toDataURL();
  }
  // Retratos de cada mundo y de Ladrillo (cuadrícula de 24).
  const dibujos = {
    bosque(r,p) {
      p([[3,22],[6,14],[7,9],[12,5],[21,2],[22,9],[19,16],[13,20],[7,20]],"#396940");
      p([[6,17],[8,10],[14,5],[21,3],[19,10],[13,16]],"#c2e787");
      p([[6,19],[13,12],[20,5],[17,13],[13,18]],"#71b456");
      r(4,19,3,2,"#e8c281");r(3,21,2,2,"#ca9264");
    },
    minas(r,p) {
      p([[7,18],[8,7],[13,1],[17,6],[15,19],[10,23]],"#7963ae");
      p([[10,19],[10,8],[13,2],[14,8]],"#e0c9ff");
      p([[14,8],[17,6],[15,18],[10,22]],"#a682e1");
      p([[4,18],[2,11],[5,10],[9,16],[9,22]],"#9d8bd6");
      p([[14,20],[18,12],[22,11],[21,17],[16,22]],"#d0aaf7");
    },
    ciudad(r,p) {
      p([[12,1],[15,8],[22,10],[16,14],[15,21],[11,17],[5,20],[7,13],[2,10],[9,8]],"#ce9752");
      p([[12,1],[14,9],[21,10],[13,12],[11,17],[10,12],[4,10],[10,8]],"#ffdf8a");
      r(11,7,2,5,"#fff3c5");
    },
    ruinas(r,p) {
      p([[5,23],[6,9],[9,7],[9,3],[14,3],[15,7],[19,9],[20,23]],"#776388");
      p([[7,21],[8,10],[11,8],[11,5],[14,5],[16,10],[17,21]],"#ad88bb");
      p([[12,7],[14,9],[12,12],[14,13],[10,18],[11,14],[9,12]],"#5f456c");
      r(3,21,18,2,"#776388");
    },
    final(r,p) {
      p([[2,7],[8,12],[12,4],[16,12],[22,7],[19,19],[5,19]],"#e2af58");
      p([[2,7],[8,12],[12,4],[11,15],[5,16]],"#ffe6a0");
      r(5,19,14,2,"#a9794a");r(7,17,10,1,"#ffe6a0");r(11,13,2,3,"#b374b1");
    },
    ladrillo(r,p) {
      p([[5,10],[8,7],[19,7],[22,10],[22,19],[19,22],[5,21],[2,18],[2,12]],"#342c2f");
      p([[3,12],[7,9],[18,8],[21,10],[20,18],[17,20],[6,19],[3,17]],"#bf8555");
      p([[5,11],[8,9],[18,9],[20,11],[18,13],[4,13]],"#ecc58a");
      r(4,13,15,5,"#d8a06a");r(8,10,1,3,"#bc8960");r(16,9,1,2,"#bc8960");
      r(5,14,2,3,"#382b34");r(15,14,2,3,"#382b34");r(9,17,4,1,"#664338");
      r(4,17,2,1,"#e89e7c");r(16,17,2,1,"#e89e7c");
      r(4,20,4,2,"#7b894e");r(16,20,4,2,"#788a52");r(10,5,1,4,"#787a3f");
      p([[10,7],[7,6],[6,3],[9,3],[11,6]],"#8eaf57");p([[10,6],[12,2],[16,1],[15,4],[12,6]],"#afd478");
    },
  };
  // Iconos chicos: # es un píxel pintado y . es hueco.
  const mascaras = {
    libro:["................",".######..######.",".#....####....#.",".#.....##.....#.",".#.....##.....#.",".#.....##.....#.",".#.....##.....#.",".#.....##.....#.",".#.....##.....#.",".######..######.","......####......"],
    mapa:["...............",".####...####...",".#..####...###.",".#..#..#..#..#.",".#..#..#..#..#.",".#..#..#..#..#.",".#..#..#..#..#.",".###...####..#.","...####...####."],
    candado:["....####....","...##..##...","...#....#...","...#....#...","..########..","..###..###..","..###..###..","..########.."],
    reinicio:["....#####...","..##.....##.",".##.......#.",".#..........","####........",".##.........","..........#.","..#......##.","...######..."],
    flecha:["....##....",".....##...","......##..",".########.","......##..",".....##...","....##...."],
    brillo:["....#....","....#....","...###...","..#####..","#########","..#####..","...###...","....#....","....#...."],
    ayuda:["...####...","..#....#..",".......#..","......#...",".....#....","....#.....","....#.....","..........","....#....."],
    marca:[".........##","........##.","..#....##..","..##..##...","...####....","....##....."],
    mano:[".....##.....","....#..#....","....#..#....","....#..###..","....#..#..##","..###......#",".#..#......#","..#........#","...#......#.","....#.....#.",".....#####.."],
  };
  function icono(tipo, color="#c0afdf") {
    // Encargada de entregar el retrato o el icono pedido. Si no existe el tipo, no dibuja.
    const id=tipo+color;
    if (!cache.has(id)) {
      if(dibujos[tipo]) cache.set(id,lienzo(24,24,dibujos[tipo]));
      else {
        const m=mascaras[tipo];
        if(!m) return "";
        cache.set(id,lienzo(16,16,r=>m.forEach((fila,y)=>[...fila].forEach((v,x)=>{
          if(v==="#") r(x+Math.floor((16-fila.length)/2),y+Math.floor((16-m.length)/2),1,1,color);
        }))));
      }
    }
    return cache.get(id);
  }
  // Paleta de cada mundo para pintar la base de las torres.
  const materiales = {
    bosque:["#9aba62","#699646","#526d40","#b09263","#96764e","#715a43","#514637"],
    minas:["#c1a7f3","#9b7bd2","#685684","#8e82b4","#73668d","#544969","#413d5a"],
    ciudad:["#ffe2a3","#e1b668","#b9955e","#e6cea5","#c2ac8e","#96846e","#776b64"],
    ruinas:["#bba0d5","#9c7ab9","#705c8a","#817491","#665b79","#51475c","#403846"],
    final:["#fee098","#efbc69","#b39557","#cbab80","#ab825b","#86664b","#665340"],
  };
  function plataforma(tema) {
    // Encargada de pintar la base de piedra según el capítulo.
    const id="plataforma"+tema;
    if(cache.has(id)) return cache.get(id);
    if(!materiales[tema]) return "";
    const [luz,verde,musgo,claro,roca,sombra,oscuro]=materiales[tema];
    const url=lienzo(102,33,(r,p)=>{
      p([[1,6],[7,2],[96,2],[101,6],[99,15],[94,16],[92,22],[86,23],[83,27],[70,27],[66,30],[51,31],[47,29],[33,29],[30,27],[20,26],[16,22],[9,21],[7,17],[3,16]],tinta);
      p([[3,7],[98,7],[96,14],[90,16],[89,21],[82,23],[79,25],[68,25],[64,28],[52,29],[43,26],[32,27],[29,24],[20,24],[17,20],[10,19],[9,15],[4,14]],sombra);
      p([[4,7],[97,7],[96,12],[89,14],[88,18],[78,19],[75,22],[68,21],[60,23],[52,21],[47,23],[36,22],[33,19],[25,21],[19,17],[11,16],[7,13]],roca);
      for(const [x,y,w,h] of [[9,10,12,2],[24,12,10,2],[39,9,16,2],[58,12,12,2],[80,10,12,2],[38,18,8,1],[66,18,7,1]]) r(x,y,w,h,claro);
      for(const [x,y,w,h] of [[21,11,1,5],[22,16,4,1],[38,11,2,4],[36,14,2,3],[56,9,2,4],[58,13,4,1],[74,13,2,5],[71,18,4,1],[48,22,1,4],[84,15,4,1]]) r(x,y,w,h,oscuro);
      p([[2,6],[9,2],[94,2],[99,5],[96,9],[82,9],[79,11],[73,9],[62,10],[53,8],[38,10],[27,9],[22,12],[16,9],[5,9]],musgo);
      p([[3,5],[10,2],[94,2],[98,5],[89,7],[69,7],[60,8],[43,7],[30,8],[15,7],[4,7]],verde);
      r(10,2,82,1,luz);r(7,4,16,1,luz);r(36,5,11,1,luz);r(67,3,16,1,luz);
      if(tema==="bosque") {
        for(const [x,h] of [[12,8],[16,4],[31,5],[71,6],[87,9]]) {
          r(x,8,2,h,verde);
          r(x-1,9+Math.floor(h/2),2,2,musgo);
        }
      } else {
        p([[48,12],[51,10],[54,13],[51,18]],luz);p([[51,12],[54,13],[51,17]],verde);
      }
    });
    cache.set(id,url);return url;
  }
  // Un color distinto por tamaño de disco.
  const piedras=[
    ["#ead3ff","#c391ec","#9457b7"],["#c8faf6","#73ccda","#4396aa"],
    ["#ffde9a","#f2b854","#c7843e"],["#ceeca1","#9cc776","#678f56"],
    ["#ffcecc","#e79598","#b36579"],["#b5cffb","#86a5de","#637db1"],
    ["#ead7a7","#d3b979","#ad884f"],["#f8c8de","#d893bc","#a86394"],
  ];
  function disco(tamano,total) {
    // Encargada de pintar un disco. El más grande es el más ancho.
    const id="disco"+tamano+"-"+total;
    if(cache.has(id)) return cache.get(id);
    if(!piedras[tamano-1] || total<1) return "";
    const w=Math.round(30+57*tamano/total);
    const [luz,base,sombra]=piedras[tamano-1];
    const url=lienzo(w,11,(r,p)=>{
      p([[4,0],[w-4,0],[w-2,2],[w-2,3],[w,4],[w,8],[w-3,11],[3,11],[0,8],[0,4]],tinta);
      p([[4,1],[w-5,1],[w-2,4],[w-2,8],[w-4,9],[4,9],[2,7],[2,4]],sombra);
      p([[5,2],[w-6,2],[w-3,4],[w-3,6],[w-5,7],[3,7],[3,4]],base);
      r(6,2,w-13,1,luz);r(4,3,6,1,luz);r(w-14,4,5,1,luz);r(5,7,9,1,base);
    });
    cache.set(id,url);return url;
  }
  // Lo que el resto de la web puede pedir: icono, plataforma y disco.
  return {icono, plataforma, disco};
})();
