const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const PHONE = '201040881709';
const money = n => n.toLocaleString('ar-EG') + ' ج.م';
const toast = (() => { let t; return m => { const el = $('#toast'); el.textContent = m; el.classList.add('on'); clearTimeout(t); t = setTimeout(() => el.classList.remove('on'), 1900); }; })();

const PHOTO_BANK = {
  starters:['starters-1.jpg','starters-2.jpg','starter-fries.jpg','starter-shrimp.jpg'],
  salads:['salads-1.jpg','salads-2.jpg'],
  pizza:['pizza-2.jpg','pizza-3.jpg','pizza-4.jpg'],
  pasta:['pasta-1.jpg','pasta-2.jpg','pasta-3.jpg'],
  burger:['burger-1.jpg','burger-2.jpg','burger-3.jpg','burger-4.jpg'],
  grill:['grill-1.jpg','grill-3.jpg'],
  desserts:['desserts-1.jpg','desserts-2.jpg'],
  drinks:['drink-strawberry-lemon.jpg','drink-lemon.jpg','drink-passion.jpg','drink-latte.jpg','drink-coffee.jpg','drink-tea.jpg','drink-water.jpg','drink-mango.jpg','drink-tropical.jpg','drink-mango2.jpg']
};
const PHOTO_OVERRIDES = {'ساندوتش ستيك':'grill-3.jpg','كلوب ساندوتش':'sandwich-club.jpg','سمبوسة جبنة':'samosa.jpg','بطاطس سافورا':'starter-fries.jpg','أجنحة دجاج بالعسل':'chicken-wings.jpg','حمص بالطحينة':'hummus.jpg','ذرة بالزبدة والبارميزان':'corn.jpg','سمك فيليه بالزبدة':'fish-fillet.jpg','سلمون مشوي بالليمون':'fish-fillet.jpg','ستيك فيليه':'grill-3.jpg','ريش ضاني':'grill-1.jpg','كباب مشكل':'grill-1.jpg','دجاج بالكريمة والمشروم':'pasta-2.jpg'};
const SIZE_RULES = {
  pizza:[['صغير · 24 سم',.78],['وسط · 30 سم',1],['عائلي · 36 سم',1.42]],
  burger:[['سنجل',1],['دبل',1.48]],
  pasta:[['فردي',1],['كبير',1.42]],
  grill:[['فردي',1],['عائلي',1.75]],
  drinks:[['صغير · 250 مل',1],['وسط · 350 مل',1.28],['كبير · 500 مل',1.55]],
  salads:[['فردي',1],['كبير',1.4]],
  starters:[['فردي',1],['للمشاركة',1.55]],
  desserts:[['قطعة',1],['قطعتان',1.8]]
};
const DISHES = MENU.flatMap(cat => cat.items.map((it,i) => {
  const sandwich=cat.id==='burger'&&(it[0]==='ساندوتش ستيك'||it[0]==='كلوب ساندوتش');
  const rule=sandwich?[['عادي',1],['وجبة مع بطاطس',1.35]]:(SIZE_RULES[cat.id]||[['عادي',1]]);
  const sizes = rule.map((s,j) => ({
    key:String(j), label:s[0], price:Math.round((it[2]*s[1])/5)*5
  }));
  return {id:cat.id+'-'+i,cat:cat.id,catName:cat.name,name:it[0],desc:it[1],badge:it[3]||'',
    photo:PHOTO_OVERRIDES[it[0]] || (cat.id==='drinks' ? PHOTO_BANK.drinks[i] : PHOTO_BANK[cat.id][i % PHOTO_BANK[cat.id].length]),sizes};
}));

let activeCat = 'all';
const tabs = $('#tabs');
tabs.innerHTML = [['all','كل الأصناف']].concat(MENU.map(c => [c.id,c.name])).map(([id,n]) =>
  '<button data-c="'+id+'" class="'+(id==='all'?'on':'')+'">'+n+'</button>').join('');
