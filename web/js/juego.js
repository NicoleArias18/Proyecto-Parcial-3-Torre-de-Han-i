"use strict";

// Encargada del tablero, los clics y de hablar con interfaz.py (/api/...).
// Pide dibujos a arte.js y pantallas de mapa/historia a campana.js.

const app = document.querySelector("#app");
const ventana = document.querySelector("#ventana");
const nombres = {1:"Origen", 2:"Auxiliar", 3:"Destino"};
const letras = {1:"A", 2:"B", 3:"C"};
const romanos = ["", "I", "II", "III", "IV", "V"];
const ayuda = [
  "Arrastra solo el disco que está arriba. Si está cubierto, mueve primero los discos pequeños.",
  "Un disco puede descansar en una torre vacía o sobre otro disco más grande.",
  "Reúne todos los discos en el poste derecho. Puedes usar el poste del centro como apoyo.",
];
let estado, ocupado = false, arrastre, origenTeclado, consejo = 0;
let dialogoActual = "";
const seguro = s => String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const icono = (tipo,color) => `<img class="icono" alt="" draggable="false" src="${Arte.icono(tipo,color)}">`;
const accion = (id, texto, clase="boton") => `<button class="${clase}" data-accion="${id}">${texto}</button>`;
const num = n => String(n).padStart(2,"0");
const herramientas = () => `<div class="herramientas"><button class="ayuda-top" data-accion="ayuda" aria-label="Cómo jugar"
  title="${estado.completados.includes(1)?"Cómo jugar":"Se desbloquea al restaurar el primer pilar"}" ${estado.completados.includes(1)?"":"disabled"}><i>${icono("ayuda")}</i><span>Cómo jugar</span></button>
  <button class="util" data-accion="ajustes" aria-label="Configuración" title="Configuración">⚙</button>
  <button class="util" data-accion="pantalla" aria-label="Pantalla completa" aria-pressed="${Boolean(document.fullscreenElement)}"
  title="${document.fullscreenElement?"Salir de pantalla completa":"Pantalla completa"}">⛶</button></div>`;
const superior = (titular, acciones="", extra="") => `<div class="superior">
  <div class="fila-sup"><div class="titular">${titular}</div>
  <div class="acciones-superior">${acciones}${herramientas()}</div></div>${extra}</div>`;

function aviso(texto, error=false) {
  // Encargada de mostrar un mensaje bajo el tablero.
  const el = document.querySelector("#instruccion");
  if(el) {
    el.querySelector("span").textContent = texto;
    el.classList.toggle("error",error);
  }
  document.querySelector("#anuncio").textContent = texto;
}

async function pedir(operacion, datos={}) {
  // Encargada de mandar una acción a interfaz.py y volver a pintar.
  if(ocupado) return;
  ocupado=true;
  try {
    const resp = await fetch("/api/"+operacion, operacion==="estado" ? {cache:"no-store"} : {
      method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(datos)
    });
    if(!resp.ok) throw Error(resp.status);
    const anterior = estado;
    estado=await resp.json();
    pasoLocal=estado.paso;
    if(anterior?.nivel_actual!==estado.nivel_actual || operacion==="reiniciar") consejo=0;
    if(operacion==="mapa" || !anterior) seleccionMapa=estado.nivel_desbloqueado;
    if(operacion==="mover" && !estado.error && estado.pantalla==="juego") Sonido.tocar("movimiento");
    else if(["historia","epilogo"].includes(estado.pantalla) && operacion!=="estado") Sonido.tocar("dialogo");
    cerrarVentana();
    pintar();
    if(estado.mensaje) document.querySelector("#anuncio").textContent=estado.mensaje;
  } catch {
    const msg="Se perdió la conexión con el juego. Vuelve a abrir el servidor con python main.py.";
    if(!estado) app.innerHTML=`<div class="cargando"><p>${msg}</p>${accion("reconectar","Volver a conectar")}</div>`;
    else if(ventana.open) {
      let error=ventana.querySelector(".fallo");
      if(!error){error=document.createElement("p");error.className="fallo";ventana.append(error);}
      error.textContent=msg;
    } else aviso(msg,true);
  } finally {ocupado=false;}
}

