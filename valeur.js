// Valeur sportive sur 100, comparable à l'intérieur d'un même poste seulement. Aucun prix ici.
const POIDS={G:{n:1,b:0},DC:{n:1,b:0},DL:{n:1,b:0},MD:{n:.85,b:.15,ref:3},MO:{n:.65,b:.35,ref:5},A:{n:.45,b:.55,ref:10}};
// Elfmeterschützen. Source : ligue1.com, article du 14/12/2026 (après la 14e journée). 8 = tireur principal, 4 = rôle partagé ou incertain.
const PEN_SRC={8:"A. El Ouazzani|D. Namaso|F. Thauvin|C. Tolisso|L. Mafouta|A. Gouiri|E. Wahi|L. Sinayoko|E. Lepaul|C. Tengstedt|R. Ripart",
4:"K. Doumbia|L. Ajorque|J. Maja|R. Fofana|A. Ueda|O. Giroud|N. Cadiou|G. Bernardeau|I. Baldé|H. Abdelli|Igor Paixão|F. Balogun|Vitinha|S. Mayulu|O. Dembélé|B. Dia|C. Harder|M. Godo|K. Diawara"};
const bonusPen=j=>{if(!POIDS[j.p].ref)return 0;const b=PEN_SRC[8].split("|").includes(j.nom)?8:PEN_SRC[4].split("|").includes(j.nom)?4:0;
 const v=PEN[cle(j)];return v===undefined?b:v?(b||8):0};
const lire=(src,libre)=>src.lots.flatMap(l=>l.split("|")).map(s=>{const f=s.split(";");return{nom:f[0],club:f[1],p:f[2],cote:+f[3],note:f[4]==="-"?null:+f[4],buts:+f[5],titu:+f[6],st:f[7]||"",libre}});
const TOUS=[...lire(LIBRES,true),...lire(POSSEDES,false)];
// Moyenne des notes par poste : sert à tempérer les notes obtenues sur peu de matchs.
const MOY={};Object.keys(POIDS).forEach(p=>{const l=TOUS.filter(j=>j.p===p&&j.note!=null&&j.titu>=50);MOY[p]=l.reduce((a,j)=>a+j.note,0)/l.length});
const cle=j=>j.nom+"|"+j.club+"|"+j.p;
let PEN={};try{PEN=JSON.parse(localStorage.getItem("mpg_pen")||"{}")||{}}catch(e){}
function valeur(j){if(j.note==null)return 0;
 const w=POIDS[j.p],t=j.titu/100,n=(t*j.note+.35*MOY[j.p])/(t+.35);
 const sn=Math.max(0,Math.min(1,(n-4.5)/1.8)),sb=w.ref?Math.min(1,j.buts/w.ref):0;
 const pen=bonusPen(j);
 return Math.min(100,Math.round(100*(w.n*sn+w.b*sb)*(.25+.75*t)+pen))}
// Rapproche un joueur d'effectif (nom court) du catalogue ; en cas d'homonymes, la cote la plus proche.
const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const ALIAS={"Damien Bourabaa":"A. Bourabaa","N. Mendes":"Nuno Mendes","Abner":"Abner Vinícius","Dro Fernández":"D. Fernández"};
function trouver(nom,poste,cote){const q=norm(ALIAS[nom]||nom),ok={G:["G"],D:["DC","DL"],M:["MD","MO"],A:["A"]}[poste];
 const c=TOUS.filter(j=>!j.libre&&ok.includes(j.p)&&(norm(j.nom)===q||norm(j.nom).endsWith(" "+q)));
 const j=c.sort((a,b)=>Math.abs(a.cote-cote)-Math.abs(b.cote-cote))[0];
 return j&&!(cote<7&&nom!=="Siwe"&&nom!=="Damien Bourabaa"&&Math.abs(j.cote-cote)>4)?j:null}