tabs.addEventListener('click',e => {
  const b=e.target.closest('button[data-c]'); if(!b)return;
  activeCat=b.dataset.c; $$('button',tabs).forEach(x=>x.classList.toggle('on',x===b)); renderMenu();
});
$('#search').addEventListener('input',renderMenu);
$('#sort').addEventListener('change',renderMenu);

function renderMenu(){
  const q=$('#search').value.trim().toLocaleLowerCase('ar'), sort=$('#sort').value;
  let list=DISHES.filter(d=>(activeCat==='all'||d.cat===activeCat)&&(!q||(d.name+' '+d.desc).toLocaleLowerCase('ar').includes(q)));
  if(sort)list=[...list].sort((a,b)=>sort==='asc'?a.sizes[0].price-b.sizes[0].price:b.sizes[0].price-a.sizes[0].price);
  $('#menuGrid').innerHTML=list.map(d=>{
    const opts=d.sizes.map((s,i)=>'<option value="'+s.key+'" data-price="'+s.price+'" '+(i===0?'selected':'')+'>'+s.label+' — '+money(s.price)+'</option>').join('');
    return '<article class="dish"><img class="dish-photo" src="images/'+d.photo+'" alt="'+d.name+'" loading="lazy"><div class="dish-body">'+
      (d.badge?'<span class="badge dish-badge">'+d.badge+'</span>':'')+
      '<h4>'+d.name+'</h4><p>'+d.desc+'</p><label class="size-field"><span>اختار الحجم</span><select class="size-select">'+opts+'</select></label>'+
      '<div class="bt"><b class="item-price">'+money(d.sizes[0].price)+'</b><button class="add" data-id="'+d.id+'">أضف للسلة</button></div></div></article>';
  }).join('');
  $('#empty').hidden=list.length>0;
}
$('#menuGrid').addEventListener('change',e=>{
  const select=e.target.closest('.size-select'); if(!select)return;
  select.closest('.dish').querySelector('.item-price').textContent=money(+select.selectedOptions[0].dataset.price);
});
renderMenu();

const featuredNames=['بيبروني','ألفريدو دجاج','برجر سافورا','ستيك فيليه','تشيز كيك التوت','أصابع الموتزاريلا'];
const track=$('#sigTrack');
track.innerHTML=featuredNames.map(name=>DISHES.find(d=>d.name===name)).filter(Boolean).map(d=>
  '<article class="sig"><img class="sig-photo" src="images/'+d.photo+'" alt="'+d.name+'" loading="lazy"><div class="sig-content"><span>اختيار سافورا</span><h3>'+d.name+'</h3><p>'+d.desc+'</p><b class="pr">يبدأ من '+money(d.sizes[0].price)+'</b><button class="add" data-id="'+d.id+'">أضف للسلة</button></div></article>'
).join('');
const slide=dir=>track.scrollBy({left:dir*-320,behavior:'smooth'});
$('#sigPrev').onclick=()=>slide(-1); $('#sigNext').onclick=()=>slide(1);
let down=false,sx=0,sl=0;
track.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;down=true;sx=e.clientX;sl=track.scrollLeft;track.style.scrollSnapType='none';});
addEventListener('pointerup',()=>{if(down){down=false;track.style.scrollSnapType='';}});
track.addEventListener('pointermove',e=>{if(down)track.scrollLeft=sl-(e.clientX-sx);});

