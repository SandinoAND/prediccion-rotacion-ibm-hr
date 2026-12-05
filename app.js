const el=id=>document.getElementById(id);
function predict(model,row){
  if(!row || Object.keys(row).length!==model.features.length) throw Error('Se requieren los 41 predictores.');
  const x=model.features.map(k=>{
    if(!Number.isFinite(row[k]))throw Error('Revisa el valor de '+k);
    return Math.fround(row[k]);
  });
  let sum=0;
  for(const tree of model.trees){
    let i=0;
    while(tree[i][0]>=0){const [left,right,feature,threshold]=tree[i];i=x[feature]<=threshold?left:right;}
    sum+=tree[i][4];
  }
  return sum/model.trees.length;
}
async function init(){
 const [m,examples]=await Promise.all(['model.json','examples.json'].map(async path=>(await fetch(path)).json()));
 const show=()=>{try{
   const p=predict(m,JSON.parse(el('data').value));el('score').textContent=(100*p).toLocaleString('es-CO',{maximumFractionDigits:2})+' %';
   el('decision').textContent=p>=0.38?'Alerta de revisión: el puntaje alcanza el umbral.':'Por debajo del umbral de alerta.';
   el('err').textContent='';
 }catch(e){el('err').textContent=e.message;el('score').textContent='—';el('decision').textContent='Revisa los datos de entrada.';}};
 examples.forEach((_,i)=>el('sample').add(new Option('Registro simulado '+(i+1),i)));
 const choose=()=>{el('data').value=JSON.stringify(examples[el('sample').selectedIndex],null,2);show();};
 el('sample').onchange=choose;el('go').onclick=show;el('go').disabled=false;el('data').oninput=()=>{el('score').textContent='—';el('decision').textContent='Pulsa Calcular predicción para actualizar.';};choose();
}
if(typeof document!=='undefined')init().catch(()=>el('decision').textContent='No se pudo cargar el modelo. Recarga la página.');
if(typeof module!=='undefined')module.exports=predict;
