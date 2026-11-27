// Genera las tablas de datos de INFORME_FDD_PRESENTACION.md.
// Uso:  node src/gen_tablas_informe.js > /ruta/tablas.md
const fs=require("fs"),vm=require("vm"),path=require("path");
const RAIZ=path.resolve(__dirname,"..");const ctx={console:console};vm.createContext(ctx);
for(const f of ["fdd-modelo.js","fdd-motor.js","fdd-escenarios.js"])
  vm.runInContext(fs.readFileSync(path.join(RAIZ,"entrega_3d",f),"utf8"),ctx,{filename:f});
vm.runInContext("globalThis.F=FDD;globalThis.D=FDD_DATOS;globalThis.E=FDD_ESCENARIOS;",ctx);
const F=ctx.F,D=ctx.D,E=ctx.E;
const c=(x,n)=>(typeof x==="number"?x.toFixed(n===undefined?4:n):String(x)).replace(".",",");
const P=s=>console.log(s);

P("<!-- GENERADO por src/gen_tablas_informe.js — no editar a mano -->");

P("\n### b) Los once residuos\n");
P("| residuo | variable derivada | fórmula | unidad | sensores que lo forman | ubicación física de esos sensores |");
P("|---|---|---|---|---|---|");
const SEN=F.sensores();
for(const k of D.modelo.columnas_entrada){
  const r=F.residuos()[k];
  const ub=r.sensores.map(s=>SEN[s].ubicacion).filter((v,i,a)=>a.indexOf(v)===i);
  P("| `"+k+"` | "+r.nombre+" | "+r.formula_variable+" | "+
    (D.malla.unidades_residuos[k]||"—")+" | "+r.sensores.map(s=>"`"+s+"`").join(", ")+
    " | "+ub.join(" · ")+" |");
}

P("\n### c) Los trece sensores, su ruido y dónde van montados\n");
P("| sensor | magnitud | unidad | σ de ruido | ubicación física |");
P("|---|---|---|---|---|");
for(const k in SEN){const s=SEN[k];
  P("| `"+k+"` | "+s.nombre+" | "+s.unidad+" | "+s.sigma_descripcion.replace(".",",")+
    " | "+s.ubicacion+" |");}

P("\n### Banda de ruido por residuo (puntos sanos)\n");
const B=F.banda();
P("Medida sobre los "+B.nodos_sanos+" nodos sanos del dominio × "+B.realizaciones+
  " realizaciones = "+B.por_residuo.res_SH_evap.n+" muestras. En un punto sano el");
P("residuo limpio es **exactamente cero**, así que esto es solo ruido de instrumento");
P("propagado más desafinación del gemelo. Fuente: `"+B.fuente+"`.\n");
P("| residuo | unidad | media | σ | p95 de \\|r\\| | máx \\|r\\| |");
P("|---|---|---|---|---|---|");
for(const k of D.modelo.columnas_entrada){const x=B.por_residuo[k];
  P("| `"+k+"` | "+(x.unidad||"—")+" | "+c(x.media)+" | "+c(x.sigma)+" | "+
    c(x.p95)+" | "+c(x.max)+" |");}

P("\n### e) Las once clases\n");
P("| clase | nombre en pantalla | componente | parámetro degradado | residuo característico | origen en el código |");
P("|---|---|---|---|---|---|");
for(const k of D.modelo.clases){const x=F.clases()[k];
  P("| `"+k+"` | "+x.nombre+" | "+x.componente+" | "+x.parametro_degradado+" | `"+
    (x.residuo_caracteristico||"—")+"` | `"+x.origen+"` |");}

P("\n### f) Tabla de signos esperados\n");
P("+1 el residuo sube, −1 baja, 0 no se mueve de forma apreciable, celda vacía = sin");
P("signo predicho para esa clase. Verificada SIN ruido y en todo el dominio por");
P("`tests/test_firmas.py`.\n");
const cols=D.modelo.columnas_entrada;
P("| clase | "+cols.map(k=>"`"+k.replace("res_","")+"`").join(" | ")+" |");
P("|---|"+cols.map(()=>"---").join("|")+"|");
for(const k of D.modelo.clases){
  const f=F.clases()[k].firma;
  P("| `"+k+"` | "+cols.map(col=>{
    if(!Object.prototype.hasOwnProperty.call(f,col))return "";
    return f[col]>0?"+1":(f[col]<0?"−1":"0");}).join(" | ")+" |");
}