const dishById=new Map(DISHES.map(d=>[d.id,d]));
let cart={};
try{cart=JSON.parse(localStorage.getItem('savora-cart-v2')||'{}');}catch(e){}
const drawer=$('#drawer'),veil=$('#veil');
function saveCart(){localStorage.setItem('savora-cart-v2',JSON.stringify(cart));renderCart();}
function cartEntries(){return Object.entries(cart).filter(([key,qty])=>qty>0&&dishById.has(key.split('|')[0]));}
function renderCart(){
  const entries=cartEntries();
  const total=entries.reduce((sum,[key,qty])=>{const [id,sizeKey]=key.split('|');const d=dishById.get(id);return sum+d.sizes[+sizeKey].price*qty;},0);
  const count=entries.reduce((sum,[,qty])=>sum+qty,0);$('#cartCount').textContent=count;$('#cartCountLabel').textContent=count+' صنف';
  $('#cartTotal').textContent=money(total);
  $('#cartList').innerHTML=entries.length?entries.map(([key,qty])=>{
    const [id,sizeKey]=key.split('|'),d=dishById.get(id),size=d.sizes[+sizeKey];
    return '<article class="cart-line"><img src="images/'+d.photo+'" alt="'+d.name+'"><div class="cart-line-main"><div class="cart-item-title"><strong>'+d.name+'</strong><small>'+size.label+'</small></div><div class="cart-line-bottom"><div class="qty"><button data-dec="'+key+'" aria-label="تقليل الكمية">−</button><span>'+qty+'</span><button data-inc="'+key+'" aria-label="زيادة الكمية">+</button></div><b>'+money(size.price*qty)+'</b></div></div></article>';
  }).join(''):'<div class="cart-empty"><span class="cart-empty-mark">＋</span><strong>السلة لسه فاضية</strong><p>اختار طبقك وحجمه، وهتلاقيه هنا.</p><a href="#menu" class="cart-browse">شوف المنيو</a></div>';
}
function openCart(open){drawer.classList.toggle('open',open);veil.classList.toggle('on',open);drawer.setAttribute('aria-hidden',String(!open));document.body.classList.toggle('cart-open',open);}
document.addEventListener('click',e=>{
  const add=e.target.closest('.add[data-id]');
  if(add){const dish=dishById.get(add.dataset.id),select=add.closest('.dish')?.querySelector('.size-select'),sizeKey=select?select.value:'0',key=dish.id+'|'+sizeKey;cart[key]=(cart[key]||0)+1;saveCart();toast('اتضاف '+dish.name+' للسلة');openCart(true);}
  const inc=e.target.closest('[data-inc]'),dec=e.target.closest('[data-dec]');
  if(inc){cart[inc.dataset.inc]=(cart[inc.dataset.inc]||0)+1;saveCart();}
  if(dec){cart[dec.dataset.dec]=(cart[dec.dataset.dec]||0)-1;if(cart[dec.dataset.dec]<=0)delete cart[dec.dataset.dec];saveCart();}
});
$('#cartOpen').onclick=()=>openCart(true);$('#cartClose').onclick=()=>openCart(false);veil.onclick=()=>openCart(false);
$('#clearCart').onclick=()=>{cart={};saveCart();};
$('#checkout').onclick=()=>{
  const entries=cartEntries();if(!entries.length)return toast('السلة فاضية، اختار طبق الأول');
  const name=$('#cName').value.trim(),addr=$('#cAddr').value.trim();
  if(!name||!addr)return toast('اكتب الاسم والعنوان عشان نكمل الطلب');
  const lines=entries.map(([key,qty])=>{const[id,sz]=key.split('|'),d=dishById.get(id),s=d.sizes[+sz];return '• '+d.name+' ('+s.label+') × '+qty+' = '+money(s.price*qty);}).join('\n');
  const total=entries.reduce((sum,[key,qty])=>{const[id,sz]=key.split('|');return sum+dishById.get(id).sizes[+sz].price*qty;},0);
  const msg='طلب جديد من موقع Savora\nالاسم: '+name+'\nالعنوان: '+addr+'\n\n'+lines+'\n\nالإجمالي: '+money(total);
  window.open('https://wa.me/'+PHONE+'?text='+encodeURIComponent(msg),'_blank','noopener');
};
renderCart();

$('#featGrid').innerHTML=FEATURES.map(f=>'<article class="feat rv"><div class="ic">'+f[0]+'</div><h3>'+f[1]+'</h3><p>'+f[2]+'</p></article>').join('');
const stepsEl=$('#steps');
stepsEl.innerHTML=STEPS.map((s,i)=>'<article class="step '+(i?'':'on')+'"><div class="n">'+(i+1)+'</div><h3>'+s[0]+'</h3><p>'+s[1]+'</p></article>').join('');
let st=0;const stepEls=$$('.step');
const setStep=i=>{st=i;stepEls.forEach((x,k)=>x.classList.toggle('on',k<=i));};
stepEls.forEach((el,i)=>el.onclick=()=>setStep(i));
setInterval(()=>setStep((st+1)%stepEls.length),2600);

