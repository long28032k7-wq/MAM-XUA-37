(function(){
const P=!!window.MX_PREVIEW,C=window.CONFIG,D=window.DISHES;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const mem={};
const LS={get(k,d){try{const v=localStorage.getItem(k);if(v!=null)return JSON.parse(v)}catch(e){}return k in mem?mem[k]:d},set(k,v){mem[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>n.toLocaleString('vi-VN')+'đ';
const img=f=>(window.MX_IMG&&window.MX_IMG[f])||'assets/images/dishes/'+f;
const dish=id=>D.find(d=>d.id===id);
const user=()=>LS.get('mx_user',null);
const code=p=>p+Math.random().toString(36).slice(2,7).toUpperCase();
const iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const fdate=s=>s.split('-').reverse().join('/');
const phoneOk=s=>/^(0|\+84)\d{8,10}$/.test(s.replace(/[\s.-]/g,''));
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),2600)}
function go(u){if(!P){location.href=u;return}const m=u.match(/^([a-z]+)\.html(?:\?id=(.+))?$/);location.hash=m[2]?m[1]+'/'+m[2]:m[1]}
function need(next){if(user())return true;LS.set('mx_next',next);toast('Vui lòng đăng nhập để tiếp tục');setTimeout(()=>go('login.html'),900);return false}
const cart=()=>LS.get('mx_cart',{});
function badge(){const n=Object.values(cart()).reduce((a,b)=>a+b,0);const e=$('#cnt');if(e)e.textContent=n}
function add(id,q=1){const c=cart();c[id]=Math.max(0,(c[id]||0)+q);if(!c[id])delete c[id];LS.set('mx_cart',c);badge();if(q>0)toast('Đã thêm “'+dish(id).name+'” vào giỏ');if($('#cartBox'))PAGES.order(true)}
function chrome(page){
  const u=user(),nav=[['index','Trang chủ'],['menu','Thực đơn'],['reservation','Đặt bàn'],['order','Đặt món'],['story','Câu chuyện'],['contact','Liên hệ']];
  $('#hdr').innerHTML=`<header class="top"><a class="logo" href="index.html">Mâm Xưa</a><button class="burger" data-burger aria-label="Mở menu">☰</button><nav id="nav">${nav.map(([p,t])=>`<a href="${p}.html" class="${p===page?'on':''}">${t}</a>`).join('')}</nav><div class="acts"><a class="cart" href="order.html">Giỏ<b id="cnt">0</b></a>${u?`<a class="btn sm" href="account.html">${esc(u.name.split(' ').pop())}</a>`:`<a class="btn sm" href="login.html">Đăng nhập</a>`}</div></header>`;
  $('#ftr').innerHTML=`<footer><div class="wrap"><div><h3>Mâm Xưa</h3><p>Ẩm thực Việt nấu theo lối cũ, phục vụ tại bàn và giao tận nhà.</p></div><div><h3>Giờ mở cửa</h3><p>${C.open}<br>Hotline: <a href="tel:${C.tel}" style="display:inline">${C.phone}</a></p></div><div><h3>Liên kết</h3><a href="menu.html">Thực đơn</a><a href="reservation.html">Đặt bàn</a><a href="order.html">Đặt món online</a><a href="account.html">Đơn của tôi</a></div></div></footer>`;
  badge();
}
function card(d){return `<article class="card"><a class="ph" href="dish.html?id=${d.id}"><img loading="lazy" src="${img(d.f)}" alt="${esc(d.name)}"><span class="tag">${d.cat}</span></a><div class="cb"><h3>${d.name}</h3><p>${d.short}</p><div class="row"><b>${money(d.price)}</b><span class="rate">★ ${d.rating}</span></div><div class="row"><a class="btn ghost sm" href="dish.html?id=${d.id}">Xem chi tiết</a><button class="btn sm" data-add="${d.id}">Đặt món</button></div></div></article>`}
const PAGES={};
PAGES.index=()=>{$('#featured').innerHTML=[...D].sort((a,b)=>b.rating-a.rating||b.n-a.n).slice(0,6).map(card).join('')};
PAGES.menu=()=>{
  const st=PAGES._m=PAGES._m||{q:'',cat:'Tất cả'},cats=['Tất cả','Khai vị','Món chính','Tráng miệng','Đồ uống'];
  const draw=()=>{
    $('#chips').innerHTML=cats.map(c=>`<button class="chip ${st.cat===c?'on':''}" data-cat="${c}">${c}</button>`).join('');
    const q=st.q.trim().toLowerCase(),norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase(),nq=norm(q);
    let l=D.filter(d=>(st.cat==='Tất cả'||d.cat===st.cat)&&(!nq||norm(d.name).includes(nq)));
    $('#count').textContent=l.length+' món';
    $('#grid').innerHTML=l.length?l.map(card).join(''):`<div class="empty" style="grid-column:1/-1"><h3>Không tìm thấy món ăn phù hợp</h3><p>Bạn hãy thử đổi từ khóa hoặc bỏ bớt điều kiện lọc.</p><button class="btn" data-reset>Xóa bộ lọc</button></div>`;
  };
  PAGES._draw=draw;
  $('#q').value=st.q;$('#price').disabled=$('#sort').disabled=true; // TODO: lọc giá, sắp xếp
  $('#q').oninput=e=>{st.q=e.target.value;draw()};
  $('#chips').onclick=e=>{const b=e.target.closest('[data-cat]');if(b){st.cat=b.dataset.cat;draw()}};
  $('#grid').onclick=e=>{if(e.target.closest('[data-reset]')){Object.assign(st,{q:'',cat:'Tất cả'});$('#q').value='';draw()}};
  draw();
};
PAGES.dish=()=>{
  const id=P?(location.hash.split('/')[1]||''):new URLSearchParams(location.search).get('id'),d=dish(id),box=$('#detail');
  if(!d){box.innerHTML=`<div class="empty"><h2>Không tìm thấy món ăn</h2><a class="btn" href="menu.html">Quay lại thực đơn</a></div>`;return}
  document.title=d.name+' | Mâm Xưa';
  const draw=()=>{
    
    box.innerHTML=`<div class="det"><img src="${img(d.f)}" alt="${esc(d.name)}"><div><span class="st">${d.cat}</span><h1 style="margin-top:12px">${d.name}</h1><p class="rate">★ ${d.rating} · ${d.n} đánh giá</p><div class="price">${money(d.price)}</div><p>${d.short}</p><h3>Thành phần</h3><p>${d.ing.join(', ')}.</p><h3>Hương vị</h3><p>${d.flavor}.</p><div class="cta" style="align-items:center"><span class="qty"><button data-dq="-1" aria-label="Giảm">−</button><span id="dq">1</span><button data-dq="1" aria-label="Tăng">+</button></span><button class="btn" data-addq="${d.id}">Thêm vào giỏ</button><a class="btn ghost" href="reservation.html">Đặt bàn thưởng thức</a></div></div></div>
    <h2 style="margin-top:48px">Đánh giá của khách</h2><p class="empty">Chức năng đánh giá đang được phát triển.</p>
    <h2 style="margin-top:48px">Món cùng loại</h2><div class="grid">${D.filter(x=>x.cat===d.cat&&x.id!==d.id).slice(0,4).map(card).join('')||'<p>Xem thêm tại <a href="menu.html">thực đơn</a>.</p>'}</div>`;
  };
  draw();
};
PAGES.order=(only)=>{
  const c=cart(),ids=Object.keys(c).filter(dish);
  if(!only){const g=['Khai vị','Món chính','Tráng miệng','Đồ uống'];$('#picker').innerHTML=g.map(k=>`<h3 style="margin-top:20px">${k}</h3>`+D.filter(d=>d.cat===k).map(d=>`<div class="pick"><img src="${img(d.f)}" alt="${esc(d.name)}"><div><b>${d.name}</b><small>${money(d.price)}</small></div><button class="btn sm" data-add="${d.id}">Thêm</button></div>`).join('')).join('')}
  const sub=ids.reduce((a,i)=>a+dish(i).price*c[i],0),fee=!sub||sub>=C.freeShip?0:C.ship;
  $('#cartBox').innerHTML=ids.length?ids.map(i=>`<div class="row"><span>${dish(i).name}</span><span class="qty"><button data-q="${i}|-1" aria-label="Giảm">−</button><span>${c[i]}</span><button data-q="${i}|1" aria-label="Tăng">+</button></span><span>${money(dish(i).price*c[i])}</span></div>`).join('')+`<div class="row"><span>Tạm tính</span><span>${money(sub)}</span></div><div class="row"><span>Phí giao</span><span>${fee?money(fee):'Miễn phí'}</span></div><div class="row"><b style="color:var(--gold2)">Tổng cộng</b><b style="color:var(--gold2)">${money(sub+fee)}</b></div><p style="font-size:.85rem">Miễn phí giao hàng cho đơn từ ${money(C.freeShip)}.</p>`:'<p>Giỏ hàng hiện đang trống. Bạn hãy chọn món trong danh sách bên trái.</p>';
  const f=$('#orderForm');const u=user();if(u&&!f.name.value){f.name.value=u.name;f.phone.value=u.phone||''}
  // TODO: địa chỉ, thanh toán, gửi đơn
};
PAGES.login=()=>{$('#loginForm').onsubmit=e=>{e.preventDefault();const f=e.target,em=f.email.value.trim().toLowerCase(),us=LS.get('mx_users',[]).find(x=>x.email===em&&x.pass===f.pass.value);
  if(!us)return toast('Email hoặc mật khẩu chưa đúng');LS.set('mx_user',{name:us.name,email:us.email,phone:us.phone});toast('Đăng nhập thành công');const n=LS.get('mx_next','account.html');LS.set('mx_next','');setTimeout(()=>go(n||'account.html'),600)}};
PAGES.register=()=>{$('#regForm').onsubmit=e=>{e.preventDefault();const f=e.target,em=f.email.value.trim().toLowerCase(),us=LS.get('mx_users',[]);
  if(f.name.value.trim().length<2)return toast('Vui lòng nhập họ và tên.');
  if(!/^\S+@\S+\.\S+$/.test(em))return toast('Email chưa hợp lệ');
  if(!phoneOk(f.phone.value))return toast('Số điện thoại không hợp lệ. Vui lòng kiểm tra lại.');
  if(f.pass.value.length<6)return toast('Mật khẩu phải có ít nhất 6 ký tự.');
  if(f.pass.value!==f.pass2.value)return toast('Mật khẩu xác nhận không khớp.');
  if(us.some(x=>x.email===em))return toast('Email này đã được đăng ký. Vui lòng đăng nhập.');
  const n={name:f.name.value.trim(),email:em,phone:f.phone.value.trim(),pass:f.pass.value};LS.set('mx_users',[...us,n]);LS.set('mx_user',{name:n.name,email:n.email,phone:n.phone});
  toast('Tạo tài khoản thành công');const nx=LS.get('mx_next','account.html');LS.set('mx_next','');setTimeout(()=>go(nx||'account.html'),600)}};
PAGES.account=()=>{
  const u=user(),box=$('#acct');if(!u){box.innerHTML=`<div class="empty"><h2>Bạn chưa đăng nhập</h2><a class="btn" href="login.html">Đăng nhập</a></div>`;return}
  box.innerHTML=`<div class="row" style="margin-bottom:20px;flex-wrap:wrap"><div><h2 style="margin:0">Xin chào, ${esc(u.name)}</h2><small>${esc(u.email)}</small></div><button class="btn ghost" data-logout>Đăng xuất</button></div><div class="empty"><p>Lịch sử đặt bàn và đặt món đang được phát triển.</p></div>`;
};
document.addEventListener('click',e=>{
  const T=e.target,g=s=>T.closest(s);let b;
  if(b=g('[data-add]'))return add(b.dataset.add);
  if(b=g('[data-addq]')){add(b.dataset.addq,+$('#dq').textContent);return}
  if(b=g('[data-dq]')){const el=$('#dq');el.textContent=Math.min(20,Math.max(1,+el.textContent+ +b.dataset.dq));return}
  if(b=g('[data-q]')){const[i,q]=b.dataset.q.split('|');return add(i,+q)}
  if(g('[data-burger]'))return $('#nav').classList.toggle('open');
  if(g('[data-logout]')){LS.set('mx_user',null);toast('Đã đăng xuất');return setTimeout(()=>go('index.html'),600)}
  if(P&&(b=g('a[href]'))){const h=b.getAttribute('href');if(/^[a-z]+\.html(\?id=.+)?$/.test(h)){e.preventDefault();go(h)}}
});
function boot(page){if(!$('#cnt'))chrome(page);else{$$('#nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')===page+'.html'));const u=user(),a=$('.acts .btn');if(a){a.textContent=u?u.name.split(' ').pop():'Đăng nhập';a.href=u?'account.html':'login.html'}badge()}
  PAGES[page]&&PAGES[page]()}
window.MX={boot,go};
if(!P)document.addEventListener('DOMContentLoaded',()=>boot(document.body.dataset.page));
})();
