// Shared site interactions
(function(){
  // Loader
  window.addEventListener('load',()=>setTimeout(()=>document.getElementById('loader')?.classList.add('done'),600));
  setTimeout(()=>document.getElementById('loader')?.classList.add('done'),3500); // fallback

  // Navbar scroll + hamburger + progress
  const nav=document.getElementById('navbar'), prog=document.getElementById('progress');
  const onScroll=()=>{
    const y=window.scrollY;
    nav?.classList.toggle('scrolled',y>40);
    const h=document.documentElement.scrollHeight-innerHeight;
    if(prog) prog.style.width=(h>0?(y/h*100):0)+'%';
    // parallax
    document.querySelectorAll('.parallax').forEach(el=>{
      const r=el.getBoundingClientRect();
      const off=(r.top+r.height/2-innerHeight/2)*-.06;
      el.style.transform=`translateY(${off.toFixed(1)}px)`;
    });
  };
  addEventListener('scroll',onScroll,{passive:true}); onScroll();

  // Mobile half side-drawer + backdrop (backdrop created here so all pages get it)
  const navLinks=document.getElementById('navLinks'), burger=document.getElementById('hamburger');
  let backdrop=document.querySelector('.nav-backdrop');
  if(navLinks && !backdrop){
    backdrop=document.createElement('div');
    backdrop.className='nav-backdrop';
    document.body.appendChild(backdrop);
  }
  const setMenu=open=>{
    if(open&&nav&&navLinks){navLinks.style.top=nav.offsetHeight+'px';} // top sheet opens below the header
    navLinks?.classList.toggle('open',open);
    backdrop?.classList.toggle('show',open);
    if(burger) burger.textContent=open?'✕':'☰';
    document.body.style.overflow=open?'hidden':'';
  };
  burger?.addEventListener('click',e=>{
    e.stopPropagation();
    setMenu(!navLinks?.classList.contains('open'));
  });
  backdrop?.addEventListener('click',()=>setMenu(false));
  // Auto-close sidebar if screen becomes desktop-size (fixes stuck scroll-lock)
  addEventListener('resize',()=>{if(innerWidth>1000){setMenu(false);}else if(navLinks?.classList.contains('open')&&nav){navLinks.style.top=nav.offsetHeight+'px';}});

  // "Next page" gold button inside the mobile sidebar (auto per page)
  const pageOrder=['index.html','services.html','wedding.html','gallery.html','films.html','about.html','contact.html'];
  const pageNames={'index.html':'Home','services.html':'Services','wedding.html':'Wedding Occasions','gallery.html':'Gallery','films.html':'Event Videos','about.html':'About','contact.html':'Contact'};
  const curPage=location.pathname.split('/').pop()||'index.html';
  const curIdx=pageOrder.indexOf(curPage);
  if(navLinks && curIdx>-1 && !navLinks.querySelector('.drawer-next')){
    const nxtPage=pageOrder[(curIdx+1)%pageOrder.length];
    const nxtBtn=document.createElement('a');
    nxtBtn.href=nxtPage; nxtBtn.className='drawer-next';
    nxtBtn.textContent='Next → '+pageNames[nxtPage];
    nxtBtn.addEventListener('click',()=>setMenu(false));
    navLinks.appendChild(nxtBtn);
  }
  document.querySelectorAll('#navLinks a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
  addEventListener('keydown',e=>{if(e.key==='Escape') setMenu(false);});

  // Cursor glow
  const glow=document.getElementById('cursorGlow');
  if(glow && matchMedia('(pointer:fine)').matches){
    addEventListener('mousemove',e=>{glow.style.left=e.clientX+'px';glow.style.top=e.clientY+'px';},{passive:true});
  } else if(glow){ glow.style.display='none'; }

  // Reveal on scroll
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target);}}),{threshold:.12});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

  // Counters
  const cio=new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting) return; cio.unobserve(e.target);
    const el=e.target, end=parseFloat(el.dataset.count||'0'), suf=el.dataset.suffix||'';
    const t0=performance.now(), dur=1800;
    (function tick(t){const p=Math.min((t-t0)/dur,1), ease=1-Math.pow(1-p,3);
      el.textContent=Math.round(end*ease)+suf; if(p<1) requestAnimationFrame(tick);})(t0);
  }),{threshold:.5});
  document.querySelectorAll('[data-count]').forEach(el=>cio.observe(el));

  // Gallery filter
  document.querySelectorAll('.chip').forEach(chip=>chip.addEventListener('click',()=>{
    document.querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));
    chip.classList.add('active');
    const f=chip.dataset.filter;
    document.querySelectorAll('.m-item').forEach(it=>{
      it.style.display=(f==='all'||it.dataset.cat===f)?'':'none';
    });
  }));

  // Lightbox
  const lb=document.getElementById('lightbox'), lbImg=document.getElementById('lbImg'), lbCap=document.getElementById('lbCap');
  let lbList=[], lbIdx=0;
  function openLb(src,cap,list){
    if(!lb) return; lbList=list||[src]; lbIdx=Math.max(lbList.indexOf(src),0);
    lbImg.src=src; lbCap.textContent=cap||''; lb.classList.add('open'); document.body.style.overflow='hidden';
  }
  function navLb(d){ if(!lbList.length) return; lbIdx=(lbIdx+d+lbList.length)%lbList.length; lbImg.src=lbList[lbIdx]; }
  document.querySelectorAll('.m-item img, .work-masonry img, [data-lightbox]').forEach(img=>{
    img.closest('.m-item,figure,a')?.addEventListener('click',e=>{
      e.preventDefault();
      const items=[...document.querySelectorAll('.m-item')].filter(m=>m.style.display!=='none').map(m=>m.querySelector('img').src);
      openLb(img.src, img.alt, items.length?items:null);
    });
  });
  document.getElementById('lbClose')?.addEventListener('click',()=>{lb.classList.remove('open');document.body.style.overflow='';});
  document.getElementById('lbPrev')?.addEventListener('click',e=>{e.stopPropagation();navLb(-1);});
  document.getElementById('lbNext')?.addEventListener('click',e=>{e.stopPropagation();navLb(1);});
  lb?.addEventListener('click',e=>{if(e.target===lb){lb.classList.remove('open');document.body.style.overflow='';}});
  addEventListener('keydown',e=>{
    if(!lb?.classList.contains('open')) return;
    if(e.key==='Escape'){lb.classList.remove('open');document.body.style.overflow='';}
    if(e.key==='ArrowRight') navLb(1); if(e.key==='ArrowLeft') navLb(-1);
  });

  // Testimonial slider
  const slides=document.getElementById('slides');
  if(slides){
    let i=0; const n=slides.children.length;
    const go=k=>{i=(k+n)%n;slides.style.transform=`translateX(-${i*100}%)`;};
    document.getElementById('prevSlide')?.addEventListener('click',()=>go(i-1));
    document.getElementById('nextSlide')?.addEventListener('click',()=>go(i+1));
    setInterval(()=>go(i+1),6000);
  }

  // Booking form -> WhatsApp
  document.getElementById('bookForm')?.addEventListener('submit',e=>{
    e.preventDefault();
    const v=id=>document.getElementById(id)?.value||'';
    // build with raw newlines then encode properly:
    const text=encodeURIComponent(`*New Booking — Maruti Mandap Service Veraval*\n\nName: ${v('fName')}\nPhone: ${v('fPhone')}\nEmail: ${v('fEmail')}\nEvent Type: ${v('fType')}\nEvent Date: ${v('fDate')}\nLocation: ${v('fLoc')}\nBudget: ${v('fBudget')}\nMessage: ${v('fMsg')}`);
    window.open(`https://wa.me/919824657980?text=${text}`,'_blank');
  });

  // Book Now popup on first site visit in this tab; booking opens WhatsApp.
  if(!sessionStorage.getItem('marutiBookingPromptSeenV2')){
    const popup=document.createElement('div');
    popup.className='booking-popover';
    popup.setAttribute('role','dialog');
    popup.setAttribute('aria-modal','true');
    popup.setAttribute('aria-labelledby','bookingPopupTitle');
    popup.innerHTML=`<div class="booking-popover-card"><button class="pop-close" type="button" aria-label="Close booking form">×</button><h2 id="bookingPopupTitle">Book Now</h2><p>Plan your event decoration with Maruti Mandap Service Veraval.</p><form id="quickBookForm"><div class="pop-grid"><div><label for="quickName">Your name · તમારું નામ *</label><input id="quickName" name="name" autocomplete="name" required placeholder="Full name"></div><div><label for="quickPhone">Phone · ફોન *</label><input id="quickPhone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required pattern="[0-9+ ]{10,15}" placeholder="Your phone number"></div><div><label for="quickEmail">Email · ઈમેઇલ</label><input id="quickEmail" name="email" type="email" autocomplete="email" placeholder="Email address"></div><div><label for="quickEvent">Event · પ્રસંગ *</label><select id="quickEvent" name="event" required><option value="" selected disabled>Select an event</option><option>Mandap Decoration · મંડપની સજાવટ</option><option>Haldi Decoration · હળદીની સજાવટ</option><option>Mehndi Decoration · મહેંદીની સજાવટ</option><option>Engagement Decoration · સગાઈની સજાવટ</option><option>Sangeet Decoration · સંગીત પ્રસંગની સજાવટ</option><option>Baraat Decoration · વરઘોડાની સજાવટ</option><option>Wedding Decoration · લગ્નની સજાવટ</option><option>Reception Decoration · રિસેપ્શનની સજાવટ</option><option>Birthday Party Decoration · જન્મદિવસની પાર્ટીની સજાવટ</option><option>Baby Shower Decoration · બેબી શાવરની સજાવટ</option></select></div><div><label for="quickDate">Event date · પ્રસંગની તારીખ *</label><input id="quickDate" name="date" type="date" required></div><div><label for="quickLocation">Venue / location · સ્થળ</label><input id="quickLocation" name="location" placeholder="Venue or city"></div><div><label for="quickBudget">Decoration budget · ડેકોરેશન બજેટ</label><select id="quickBudget" name="budget"><option>Please discuss</option><option>₹15,000 – ₹40,000</option><option>₹40,000 – ₹70,000</option><option>₹70,000 – ₹1,00,000</option><option>₹1,00,000+</option></select></div></div><div style="margin-top:12px"><label for="quickMessage">Message / decoration details</label><textarea id="quickMessage" name="message" placeholder="Share your decoration ideas or requirements"></textarea></div><div class="pop-actions"><button type="submit" class="btn btn-gold">Continue on WhatsApp</button><button type="button" class="pop-later">Maybe later</button></div></form></div>`;
    document.body.appendChild(popup);
    const closePopup=()=>{popup.classList.remove('show');document.body.style.overflow='';sessionStorage.setItem('marutiBookingPromptSeenV2','1');};
    popup.querySelector('.pop-close').addEventListener('click',closePopup);
    popup.querySelector('.pop-later').addEventListener('click',closePopup);
    popup.addEventListener('click',e=>{if(e.target===popup)closePopup();});
    addEventListener('keydown',e=>{if(e.key==='Escape'&&popup.classList.contains('show'))closePopup();});
    popup.querySelector('#quickBookForm').addEventListener('submit',e=>{
      e.preventDefault();
      const f=new FormData(e.currentTarget);
      const message=encodeURIComponent(`*Enquiry — Maruti Mandap Service Veraval*\n\nName: ${f.get('name')}\nPhone: ${f.get('phone')}\nEmail: ${f.get('email')||'Not provided'}\nEvent: ${f.get('event')}\nEvent date: ${f.get('date')}\nVenue / location · સ્થળ: ${f.get('location')||'Not provided'}\nDecoration budget · ડેકોરેશન બજેટ: ${f.get('budget')||'Not provided'}\nMessage: ${f.get('message')||'Not provided'}`);
      sessionStorage.setItem('marutiBookingPromptSeenV2','1');
      window.open(`https://wa.me/919824657980?text=${message}`,'_blank','noopener');
      closePopup();
    });
    setTimeout(()=>{popup.classList.add('show');document.body.style.overflow='hidden';popup.querySelector('#quickName').focus({preventScroll:true});},900);
  }

  // Footer year
  const yr=document.getElementById('year'); if(yr) yr.textContent=new Date().getFullYear();
})();