function torre(id) {
  // Encargada de dibujar un poste con sus discos.
  const pila=estado.torres[id], total=estado.datos.num_discos;
  const discos=pila.map((disco,i)=>`<img draggable="false" alt="" data-disco="${disco}"
    class="disco ${i===pila.length-1?"cima":""}"
    style="width:${(27+49*disco/total)}%" src="${Arte.disco(disco,total)}">`).join("");
  const etiqueta=`Torre ${letras[id]}, ${nombres[id]}. ${pila.length?"Discos de abajo arriba: "+pila.join(", "):"Vacía"}.`;
  return `<button type="button" class="torre" data-torre="${id}" aria-label="${etiqueta}" aria-pressed="false">
    <span class="poste"><i></i></span><span class="pila">${discos}</span>
    <img class="plataforma" alt="" draggable="false" src="${Arte.plataforma(estado.mundos[estado.nivel_actual].tema)}">
    ${id==="3"?'<span class="meta-runa" aria-hidden="true">✦</span>':""}</button>`;
}

function tablero(mundo) {
  // Encargada de armar la escena del capítulo (fondo, torres y contador).
  const libres=estado.movimientos_restantes===null;
  return `<section class="tablero" aria-label="Tablero de Hanói">
    <div class="escena tema-${mundo.tema}" style="--paisaje:url('${mundo.fondo}');--cantidad:${estado.datos.num_discos}">
      <div class="paisaje"></div>
      ${superior(`<p class="ceja">${icono("brillo","#dfa96c")} Capítulo ${romanos[estado.nivel_actual]}</p>
        <h1>${mundo.titulo}</h1>
        <p class="objetivo">Reúne los discos en el poste de la derecha, marcado con una estrella.</p>`,
        accion("mapa",icono("mapa","#d8cfdf")+"Volver al mapa","secundario")+
        accion("preguntar-reinicio",icono("reinicio")+"Reiniciar nivel","secundario"),
        `<div class="hud"><div class="contadores"><div><small>Movimientos</small><strong>${num(estado.movimientos_realizados)}</strong></div></div>
        <span class="limite ${libres?"libre":""}"><b>${libres?"∞":estado.movimientos_restantes}</b> ${libres?"Sin límite":"restantes"}</span></div>`)}
      <div class="luciernagas" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div class="torres">${Object.keys(nombres).map(torre).join("")}</div>
    </div>
    <div id="instruccion" class="instruccion ${estado.error?"error":""}">${icono("mano","#c2a5e8")}<span>${seguro(estado.mensaje || "Arrastra el disco superior y suéltalo sobre otra torre.")}</span></div>
  </section>`;
}

function guia() {
  // Encargada de mostrar el consejo de Ladrillo.
  return `<section class="dialogo panel" aria-label="Consejo de Ladrillo"><div class="retrato">${icono("ladrillo")}</div>
    <div class="texto-guia"><div class="hablante"><h2>Ladrillo</h2><span>Guía del reino</span></div>
    <p id="texto-guia">${seguro(consejo ? ayuda[consejo-1] : estado.guia)}</p></div>
    <button class="pasar" data-accion="consejo" title="Siguiente consejo" aria-label="Siguiente consejo">▸</button></section>`;
}

function aventura() {
  app.innerHTML=`<div class="principal">${tablero(estado.mundos[estado.nivel_actual])}${guia()}</div>`;
}

function pintar() {
  // Encargada de elegir qué pantalla se ve: mapa, historia o tablero.
  const focoTorre=document.activeElement?.dataset.torre;
  cancelarArrastre();
  detenerEscritura();
  origenTeclado=null;
  if(estado.pantalla==="mapa"){pintarMapa();return;}
  if(["epilogo","historia"].includes(estado.pantalla)){pintarHistoria();return;}
  aventura();
  if(focoTorre) app.querySelector(`[data-torre="${focoTorre}"]`)?.focus({preventScroll:true});
  if(estado.pantalla!=="juego") resultado();
}