let ri=0,rt;const rv=$('#review'),dots=$('#dots');
dots.innerHTML=REVIEWS.map((_,i)=>'<button aria-label="رأي '+(i+1)+'"></button>').join('');
function showReview(i){
  ri=i;rv.classList.add('out');
  setTimeout(()=>{$('#rText').textContent='“'+REVIEWS[i][0]+'”';$('#rName').textContent=REVIEWS[i][1];rv.classList.remove('out');$$('button',dots).forEach((b,k)=>b.classList.toggle('on',k===i));},300);
  clearInterval(rt);rt=setInterval(()=>showReview((ri+1)%REVIEWS.length),5000);
}
$$('button',dots).forEach((b,i)=>b.onclick=()=>showReview(i));showReview(0);
$('#faqList').innerHTML=FAQ.map(f=>'<div class="faq"><button>'+f[0]+'</button><div><p>'+f[1]+'</p></div></div>').join('');
$$('.faq').forEach(q=>q.firstChild.onclick=()=>{
  const open=!q.classList.contains('open');$$('.faq').forEach(x=>{x.classList.remove('open');x.lastChild.style.maxHeight=0;});
  if(open){q.classList.add('open');q.lastChild.style.maxHeight=q.lastChild.scrollHeight+'px';}
});

$('#resForm').addEventListener('submit',e=>{
  e.preventDefault();const f=new FormData(e.target);
  const msg='طلب حجز في Savora\nالاسم: '+f.get('name')+'\nالتاريخ: '+f.get('date')+'\nالوقت: '+f.get('time')+'\nعدد الأشخاص: '+f.get('guests');
  window.open('https://wa.me/'+PHONE+'?text='+encodeURIComponent(msg),'_blank','noopener');
});
const h=new Date().getHours();
$('#status').textContent=(h>=12||h<1)?'مفتوح دلوقتي':'مغلق دلوقتي، بنفتح 12 الظهر';
$('#year').textContent=new Date().getFullYear();

const io=new IntersectionObserver(es=>es.forEach(en=>{
  if(!en.isIntersecting)return;io.unobserve(en.target);en.target.classList.add('in');
  if(en.target.dataset.count){const end=+en.target.dataset.count,dec=+(en.target.dataset.dec||0),t0=performance.now();
    const tick=t=>{const k=Math.min((t-t0)/1400,1),v=end*(1-Math.pow(1-k,3));en.target.textContent=v.toLocaleString('ar-EG',{minimumFractionDigits:dec,maximumFractionDigits:dec});if(k<1)requestAnimationFrame(tick);};
    requestAnimationFrame(tick);
  }
}),{threshold:.4});
$$('[data-count],.rv').forEach(el=>io.observe(el));
const navEl=$('#nav'),secs=$$('main section[id]'),linkEls=$$('#links a');let lastY=0;
addEventListener('scroll',()=>{
  const y=scrollY,max=document.documentElement.scrollHeight-innerHeight;
  $('#progress').style.width=(max>0?y/max*100:0)+'%';navEl.classList.toggle('hide',y>lastY&&y>300);lastY=y;
  $('#toTop').classList.toggle('on',y>700);const cur=secs.filter(s=>s.offsetTop-120<=y).pop();
  linkEls.forEach(a=>a.classList.toggle('on',cur&&a.hash==='#'+cur.id));
},{passive:true});
$('#toTop').onclick=()=>scrollTo({top:0,behavior:'smooth'});
$('#burger').onclick=()=>$('#links').classList.toggle('open');
linkEls.forEach(a=>a.addEventListener('click',()=>$('#links').classList.remove('open')));
