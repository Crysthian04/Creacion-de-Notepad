// Prueba los cuatro defectos de la auditoría del punto 1, uno por uno.
// Uso:  node src/prueba_defectos.js
const fs=require("fs"),vm=require("vm"),path=require("path");
const RAIZ=path.resolve(__dirname,"..");const ctx={console:console};vm.createContext(ctx);
for(const f of ["fdd-modelo.js","fdd-motor.js"])
  vm.runInContext(fs.readFileSync(path.join(RAIZ,"entrega_3d",f),"utf8"),ctx,{filename:f});
vm.runInContext("globalThis.F=FDD;",ctx);
const F=ctx.F,D=ctx.FDD_DATOS!==undefined?null:null;
const d4=x=>Number(x.toFixed(4));
let fallos=0;
const chk=(n,a,b)=>{const ok=JSON.stringify(a)===JSON.stringify(b);
  if(!ok)fallos++;console.log("   "+(ok?"OK  ":"MAL ")+n+"  obtenido="+JSON.stringify(a)+
  (ok?"":"  esperado="+JSON.stringify(b)));return ok;};

console.log("DEFECTO (a) — buscarCelda saturaba en el borde sin avisar de extrapolación.");
console.log("  Antes: una consulta a 40 °C devolvía el valor de 36 °C como si fuera válido.");
const s1=F.simular({tAire:36.5,hr:80,carga:0.70,falla:"sano",severidad:0,semilla:0});
chk("36,5 °C (dentro del margen) avisa",s1.avisos.some(a=>a.indexOf("fuera de la malla")>=0),true);
chk("36,5 °C marca extrapolado",s1.estado.extrapolado,true);
chk("36,5 °C se niega por dominio",s1.rechazo.motivo,"fuera_de_rango");
const s2=F.simular({tAire:48,hr:80,carga:0.70,falla:"sano",severidad:0,semilla:0});
chk("48 °C (fuera del margen) no devuelve estado",s2.estado,null);
chk("48 °C se niega por malla",s2.rechazo.motivo,"fuera_de_malla");
console.log("  => CORREGIDO: nunca se sirve un borde en silencio.");

console.log("\nDEFECTO (b) — diagnosticar() usaba UN solo sorteo de ruido fijo de la malla.");
console.log("  Antes: res_ruidoso_* era una única realización; dos lecturas del mismo");
console.log("  punto daban siempre lo mismo, así que la persistencia no existía.");
const base={tAire:30,hr:80,carga:0.70,falla:"condensador_sucio",severidad:0.15};
const vistos=[];
for(let r=0;r<6;r++){const s=F.simular(Object.assign({},base,{semilla:r}));
  vistos.push(d4(s.residuosMapa.res_SH_evap));}
chk("6 realizaciones distintas",new Set(vistos).size,6);
console.log("      res_SH_evap por realización: "+vistos.join("  "));
chk("semilla 0 y 6 dan la misma (semilla % 6)",
  d4(F.simular(Object.assign({},base,{semilla:6})).residuosMapa.res_SH_evap),vistos[0]);
chk("semilla 13 -> realización 1",
  F.simular(Object.assign({},base,{semilla:13})).entradas.realizacion,1);
const sb=F.simular(Object.assign({},base,{semilla:0}));
chk("diagnosticarN(6) usa las 6",F.diagnosticarN(sb,{},6).lecturas.length,6);
chk("diagnosticarN topa en 6",F.diagnosticarN(sb,{},99).N,6);
console.log("  => CORREGIDO: 6 realizaciones por nodo, elegidas por `semilla % 6`.");

