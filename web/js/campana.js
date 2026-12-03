"use strict";

// Encargada del mapa, los diálogos, el sonido y la pantalla completa.
// juego.js llama a estas funciones para pintar y para tocar efectos.

const Sonido = (() => {
  // Encargada de los beeps del juego. El navegador recuerda si el sonido está apagado.
  let contexto, activo=true;
  try { activo=localStorage.getItem("pilares-sonido")!=="no"; } catch {}
  const efectos={
    boton:{notas:[380],dur:0.07,paso:0.07,vol:0.05},
    dialogo:{notas:[610,760],dur:0.05,paso:0.05,vol:0.04},
    movimiento:{notas:[310,470],dur:0.11,paso:0.11,vol:0.045},
    victoria:{notas:[392,494,587,784],dur:0.18,paso:0.16,vol:0.055},
    derrota:{notas:[392,311,247,185],dur:0.36,paso:0.34,vol:0.08},
  };
  function preparar(){
    // Encargada de despertar el audio (el navegador lo pide después de un clic).
    if(!activo) return Promise.resolve();
    try {
      contexto ||= new AudioContext();
      if(contexto.state==="suspended") return contexto.resume().catch(()=>{});
    } catch { return Promise.resolve(); }
    return Promise.resolve();
  }
  function emitir(tipo){
    // Encargada de tocar las notas. Si el tipo no existe, no suena.
    const fx=efectos[tipo];
    if(!activo || !fx || !contexto || contexto.state!=="running") return;
    fx.notas.forEach((hz,i)=>{
      const osc=contexto.createOscillator(), vol=contexto.createGain();
      const t=contexto.currentTime+i*fx.paso;
      osc.type="square";
      osc.frequency.setValueAtTime(hz,t);
      vol.gain.setValueAtTime(0,t);
      vol.gain.linearRampToValueAtTime(fx.vol,t+0.02);
      vol.gain.setValueAtTime(fx.vol,t+fx.dur*0.55);
      vol.gain.linearRampToValueAtTime(0,t+fx.dur);
      osc.connect(vol);vol.connect(contexto.destination);
      osc.start(t);osc.stop(t+fx.dur+0.02);
      osc.onended=()=>{osc.disconnect();vol.disconnect();};
    });
  }
  function tocar(tipo){
    preparar().then(()=>emitir(tipo));
  }
  function blip(voz){
    // Encargada del titileo de voz: Ladrillo grave, viajera aguda.
    if(!activo||!contexto||contexto.state!=="running") return;
    const base=voz==="ladrillo"?150:300;
    const osc=contexto.createOscillator(), vol=contexto.createGain(), t=contexto.currentTime;
    osc.type="square";osc.frequency.value=base*(0.92+Math.random()*0.2);
    vol.gain.setValueAtTime(.0001,t);vol.gain.exponentialRampToValueAtTime(.026,t+.006);
    vol.gain.exponentialRampToValueAtTime(.0001,t+.05);
    osc.connect(vol);vol.connect(contexto.destination);osc.start(t);osc.stop(t+.055);
    osc.onended=()=>{osc.disconnect();vol.disconnect();};
  }
  function alternar(){
    // Encargada de encender o apagar el sonido y guardarlo.
    activo=!activo;
    try{localStorage.setItem("pilares-sonido",activo?"si":"no");}catch{}
    if(activo) preparar(); else if(contexto) contexto.suspend().catch(()=>{});
  }
  return {preparar,tocar,blip,alternar,get activo(){return activo;}};
})();
document.addEventListener("pointerdown",Sonido.preparar,{capture:true});
document.addEventListener("keydown",Sonido.preparar,{capture:true});