P("\n### i) Punto sano de referencia: 30 °C y carga 0,70\n");
const s=F.simular({tAire:30,hr:80,carga:0.70,falla:"sano",severidad:0,semilla:0});
P("| magnitud | valor | unidad | de dónde sale |");
P("|---|---|---|---|");
const est=s.estado;
const filas=[
 ["Presión de succión",c(s.sensores[0].medido),"psig","sensor `P_suc` de la malla"],
 ["Presión de descarga",c(s.sensores[1].medido),"psig","sensor `P_des` de la malla"],
 ["Presión de succión (abs)",c(est.P_succion_kPa,1),"kPa","estado del ciclo, `P1_kPa`"],
 ["Presión de descarga (abs)",c(est.P_descarga_kPa,1),"kPa","estado del ciclo, `P2_kPa`"],
 ["Temperatura de evaporación",c(est.T_evaporacion_C,2),"°C","estado del ciclo, `T4_C`"],
 ["Temperatura de condensación",c(est.T_condensacion_C,2),"°C",
  "saturación del R-134a a P_descarga, CoolProp, campo `T_cond_sat_C`"],
 ["Temperatura de condensación del refrigerante",c(est.T_condensacion_refrigerante_C,2),"°C",
  "la que resuelve el solver, campo `T_cond_ref_C`. Igual a la anterior salvo en `incondensables`"],
 ["Temperatura del líquido",c(est.T_liquido_C,2),"°C",
  "sensor `T_liq`, campo `T3_C`. **La versión 1.0.0 rotulaba ESTE valor como condensación**"],
 ["Approach del condensador al aire",c(est.T_condensacion_C-30,2),"K",
  "T_condensación − tAire. Con el valor equivocado daba 4,81 K, que ningún condensador de aire da"],
 ["Agua helada, entrada",c(est.T_agua_entrada_C,2),"°C","sensor `T_agua_in_ev`"],
 ["Agua helada, salida",c(est.T_agua_salida_C,2),"°C","sensor `T_agua_out_ev` (consigna 7,0)"],
 ["Caudal de agua helada",c(est.caudal_agua_kg_s,2),"kg/s","`m_w_ev` de `config/params.py`"],
 ["Aire al condensador, entrada",c(s.sensores[11].medido,1),"°C","entrada `tAire`"],
 ["Aire al condensador, salida",c(s.sensores[12].medido,2),"°C","sensor `T_air_out_cd`"],
 ["Temperatura de descarga",c(s.sensores[4].medido,2),"°C","sensor `T_des`"],
 ["Temperatura de líquido",c(s.sensores[5].medido,2),"°C","sensor `T_liq`"],
 ["Caudal de refrigerante",c(est.caudal_refrigerante_kg_s,3),"kg/s","estado del ciclo, `m_r`"],
 ["Potencia eléctrica",c(est.W_elec_W,0),"W","sensor `W_elec`"],
 ["Corriente media",c(s.sensores[6].medido,1),"A","sensor `I_avg`"],
 ["Capacidad frigorífica",c(est.Q_evaporador_W,0),"W","estado del ciclo, `Q_L_W`"],
 ["COP",c(est.COP,3),"—","estado del ciclo, `COP`"],
 ["Capacidad del compresor",c(est.y_capacidad,3),"—","estado del ciclo, `y_capacidad`"],
];
for(const f of filas)P("| "+f[0]+" | "+f[1]+" | "+f[2]+" | "+f[3]+" |");

P("\n### h) Los seis escenarios\n");
P("| # | escenario | entradas | lo que devuelve | regla con la que se eligió |");
P("|---|---|---|---|---|");
E.forEach((e,i)=>{
  const en=e.entradas;
  const ent="T="+c(en.tAire,0)+" °C, carga "+c(en.carga,2)+", `"+en.falla+"`"+
    (en.falla==="sano"?"":", sev. "+c(en.severidad,2))+", semilla "+en.semilla+
    (e.opciones.ruido?"":", **sin ruido**");
  let res;
  if(e.esperado.rechazo)res="**se niega**: `"+e.esperado.rechazo+"`";
  else{res="`"+e.esperado.clase+"` · confianza "+c(e.esperado.confianza)+
    (e.esperado.acierta?" · acierta":" · **se equivoca** (verdad: `"+e.esperado.clase_verdadera+"`)");
    if(e.esperado.persistencia){for(const n in e.esperado.persistencia){
      const p=e.esperado.persistencia[n];
      res+="<br>"+n+": "+(p.decision?"`"+p.decision+"`":"**no emite**");}}}
  P("| "+(i+1)+" | "+e.titulo+" | "+ent+" | "+res+" | "+e.regla_de_seleccion+" |");
});

P("\n### j) Dominio y marcas\n");
const dm=F.dominio();
P("| eje | dominio de entrenamiento | malla precalculada | margen hasta el rechazo duro |");
P("|---|---|---|---|");
P("| temperatura del aire | "+c(dm.entrenamiento.tAire_C[0],0)+" – "+c(dm.entrenamiento.tAire_C[1],0)+
  " °C | "+c(dm.malla.tAire_C[0],0)+" – "+c(dm.malla.tAire_C[1],0)+" °C | "+
  c(dm.malla.margen_extrapolacion.tAire_C[0],0)+" – "+c(dm.malla.margen_extrapolacion.tAire_C[1],0)+" °C |");
P("| carga | "+c(dm.entrenamiento.carga[0],2)+" – "+c(dm.entrenamiento.carga[1],2)+
  " | "+c(dm.malla.carga[0],2)+" – "+c(dm.malla.carga[1],2)+" | "+
  c(dm.malla.margen_extrapolacion.carga[0],2)+" – "+c(dm.malla.margen_extrapolacion.carga[1],2)+" |");
P("| humedad relativa | "+c(dm.entrenamiento.hr_pct[0],0)+" – "+c(dm.entrenamiento.hr_pct[1],0)+
  " % | fija al "+c(dm.malla.hr_fija_pct,0)+" % | no aplica |");
P("\nNodos de temperatura: "+dm.malla.nodos_tAire.map(x=>c(x,0)).join(", ")+" °C.  ");
P("Nodos de carga: "+dm.malla.nodos_carga.map(x=>c(x,2)).join(", ")+".  ");
P("Severidades: "+dm.malla.severidades.map(x=>c(x,2)).join(", ")+".");

P("\n### Motivos de rechazo, con su texto exacto\n");
P("| motivo | texto que devuelve el motor |");
P("|---|---|");
for(const k in F.motivos)P("| `"+k+"` | "+F.motivos[k]+" |");