console.log("\nDEFECTO (c) — guarda de capacidad: 567 nodos marcados `ciclado`.");
console.log("  Nota sobre los números: el Word dice 519. Allí se contaron los nodos");
console.log("  con y_capacidad < y_min sobre las 4 620 ranuras del array, duplicados");
console.log("  de `sano` incluidos, y salen exactamente 519. Los marcados `ciclado`");
console.log("  son 623 sobre esas mismas 4 620 ranuras y 567 sobre las 4 284");
console.log("  alcanzables (a `sano` solo se le consulta la severidad 0). Los 519 son");
console.log("  un subconjunto de los 623. El número que usa este motor es 567.");
console.log("  NO corregido, por decisión del proyecto: exige tocar src/ciclo.py.");
console.log("  Causa raíz: en src/ciclo.py:571-581 la bandera `ciclado` se pone ANTES");
console.log("  del reintento a y_min, y el reintento se rechaza porque");
console.log("  _lado_secundario deriva T_ret = T_sp + Q_load/c_ev, un supuesto de");
console.log("  consigna que no puede cumplirse mientras la máquina cicla:");
console.log("  residuo_controlado ~ 1e-12 frente a r2(y_min) ~ 5e-2, y la aceptación");
console.log("  pide < 1e-4.  Mitigación: esos nodos quedan todos por debajo de");
console.log("  carga 0,40, o sea fuera del dominio de entrenamiento, y el motor se");
console.log("  niega allí antes de clasificar. Se comprueba que la valla aguanta:");
let ciclados=0,cubiertos=0,nodosCic=[];
const dm=F.dominio();
for(const t of dm.malla.nodos_tAire)for(const q of dm.malla.nodos_carga)
 for(const cl of dm.clases)for(const sv of (cl==="sano"?[0]:dm.malla.severidades)){
  const s=F.simular({tAire:t,hr:80,carga:q,falla:cl,severidad:sv,semilla:0});
  if(s.estado&&s.estado.ciclado){ciclados++;
    if(s.rechazo)cubiertos++;else nodosCic.push([t,q,cl,sv]);}
 }
chk("nodos `ciclado` cubiertos por un rechazo",cubiertos+"/"+ciclados,ciclados+"/"+ciclados);
console.log("      nodos ciclados que el motor dejaría clasificar: "+nodosCic.length);
console.log("      traza de tres de ellos (todos con carga < 0,40):");
let mostrados=0;
for(const t of dm.malla.nodos_tAire){for(const q of dm.malla.nodos_carga){
  if(mostrados>=3)break;
  const s=F.simular({tAire:t,hr:80,carga:q,falla:"sano",severidad:0,semilla:0});
  if(s.estado&&s.estado.ciclado){
    console.log("        T="+t+" °C  carga="+q+"  fracción_marcha="+
      d4(s.estado.fraccion_marcha)+"  rechazo="+(s.rechazo?s.rechazo.motivo:"NINGUNO"));
    mostrados++;}
 }if(mostrados>=3)break;}
console.log("  => DOCUMENTADO Y CERCADO, no corregido.");

console.log("\nDEFECTO (d) — ¿el muestreo LHS de entrenamiento incluyó cargas < 0,40?");
console.log("  Respuesta: NO. El dominio de entrenamiento declarado es carga");
console.log("  ["+dm.entrenamiento.carga.join(", ")+"], fuente "+dm.entrenamiento.fuente+".");
console.log("  La malla SÍ baja a "+dm.malla.nodos_carga[0]+" para poder dibujar la zona,");
console.log("  pero el clasificador nunca vio nada por debajo de "+dm.entrenamiento.carga[0]+".");
const bajas=dm.malla.nodos_carga.filter(q=>q<dm.entrenamiento.carga[0]);
console.log("  Nodos de malla por debajo del dominio: "+bajas.join(", "));
let okBajas=true;
for(const q of bajas){
  const s=F.simular({tAire:30,hr:80,carga:q,falla:"condensador_sucio",severidad:0.55,semilla:0});
  if(!s.rechazo||s.rechazo.motivo!=="fuera_de_rango")okBajas=false;
}
chk("todas las cargas < 0,40 se niegan por `fuera_de_rango`",okBajas,true);
console.log("  => CORREGIDO: el motor se niega en toda la franja no entrenada.");

console.log("\n"+(fallos===0?"TODAS LAS COMPROBACIONES PASAN":fallos+" COMPROBACIONES FALLAN"));
process.exit(fallos===0?0:1);
