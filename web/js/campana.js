"use strict";

// Los efectos se sintetizan localmente y el navegador conserva la preferencia.
const Sonido = (() => {
  let contexto, activo=true;
  try { activo=localStorage.getItem("pilares-sonido")!=="no"; } catch {}
  const notas={boton:[380],dialogo:[610,760],movimiento:[310,470],victoria:[392,494,587,784],derrota:[330,277,220,165]};
  function preparar(){
    if(!activo) return;
    try {
      contexto ||= new AudioContext();
      if(contexto.state==="suspended") contexto.resume().catch(()=>{});
    } catch {}
  }
  function tocar(tipo){
    if(!activo || !contexto || contexto.state!=="running") return;
    const duracion=tipo==="dialogo"?.045:tipo==="boton"?.055:.105;
    notas[tipo].forEach((hz,i)=>{
      const osc=contexto.createOscillator(), vol=contexto.createGain(), t=contexto.currentTime+i*duracion;
      osc.type=tipo==="derrota"?"triangle":"square";osc.frequency.value=hz;
      vol.gain.setValueAtTime(.0001,t);vol.gain.exponentialRampToValueAtTime(.035,t+.008);
      vol.gain.exponentialRampToValueAtTime(.0001,t+duracion);
      osc.connect(vol);vol.connect(contexto.destination);osc.start(t);osc.stop(t+duracion+.005);
      osc.onended=()=>{osc.disconnect();vol.disconnect();};
    });
  }
  // Blips cortos de voz: Ladrillo suena grave y la viajera más aguda.
  function blip(voz){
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
// Escribe la línea letra a letra y acompaña cada sílaba con un blip de voz.
function escribirLinea(texto,voz){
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
  mostrarVentana("ajustes",`${cerrar()}<div class="interior"><h2 id="titulo-ventana">Configuración</h2><div class="fila-ajuste"><span>Efectos de sonido</span><button class="secundario" role="switch" aria-checked="${Sonido.activo}" data-accion="sonido">${Sonido.activo?"Activados":"Desactivados"}</button></div></div>`);
}
async function pantallaCompleta(){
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