function mostrarVentana(tipo, contenido) {
  // Encargada de abrir un recuadro (victoria, ayuda, ajustes...).
  cancelarArrastre();
  dialogoActual=tipo;
  ventana.innerHTML=contenido;
  if(!ventana.open) ventana.showModal();
  ventana.querySelector("[autofocus],button")?.focus({preventScroll:true});
}
function cerrarVentana() {
  if(ventana.open) ventana.close();
  dialogoActual="";
}
const cerrar=()=>accion("cerrar","×","cerrar");
function resultado() {
  // Encargada de mostrar victoria o derrota y de tocar ese sonido.
  const gano=estado.pantalla==="victoria";
  const primera=dialogoActual!=="resultado";
  const filas=Object.entries(estado.resumen).filter(([k])=>k!=="Mínimo teórico").map(([k,v])=>`<div><dt>${seguro(k)}</dt><dd>${seguro(v)}</dd></div>`).join("");
  mostrarVentana("resultado",`<div class="resultado"><span class="gran-emblema">${icono(gano?estado.mundos[estado.nivel_actual].tema:"ruinas")}</span>
    <p class="ceja">Capítulo ${romanos[estado.nivel_actual]}</p><h2 id="titulo-ventana">${gano?"¡Victoria!":"Derrota"}</h2>
    ${gano?`<dl class="resumen">${filas}</dl>`:"<p>El pilar se ha quedado sin luz. Puedes volver a intentarlo con todos los movimientos del capítulo.</p>"}
    ${gano?"":accion("reiniciar","Volver a intentar")}${accion("mapa","Volver al mapa",gano?"boton":"secundario")}</div>`);
  if(primera) Sonido.tocar(gano?"victoria":"derrota");
}
function confirmar() {
  mostrarVentana("confirmacion",`${cerrar()}<div class="interior"><p class="ceja">${icono("reinicio")} Tablero</p>
    <h2 id="titulo-ventana">Reiniciar nivel</h2><p>Los discos volverán al origen y el contador a cero. Conservarás los capítulos y recuerdos que ya abriste.</p>
    <div class="acciones">${accion("cerrar","Seguir jugando","secundario")}${accion("reiniciar","Reiniciar")}</div></div>`);
}

document.addEventListener("click",e=>{
  // Encargada de atender los botones con data-accion.
  const el=e.target.closest("[data-accion]");
  if(!el || ocupado) return;
  e.preventDefault();
  if(!estado && el.dataset.accion!=="reconectar") return;
  if(!["sonido","completar"].includes(el.dataset.accion)) Sonido.tocar("boton");
  switch(el.dataset.accion) {
    case "seleccionar": seleccionMapa=Number(el.dataset.nivel);pintarMapa();break;
    case "entrar": pedir("nivel",{nivel:seleccionMapa});break;
    case "mapa": pedir("mapa");break;
    case "pantalla": pantallaCompleta();break;
    case "ajustes": ajustes();break;
    case "sonido": Sonido.alternar();ajustes();ventana.querySelector('[role="switch"]').focus();Sonido.tocar("boton");break;
    case "ayuda":
      if(!estado.completados.includes(1)) return;
      mostrarVentana("ayuda",`${cerrar()}<div class="interior"><div class="retrato">${icono("ladrillo")}</div><p class="ceja">Ladrillo · Guía del reino</p>
        <h2 id="titulo-ventana">Cómo jugar</h2><p>«¿Recuerdas nuestro primer pilar? Te cuento el truco otra vez».</p>
        <ol>${ayuda.map(t=>"<li>"+t+"</li>").join("")}</ol>${accion("cerrar","Entendido")}</div>`);Sonido.tocar("dialogo");break;
    case "consejo":
      consejo=(consejo+1)%(ayuda.length+1);
      document.querySelector("#texto-guia").textContent=consejo?ayuda[consejo-1]:estado.guia;
      document.querySelector("#anuncio").textContent=document.querySelector("#texto-guia").textContent;break;
    case "preguntar-reinicio": confirmar();break;
    case "anterior":
      if(!completarEscritura() && pasoLocal>0) {pasoLocal--;pintarHistoria();}
      break;
    case "completar": completarEscritura();break;
    case "continuar":
      if(["historia","epilogo"].includes(estado.pantalla)) {
        if(completarEscritura()) break;
        if(pasoLocal<estado.paso) {pasoLocal++;pintarHistoria();break;}
      }
      pedir("continuar");break;
    case "reiniciar": pedir("reiniciar");break;
    case "reconectar": pedir("estado");break;
    case "cerrar": cerrarVentana();break;
  }
});
ventana.addEventListener("cancel",e=>{
  if(dialogoActual==="resultado") e.preventDefault();else dialogoActual="";
});

