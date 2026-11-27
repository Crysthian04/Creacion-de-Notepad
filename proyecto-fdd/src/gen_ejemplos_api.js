// Genera los ejemplos reales de entrada/salida de INFORME_FDD_PRESENTACION.md.
// Uso:  node src/gen_ejemplos_api.js
const fs=require('fs'),vm=require('vm');const c={console};vm.createContext(c);
for(const f of ['fdd-modelo.js','fdd-motor.js'])
 vm.runInContext(fs.readFileSync('entrega_3d/'+f,'utf8'),c,{filename:f});
vm.runInContext('globalThis.F=FDD;',c);const F=c.F;
const J=(x,n)=>JSON.stringify(x,null,n===undefined?1:n);
const r4=o=>JSON.parse(JSON.stringify(o,(k,v)=>typeof v==='number'&&!Number.isInteger(v)?Number(v.toFixed(4)):v));

console.log('**`dominio()`**\n');console.log('```json\n'+J(r4(F.dominio()))+'\n```');

const s=F.simular({tAire:30,hr:80,carga:0.70,falla:'condensador_sucio',severidad:0.55,semilla:2});
console.log('\n**`simular(...).estado`**\n');console.log('```json\n'+J(r4(s.estado))+'\n```');
console.log('\n**`simular(...).sensores[0] y [4]`**\n');
console.log('```json\n'+J(r4([s.sensores[0],s.sensores[4]]))+'\n```');
console.log('\n**`simular(...).residuos[0]`**\n');console.log('```json\n'+J(r4(s.residuos[0]))+'\n```');
console.log('\n**`simular(...).residuosMapa`**\n');console.log('```json\n'+J(r4(s.residuosMapa))+'\n```');
console.log('\n**`simular(...).avisos`**\n');console.log('```json\n'+J(s.avisos)+'\n```');

const d=F.diagnosticar(s,{ruido:true});
const dd=r4(d.diagnostico);delete dd.por_clase;
console.log('\n**`diagnosticar(...).diagnostico (sin por_clase, que repite lo mismo)`**\n');
console.log('```json\n'+J(dd)+'\n```');
console.log('\n**`diagnosticar(...).diagnostico.por_clase`**\n');
console.log('```json\n'+J(r4(d.diagnostico.por_clase))+'\n```');

const sr=F.simular({tAire:30,hr:80,carga:0.30,falla:'condensador_sucio',severidad:0.55,semilla:0});
console.log('\n**`rechazo por dominio: simular(carga 0,30).rechazo`**\n');
console.log('```json\n'+J(sr.rechazo)+'\n```');
console.log('\n**`y lo que devuelve diagnosticar() con ese objeto`**\n');
const dr=F.diagnosticar(sr,{ruido:true});
console.log('```json\n'+J({diagnostico:dr.diagnostico,rechazo:dr.rechazo})+'\n```');

const s48=F.simular({tAire:48,hr:80,carga:0.70,falla:'sano',severidad:0,semilla:0});
console.log('\n**`rechazo por malla: simular(48 °C).rechazo`**\n');console.log('```json\n'+J(s48.rechazo)+'\n```');

const sp=F.simular({tAire:24,hr:80,carga:1.00,falla:'sobrecarga',severidad:0.15,semilla:0});
const p=F.diagnosticarN(sp,{},5);
console.log('\n**`diagnosticarN(..., 5)`**\n');
console.log('```json\n'+J(r4(p))+'\n```');
