// MoskitoMobil — small JS bundle (≈ 2KB gzipped)
// - IntersectionObserver for reveal animations
// - Lightweight form validation + fetch to Formspree (replace endpoint)
// - Deferred Google Map loading on click

const $$ = (sel, root=document) => root.querySelector(sel);
const $$$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

// Copyright year
$$('#y').textContent = new Date().getFullYear();

// Reveal on scroll
const observer = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      e.target.classList.add('is-visible');
      observer.unobserve(e.target);
    }
  });
},{threshold:0.15});
$$$('.reveal').forEach(el=>observer.observe(el));

// Form handling
const FORM_ENDPOINT = '/api/measurements'; // TODO: wstaw swój ID z Formspree
const form = $$('#contactForm');
const msg = $$('#formMsg');

function setError(name, text=''){
  const err = document.querySelector(`.err[data-for="${name}"]`);
  if(err) err.textContent = text;
}

function valid(){
  let ok = true;
  const required = ['name','phone','city','type','qty','date','rodo'];
  required.forEach(id=>{
    const el = document.getElementById(id);
    if(!el) return;
    const value = el.type === 'checkbox' ? el.checked : el.value.trim();
    if(!value){
      ok = false;
      setError(id,'To pole jest wymagane.');
    } else {
      setError(id,'');
    }
  });
  const email = document.getElementById('email').value.trim();
  if(email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
    ok = false;
    setError('email','Podaj poprawny e-mail.');
  } else {
    setError('email','');
  }
  return ok;
}

form?.addEventListener('submit', async (e)=>{
  e.preventDefault();
  msg.textContent = '';
  if(!valid()){
    msg.textContent = 'Uzupełnij wymagane pola.';
    msg.style.color = '#b91c1c';
    return;
  }
  const data = new FormData(form);
  try{
    const res = await fetch(FORM_ENDPOINT, {
      method:'POST',
      headers:{'Accept':'application/json'},
      body: data
    });
    if(res.ok){
      form.reset();
      msg.textContent = 'Dziękujemy! Skontaktujemy się, aby potwierdzić termin.';
      msg.style.color = '#065f46';
    }else{
      msg.textContent = 'Ups! Coś poszło nie tak. Napisz na kontakt@moskitomobil.pl lub zadzwoń.';
      msg.style.color = '#b91c1c';
    }
  }catch(err){
    msg.textContent = 'Brak połączenia. Spróbuj ponownie lub zadzwoń.';
    msg.style.color = '#b91c1c';
  }
});

// Lazy map load (on demand to keep page fast)
$$('#loadMap')?.addEventListener('click', ()=>{
  const holder = $$('#mapHolder');
  if(holder && !holder.dataset.loaded){
    const iframe = document.createElement('iframe');
    iframe.title = 'Mapa — MoskitoMobil, Warszawa';
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    iframe.style.width = '100%';
    iframe.style.height = '100%';
    iframe.style.border = '0';
    iframe.src = 'https://www.google.com/maps?q=ul.%20Wiosenna%2014%2C%2003-123%20Warszawa&output=embed';
    holder.appendChild(iframe);
    holder.dataset.loaded = '1';
    holder.setAttribute('aria-hidden','false');
  }
});


// === Dynamic Reviews ===
async function loadReviews(){
  try{
    const res = await fetch('/api/reviews');
    if(!res.ok) return;
    const items = await res.json();
    const list = $$('#reviewsList');
    if(!list) return;
    list.innerHTML = '';
    items.forEach(r=>{
      const li = document.createElement('li');
      li.className = 'review reveal is-visible';
      const stars = '★★★★★'.slice(0, Math.max(0, Math.min(5, r.rating))) + '☆☆☆☆☆'.slice(0, 5 - Math.max(0, Math.min(5, r.rating)));
      li.innerHTML = `
        <div class="stars" aria-label="Ocena ${r.rating} na 5">${stars}</div>
        <blockquote></blockquote>
        <cite></cite>
      `;
      li.querySelector('blockquote').textContent = r.content;
      li.querySelector('cite').textContent = '— ' + (r.name || 'Anonim');
      list.appendChild(li);
    });
  }catch(e){/* ignore */}
}
loadReviews();

// Review form submission
const rForm = $$('#reviewForm');
const rMsg = $$('#reviewMsg');
function setRErr(id,msg){ const el = document.querySelector(`[data-for="${id}"]`); if(el) el.textContent = msg || ''; }
function validReview(){
  let ok = true;
  const required = ['r_name','r_rating','r_content'];
  required.forEach(id=>{
    const el = document.getElementById(id);
    const value = el?.value?.trim();
    if(!value){
      ok = false; setRErr(id,'To pole jest wymagane.');
    } else setRErr(id,'');
  });
  return ok;
}
rForm?.addEventListener('submit', async (e)=>{
  e.preventDefault();
  rMsg.textContent='';
  if(!validReview()){
    rMsg.textContent='Uzupełnij wymagane pola.';
    rMsg.style.color = '#b91c1c';
    return;
  }
  const fd = new FormData(rForm);
  try{
    const res = await fetch('/api/reviews', { method:'POST', body:fd });
    if(res.ok){
      rForm.reset();
      rMsg.textContent = 'Dziękujemy za opinię!';
      rMsg.style.color = '#065f46';
      loadReviews();
    }else{
      rMsg.textContent = 'Nie udało się dodać opinii.';
      rMsg.style.color = '#b91c1c';
    }
  }catch(_){
    rMsg.textContent = 'Brak połączenia. Spróbuj ponownie.';
    rMsg.style.color = '#b91c1c';
  }
});