let seleccionMapa=1, pasoLocal=0, escritura=null;
function detenerEscritura(){if(escritura){clearInterval(escritura.id);escritura=null;}}
function completarEscritura(){
  if(!escritura) return false;
  escritura.nodo.textContent=escritura.texto;
  detenerEscritura();return true;
}
function escribirLinea(texto,voz){
  // Encargada de mostrar el diálogo letra a letra.
  detenerEscritura();
  const nodo=document.querySelector("#linea-texto");
  document.querySelector("#anuncio").textContent=texto;
  if(!nodo) return;
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){nodo.textContent=texto;return;}
  let i=0;
  escritura={nodo,texto,id:setInterval(()=>{
    nodo.textContent=texto.slice(0,++i);
    if(i%2&&!/\s/.test(texto[i-1])) Sonido.blip(voz);
    if(i>=texto.length) detenerEscritura();
  },26)};
}
function pintarMapa(){
  // Encargada de dibujar el mapa y dejar elegir un pilar.
  const n=seleccionMapa,m=estado.mundos[n],completos=estado.completados.length;
  const nodos=Object.entries(estado.mundos).map(([id,mundo])=>{
    const k=Number(id),cerrado=k>estado.nivel_desbloqueado;
    return `<button class="nodo ${k===n?"elegido":""}" data-accion="seleccionar" data-nivel="${k}" ${cerrado?"disabled":""} aria-pressed="${k===n}" aria-label="Capítulo ${k}, ${mundo.titulo}${cerrado?", bloqueado":""}">
      <span class="numero-nodo">${cerrado?icono("candado","#c6bfd0"):icono(estado.completados.includes(k)?"marca":"brillo","#ffdb9a")} ${num(k)}</span>
      <strong>${mundo.titulo}</strong></button>`;
  }).join("");
  app.innerHTML=`<section class="atlas" aria-label="Mapa de capítulos"><div class="islas">
    ${superior(`<h1>Mapa del reino</h1><p class="objetivo">Elige un pilar para seguir los pasos de la viajera.</p>
      <div class="avance"><span>Pilares restaurados</span><b>${completos} / 5</b><div class="segmentos">${[1,2,3,4,5].map(i=>'<i class="'+(estado.completados.includes(i)?'lleno':'')+'"></i>').join("")}</div></div>`)}
    ${nodos}
    <div class="ficha"><span class="emblema mini-${m.tema}">${icono(m.tema)}</span><div><p class="ceja">Capítulo ${romanos[n]}</p><h2>${m.titulo}</h2><p>${n+2} discos · ${n===1?"Movimientos ilimitados":"Movimientos limitados"}</p></div>
    ${accion("entrar", (estado.completados.includes(n)?"Revisitar capítulo":completos?"Continuar historia":"Comenzar historia")+" "+icono("flecha","#30213a"))}
    ${estado.epilogo_pendiente?accion("continuar","Continuar al epílogo"):""}</div></div></section>`;
  const atlas=app.querySelector(".atlas"),elegido=app.querySelector(".nodo.elegido");
  if(elegido) atlas.scrollLeft=elegido.offsetLeft+elegido.offsetWidth/2-atlas.clientWidth/2;
  let agarre=null,movio=0;
  atlas.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse")return;agarre={x:e.clientX,l:atlas.scrollLeft};movio=0});
  atlas.addEventListener("pointermove",e=>{if(!agarre)return;const dx=e.clientX-agarre.x;movio=Math.max(movio,Math.abs(dx));
    if(movio>4){atlas.classList.add("arrastrando");atlas.setPointerCapture(e.pointerId)}atlas.scrollLeft=agarre.l-dx});
  ["pointerup","pointercancel"].forEach(t=>atlas.addEventListener(t,()=>{agarre=null;atlas.classList.remove("arrastrando")}));
  atlas.addEventListener("click",e=>{if(movio>4){e.preventDefault();e.stopPropagation();movio=0}},true);
  atlas.addEventListener("wheel",e=>{if(atlas.scrollWidth>atlas.clientWidth){e.preventDefault();atlas.scrollLeft+=e.deltaY||e.deltaX}},{passive:false});
}

function pintarHistoria(){
  // Encargada de dibujar la conversación con Ladrillo o la viajera.
  const paso=Math.min(pasoLocal,estado.paso);
  const [persona,texto,fondo]=estado.dialogos[paso], piedra=persona==="Ladrillo";
  const fin=paso===estado.dialogos.length-1, epilogo=estado.pantalla==="epilogo";
  const retrato=piedra?icono("ladrillo"):'<img src="/img/viajera.png" alt="">';
  app.innerHTML=`<section class="novela"><div class="ilustrada" style="background-image:url('/img/pixel/${fondo}.png')">
      ${superior(`<p class="ceja">${icono("libro")} ${epilogo?"Epílogo":"Capítulo "+romanos[estado.nivel_actual]}</p>
        <h1>${epilogo?"El reino vive":estado.nivel_actual===1?"El reino dormido":estado.mundos[estado.nivel_actual].titulo}</h1>`,
        accion("mapa",icono("mapa","#d8cfdf")+"Volver al mapa","secundario"))}
      <img class="viajera-escena${piedra?"":" habla"}" alt="La viajera" src="/img/viajera.png">
      ${fondo==="historia_00_reino"?"":'<span class="piedra-escena'+(piedra?" habla":"")+'">'+icono("ladrillo")+"</span>"}
    <div class="parlamento"><div class="rostro ${piedra?"":"humano"}">${retrato}</div>
      <div class="linea" data-accion="completar"><small>${num(paso+1)} / ${num(estado.dialogos.length)}</small><h2>${persona}</h2><p id="linea-texto"></p></div>
      <div class="botones-linea"><button class="secundario" data-accion="anterior" ${paso?"":"disabled"}><i class="izq">${icono("flecha","#d8cfdf")}</i>Anterior</button>
      ${accion("continuar",fin&&paso===estado.paso?(epilogo?"Volver al mapa":"Iniciar nivel"):"Siguiente "+icono("flecha","#30213a"))}</div></div></div></section>`;
  escribirLinea(texto,piedra?"ladrillo":"viajera");
}
function ajustes(){
  // Encargada de mostrar el recuadro de sonido.
  mostrarVentana("ajustes",`${cerrar()}<div class="interior"><h2 id="titulo-ventana">Configuración</h2><div class="fila-ajuste"><span>Efectos de sonido</span><button class="secundario" role="switch" aria-checked="${Sonido.activo}" data-accion="sonido">${Sonido.activo?"Activados":"Desactivados"}</button></div></div>`);
}
async function pantallaCompleta(){
  // Encargada de pedir pantalla completa. Si el visor no deja, avisa.
  try{
    if(document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{
    mostrarVentana("pantalla",`${cerrar()}<div class="interior"><h2 id="titulo-ventana">Pantalla completa</h2><p>Este visor limita la pantalla completa. Abre la dirección del juego en tu navegador y pulsa F11.</p></div>`);
  }
}
document.addEventListener("fullscreenchange",()=>{
  const b=document.querySelector('[data-accion="pantalla"]');
  b.setAttribute("aria-pressed",String(Boolean(document.fullscreenElement)));
  b.title=document.fullscreenElement?"Salir de pantalla completa":"Pantalla completa";
});