function cancelarArrastre() {
  // Encargada de devolver el disco al poste si sueltas mal o cancelas.
  if(!arrastre) return;
  arrastre.fantasma.remove();
  arrastre.disco.classList.remove("en-mano");
  app.querySelector(".sobre")?.classList.remove("sobre");
  arrastre=null;
}
const torreEn = e => document.elementFromPoint(e.clientX,e.clientY)?.closest(".torre");
app.addEventListener("pointerdown",e=>{
  // Encargada de tomar el disco de arriba para arrastrarlo.
  if(ocupado || arrastre || e.button!==0 || estado?.pantalla!=="juego") return;
  const torre=e.target.closest(".torre");
  if(!torre) return;
  let disco=e.target.closest(".disco");
  if(!disco){
    const cima=torre.querySelector(".cima"), caja=cima?.getBoundingClientRect();
    if(caja && e.clientY>=caja.top-15 && e.clientY<=caja.bottom && e.clientX>=caja.left-6 && e.clientX<=caja.right+6) disco=cima;
  }
  if(!disco) {
    aviso(estado.torres[torre.dataset.torre].length?"Toma el disco superior para arrastrarlo.":"Esta torre está vacía. Puedes soltar un disco aquí.");
    return;
  }
  if(!disco.classList.contains("cima")) {aviso("Ese disco está cubierto. Solo puedes mover el disco superior.",true);return;}
  e.preventDefault();
  origenTeclado=null;
  app.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed","false");
  const caja=disco.getBoundingClientRect(),fantasma=disco.cloneNode();
  fantasma.className="fantasma";fantasma.setAttribute("aria-hidden","true");
  Object.assign(fantasma.style,{width:caja.width+"px",height:caja.height+"px",left:caja.left+"px",top:caja.top+"px"});
  document.body.append(fantasma);disco.classList.add("en-mano");
  arrastre={id:e.pointerId,origen:torre.dataset.torre,disco,fantasma,dx:e.clientX-caja.left,dy:e.clientY-caja.top};
  torre.setPointerCapture(e.pointerId);
  aviso("Suelta el disco en la torre que elijas.");
});
app.addEventListener("pointermove",e=>{
  if(arrastre?.id!==e.pointerId) return;
  arrastre.fantasma.style.left=(e.clientX-arrastre.dx)+"px";
  arrastre.fantasma.style.top=(e.clientY-arrastre.dy)+"px";
  const destino=torreEn(e);
  app.querySelector(".sobre")?.classList.remove("sobre");
  if(destino && destino.dataset.torre!==arrastre.origen) destino.classList.add("sobre");
});
app.addEventListener("pointerup",e=>{
  // Encargada de soltar el disco y pedir el movimiento a Python.
  if(arrastre?.id!==e.pointerId) return;
  const destino=torreEn(e)?.dataset.torre, origen=arrastre.origen, disco=Number(arrastre.disco.dataset.disco);
  cancelarArrastre();
  if(!destino) aviso("Suelta el disco dentro de una de las tres torres.",true);
  else pedir("mover",{origen,destino,disco});
});
function cancelarGesto() {
  if(arrastre){cancelarArrastre();aviso("Arrastre cancelado. El disco vuelve a su sitio.");}
}
app.addEventListener("pointercancel",cancelarGesto);
app.addEventListener("lostpointercapture",cancelarGesto);
window.addEventListener("blur",cancelarGesto);
document.addEventListener("keydown",e=>{
  if(e.key==="Escape" && !ventana.open) {
    cancelarGesto();
    if(origenTeclado) aviso("Selección cancelada. Elige otro disco.");
    origenTeclado=null;
    app.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed","false");
  }
});
app.addEventListener("click",e=>{
  // Encargada del teclado: primer clic elige disco, segundo clic elige torre.
  const t=e.target.closest(".torre");
  if(!t || e.detail!==0 || ocupado || estado.pantalla!=="juego") return;
  const id=t.dataset.torre;
  if(origenTeclado) {
    const origen=origenTeclado;origenTeclado=null;
    pedir("mover",{origen,destino:id,disco:estado.torres[origen].at(-1)});
  } else if(estado.torres[id].length) {
    origenTeclado=id;t.setAttribute("aria-pressed","true");aviso("Disco seleccionado. Elige la torre donde quieres soltarlo.");
  } else aviso("La torre está vacía. Elige una que tenga discos.",true);
});
function precargarImagen(ruta) {
  // Encargada de cargar un fondo antes de quitar la pantalla de carga.
  return new Promise(resolver => {
    const img = new Image();
    img.onload = img.onerror = resolver;
    img.src = ruta;
  });
}

