const positioning = {
  "island-ridge":["premium","精品产区 · 高端主线","冷绿、雾白和炭灰，配简洁大字与较深的远山。高价位需要能核实的产区和批次信息，画面提供第一眼的产地印象。"],
  "island-trace":["friendly","精品入门 · 清晰可信","暖纸色、咖啡果红和圆角图片。用四个能看懂的细节把产地故事讲得亲近，适合第一次尝试精品咖啡的人。"],
  "sumeli":["editorial", "精品产区 · 清楚可追溯", "雾绿、纸白和浅灰呼应地图与地形。适合先看产区、再按风味挑选豆款的人群。"],
  "ronatra":["friendly", "批次精选 · 鲜果记忆", "咖啡果红、浅杏和暖棕来自鲜果和纸质批次卡。适合尝鲜和喜欢按批次、风味选豆的人。"],
  "baralum":["premium", "精品焙香 · 温和礼赠", "炭棕与铜色让人想到焙豆和暖光，薄雾给画面留出呼吸感。适合重视烘焙香气和礼盒质感的人。"],
  "notes-from-sumatra":["editorial","生活方式 · 温和礼赠","奶油纸张、木色与疏朗留白像一份可以收藏的咖啡笔记。适合慢节奏内容、挂耳和小批次礼盒。"],
  "island-axis":["premium","现代精品 · 清晰有序","用深灰绿、硬边裁切和路线意象呈现结构感。全系列可以用统一的产区字段，吸引愿意比较豆款的顾客。"],
  "barisan-ridge":["premium","山地专题 · 专业产区","深山绿与地貌大景形成专业调性。近景咖啡果提供产品触点，产地与山脉的关系由真实来源支持。"]
};
const recommendations={
  "island-ridge":"主品牌备选",
  "island-trace":"主品牌优先评审",
  "sumeli":"主品牌优先评审",
  "ronatra":"主品牌批次方向",
  "baralum":"主品牌焙香方向",
  "notes-from-sumatra":"挂耳及礼盒系列",
  "island-axis":"创意备选",
  "barisan-ridge":"产区专题"
};
const byId = (id) => document.getElementById(id);
const copy = (id,value) => { byId(id).textContent=value; };
const panels = [
  ["名称含义","meaning"],["为什么这样取","why"],["核心卖点","sell"],["市场与视觉","position"],["初筛线索","check"]
];
const channels = ["电商首屏","豆袋信息","内容传播"];
const displayName = (candidate) => candidate[candidate.primary];
const translation = (candidate) => {
  if (candidate.en === candidate.ind) return "英文／印尼文 " + candidate.en;
  return candidate.primary === "ind" ? "英文 " + candidate.en : "印尼文 " + candidate.ind;
};
const asset = (name) => window.inlineAssets?.[name] || name;
let active=0, activeTab=0, activeScenario=0;
const node = (tag,text,cls) => {
  const el=document.createElement(tag);
  if(text)el.textContent=text;
  if(cls)el.className=cls;
  return el;
};
function controls(container, values, selected, handler, css) {
  const root=byId(container);
  root.replaceChildren(...values.map((value,i)=>{
    const button=node("button",typeof value==="string"?value:null,css);
    if (typeof value!=="string") {
      button.append(node("strong",value.zh),node("span",displayName(value)));
    }
    button.type="button";button.setAttribute("aria-pressed",String(i===selected));
    button.addEventListener("click",()=>handler(i));
    return button;
  }));
}
function selection(container,index) {
  [...byId(container).children].forEach((element,i)=>element.setAttribute("aria-pressed",String(i===index)));
}
function renderDetail() {
  const n=names[active], [title,key]=panels[activeTab];
  const content=key==="position"?positioning[n.id][2]:n[key];
  const target=byId("detailPanel");
  target.replaceChildren(node("h3",key==="position"?positioning[n.id][1]:title));
  if(key==="meaning"){
    const terms=["中文 · "+n.zh,"英文 · "+n.en,"印尼文 · "+n.ind,"取名理由"];
    const breakdown=node("dl",null,"meaning-breakdown");
    breakdown.append(...n.breakdown.map((description,index)=>{
      const row=node("div",null,"meaning-row");
      row.append(node("dt",terms[index]),node("dd",description));
      return row;
    }));
    target.append(breakdown);
  }else{
    target.append(node("p",content));
  }
  if(key==="meaning" && n.meaningLinks){
    const sources=node("div",null,"meaning-sources");
    for(const [label,url] of n.meaningLinks){
      const link=node("a",label);link.href=url;link.target="_blank";link.rel="noopener";
      sources.append(link);
    }
    target.append(sources);
  }
  if(key==="check" && n.link){
    const link=node("a","查看公开线索");link.href=n.link;link.target="_blank";link.rel="noopener";
    target.append(link);
  }
  selection("tabs",activeTab);
}
function renderScenario() {
  const [headline,body]=names[active].scenarios[activeScenario];
  byId("sample").replaceChildren(node("strong",headline),node("p",body));
  selection("scenarios",activeScenario);
}
function selectVisual(i) {
  const [title,caption]=names[active].ideas[i];
  [...byId("collage").children].forEach((button,index)=>{
    button.classList.toggle("selected",i===index);
    button.setAttribute("aria-pressed",String(i===index));
  });
  copy("tileTitle",title);copy("tileCopy",caption);
}
function setActive(i) {
  active=i;
  const n=names[i];
  document.documentElement.style.setProperty("--accent",n.color);
  document.documentElement.style.setProperty("--tint",n.tint);
  document.body.dataset.mood=positioning[n.id][0];
  copy("context",recommendations[n.id]+" · "+n.angle);
  copy("position",positioning[n.id][1]);copy("chineseName",n.zh);copy("name",n.en);
  copy("englishLabel",n.enLabel || "英文");copy("indonesianName",n.ind);copy("hook",n.hook);copy("lede",n.lede);
  byId("collage").replaceChildren(...n.ideas.map(([title,caption],index)=>{
    const button=node("button",null,"tile");button.type="button";
    button.setAttribute("aria-label",title+"，"+caption);
    const filename=n.id+"-mood-"+(index+1)+".jpg";
    const photo=node("img",null,"tile-img");
    photo.alt="";
    photo.decoding="async";
    const image=asset(filename);
    if(image!==filename) photo.addEventListener("error",()=>{photo.src=filename;},{once:true});
    photo.src=image;
    button.append(photo);button.addEventListener("click",()=>selectVisual(index));
    return button;
  }));
  selection("names",i);selectVisual(0);renderDetail();renderScenario();
}
function openCompare() {
  const root=byId("compareColumns");
  root.replaceChildren(...[active,active===1?0:1].map((initial,side)=>{
    const card=node("article");
    const select=node("select");select.setAttribute("aria-label",side===0?"左侧候选":"右侧候选");
    select.append(...names.map((x,i)=>{const option=node("option",x.zh+" / "+displayName(x));option.value=String(i);return option;}));
    const body=node("div");
    const update=()=>{
      const n=names[Number(select.value)], view=positioning[n.id];
      body.replaceChildren(node("h3",n.zh),node("p",displayName(n),"comparison-english"),node("p",translation(n)),node("p",recommendations[n.id]+" · "+view[1]),node("b",n.hook),node("p",n.meaning),node("p",n.sell),node("p",n.check));
    };
    select.value=String(initial);select.addEventListener("change",update);update();card.append(select,body);return card;
  }));
  byId("compareDialog").showModal();
}
function openNameTable() {
  const dialog=byId("nameTableDialog");
  byId("nameTableBody").replaceChildren(...names.map((n,i)=>{
    const tr=node("tr");
    const brand=node("button",n.zh);
    brand.type="button";brand.append(node("small",displayName(n)),node("small",recommendations[n.id]));
    brand.addEventListener("click",()=>{setActive(i);dialog.close();byId("names").children[i].focus();});
    const label=node("td");label.append(brand);
    const languages=node("td",(n.enLabel || "英文")+" "+n.en);languages.append(node("small","印尼文 "+n.ind));
    const check=node("td",n.check);
    if(n.link){const link=node("a"," 查阅来源");link.href=n.link;link.target="_blank";link.rel="noopener";check.append(link);}
    tr.append(node("td",String(i+1).padStart(2,"0")),label,node("td",n.gloss),languages,node("td",n.sell),check);
    return tr;
  }));
  dialog.showModal();
}
controls("names",names,0,setActive,"nav-name");
controls("tabs",panels.map(x=>x[0]),0,i=>{activeTab=i;renderDetail();},"tab");
controls("scenarios",channels,0,i=>{activeScenario=i;renderScenario();},"plain");
byId("compareOpen").addEventListener("click",openCompare);
byId("nameTableOpen").addEventListener("click",openNameTable);
byId("detailsJump").addEventListener("click",()=>{activeTab=1;renderDetail();byId("details").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});byId("tabs").children[1].focus({preventScroll:true});});
byId("posterOpen").addEventListener("click",()=>{
 const n=names[active];copy("posterTitle",n.zh+" / "+displayName(n));
 const photo=byId("posterImg");
 photo.src=byId("collage").querySelector(".selected img").src;
 photo.alt=byId("tileTitle").textContent;
 byId("posterDialog").showModal();
});
setActive(0);