async function iniciarJuego() {
  // Encargada de cargar imágenes y el estado, y luego mostrar el mapa.
  const pantalla = document.querySelector("#pantalla-carga");
  if (!pantalla) {
    await pedir("estado");
    return;
  }
  const relleno = document.querySelector("#carga-relleno");
  const textoPorcentaje = document.querySelector("#carga-porcentaje");
  const textoEstado = document.querySelector("#carga-estado");
  const barra = pantalla.querySelector(".carga-barra");
  const recursos = [
    "/img/pixel/mapa.png",
    "/img/viajera.png",
    "/img/pixel/historia_00_reino.png",
    "/img/pixel/santuario.png",
    "/img/pixel/fondo_minas.png",
    "/img/pixel/fondo_ciudad.png",
    "/img/pixel/fondo_ruinas.png",
    "/img/pixel/fondo_final.png",
  ];
  const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const inicio = performance.now();
  const duracionMinima = reducido ? 0 : 850;
  let completados = 0;
  const total = recursos.length + 2; // Imágenes + fuente + estado inicial
  let progresoVisual = 0;

  const marcar = (mensaje) => {
    completados++;
    if (mensaje) textoEstado.textContent = mensaje;
  };
  const actualizarBarra = (valor) => {
    const pct = Math.min(100, Math.max(0, Math.round(valor)));
    relleno.style.width = pct + "%";
    textoPorcentaje.textContent = pct + "%";
    barra.setAttribute("aria-valuenow", String(pct));
  };

  let animando = true;
  const animar = () => {
    if (!animando) return;
    const limiteTiempo = duracionMinima ? Math.min(1, (performance.now() - inicio) / duracionMinima) : 1;
    const objetivo = Math.min(100, (completados / total) * 100, limiteTiempo * 100);
    progresoVisual += (objetivo - progresoVisual) * 0.25;
    if (objetivo - progresoVisual < 0.4) progresoVisual = objetivo;
    actualizarBarra(progresoVisual);
    requestAnimationFrame(animar);
  };
  requestAnimationFrame(animar);

  const esperaFuente = (document.fonts ? document.fonts.ready : Promise.resolve())
    .catch(() => {})
    .then(() => marcar("Preparando tipografía…"));
  const esperaEstado = pedir("estado").then(() => marcar("Sincronizando campaña…"));
  const esperasImagenes = recursos.map(ruta =>
    precargarImagen(ruta).then(() => marcar("Cargando escenarios…"))
  );

  await Promise.all([esperaFuente, esperaEstado, ...esperasImagenes]);
  const restante = duracionMinima - (performance.now() - inicio);
  if (restante > 0) await new Promise(r => setTimeout(r, restante));

  animando = false;
  actualizarBarra(100);
  textoEstado.textContent = estado ? "¡Reino listo!" : "Sin conexión con el servidor";
  await new Promise(r => setTimeout(r, reducido ? 0 : 180));
  pantalla.classList.add("lista");
  pantalla.setAttribute("aria-hidden", "true");
  setTimeout(() => pantalla.remove(), 450);
}

iniciarJuego();
