document.addEventListener('DOMContentLoaded', () => {
  // Motion button + box
  // Motion button navigates to Services
  const btn = document.getElementById('openBtn');
  if (btn) {
    btn.addEventListener('click', () => {
      window.location.href = 'services.html';
    });
  }

  // Product pages are separate (alpha.html, beta.html) — buttons on Labs navigate there.

  // Contact links are plain links to the contact page now; no modal behavior required.
  const email = 'hassanmusanje703@icloud.com';

  /* Payment modal behavior */
  const paymentModal = document.getElementById('paymentModal');

  // Ensure interactive controls release focus after click to avoid accidental focus styles hiding text
  document.querySelectorAll('.btn, a.btn').forEach(b => {
    b.addEventListener('click', () => { try { b.blur(); } catch(e){} });
  });
  const payProduct = document.getElementById('payProduct');
  const payAmount = document.getElementById('payAmount');
  const payBtn = document.getElementById('payBtn');
  const payCancel = document.getElementById('payCancel');
  const closePay = document.getElementById('closePaymentBtn');
  const paymentStatus = document.getElementById('paymentStatus');

  document.querySelectorAll('.buy').forEach(b => b.addEventListener('click', (e) => {
    e.preventDefault();
    const product = b.dataset.product || 'Product';
    const price = b.dataset.price || '0';
    const trial = b.dataset.trial === 'true';
    if (paymentModal && payProduct && payAmount) {
      payProduct.textContent = product + (trial ? ' (trial)' : '');
      payAmount.textContent = price === '0' ? 'Free' : `$${price}`;
      paymentModal.classList.add('show');
      paymentModal.setAttribute('aria-hidden', 'false');
      paymentStatus.textContent = '';
      // prefill email if possible
      const emailField = document.getElementById('payerEmail');
      if (emailField) emailField.value = email || '';
    }
  }));

  if (payCancel && paymentModal) payCancel.addEventListener('click', () => { paymentModal.classList.remove('show'); paymentModal.setAttribute('aria-hidden', 'true'); });
  if (closePay && paymentModal) closePay.addEventListener('click', () => { paymentModal.classList.remove('show'); paymentModal.setAttribute('aria-hidden', 'true'); });
  if (paymentModal) paymentModal.addEventListener('click', (e) => { if (e.target === paymentModal) { paymentModal.classList.remove('show'); paymentModal.setAttribute('aria-hidden', 'true'); } });

  if (payBtn) {
    payBtn.addEventListener('click', async () => {
      // Force credit card flow (Stripe Checkout)
      const method = 'card';
      const customerName = document.getElementById('payerName').value || 'Customer';
      const customerEmail = document.getElementById('payerEmail').value || email;
      const product = document.getElementById('payProduct').textContent || '';
      const amountText = document.getElementById('payAmount').textContent || '';

      paymentStatus.textContent = 'Processing payment (card)...';

      // Attempt to call a server endpoint to create a Stripe Checkout session
      try {
        const resp = await fetch('/create-checkout-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ product, amount: amountText, customerName, customerEmail })
        });
        if (!resp.ok) throw new Error('Server returned ' + resp.status);
        const payload = await resp.json();
        // Expect payload.url (Stripe Checkout session url) — redirect the browser
        if (payload && payload.url) {
          window.location.href = payload.url;
        } else {
          throw new Error('Invalid response from server');
        }
      } catch (err) {
        console.error(err);
        paymentStatus.textContent = 'Payment failed: ' + (err.message || 'Unknown');
        // Keep fallback: let user confirm to send email if card flow is not available
        const fallback = confirm('Card payments currently unavailable. Would you like to send an email to complete the purchase instead?');
        if (fallback) {
          const subject = encodeURIComponent(`Purchase (fallback): ${product} ${amountText}`);
          const body = encodeURIComponent(`Hello,\n\nI would like to purchase ${product} (${amountText}).\n\nName: ${customerName}\nPhone: 0701687072\nEmail: ${customerEmail}\n`);
          window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
        }
      }
    });
  }

  // Click motion & ripple animation
  (function(){
    const CLICK_TARGETS = ['.btn', '.card', '.visual-card', '.hero-image'];

    function closestMatch(el, selectorList) {
      for (const sel of selectorList) if (el.closest && el.closest(sel)) return el.closest(sel);
      return null;
    }

    document.addEventListener('pointerdown', (ev) => {
      const target = closestMatch(ev.target, CLICK_TARGETS);
      if (!target) return;

      // create ripple
      const rect = target.getBoundingClientRect();
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      const x = ev.clientX - rect.left;
      const y = ev.clientY - rect.top;
      ripple.style.left = x + 'px';
      ripple.style.top = y + 'px';
      // Prefer a light ripple for buttons and elements that should not flash dark
      if (target.matches('.btn, .buy, .cta') || target.closest('.product') || getComputedStyle(target).backgroundColor === 'rgb(0, 0, 0)') {
        ripple.classList.add('ripple--light');
      } else {
        ripple.classList.add('ripple--dark');
      }

      target.appendChild(ripple);
      setTimeout(() => { ripple.remove(); }, 600);

      // pressed class for quick scale effect
      target.classList.add('pressed');
      setTimeout(() => { target.classList.remove('pressed'); }, 180);
    }, { passive: true });

    // Keyboard activation: space/enter triggers small press animation
    document.addEventListener('keydown', (ev) => {
      if (ev.code === 'Space' || ev.code === 'Enter') {
        const active = document.activeElement;
        if (!active) return;
        const target = closestMatch(active, CLICK_TARGETS);
        if (!target) return;
        target.classList.add('pressed');
        setTimeout(() => { target.classList.remove('pressed'); }, 140);
      }
    });
  })();

  // Staggered reveal on load for hero, visuals, and cards
  (function(){
    const targets = document.querySelectorAll('.hero-card, .visual-card, .card');
    targets.forEach((el, i) => { setTimeout(() => { el.classList.add('reveal'); }, i * 80); });

    // Fallback: if some elements remain invisible after load (e.g., due to CSS race), force visibility
    setTimeout(() => {
      targets.forEach(el => {
        const cs = getComputedStyle(el);
        if (cs.opacity === '0' || cs.visibility === 'hidden' || cs.display === 'none') {
          el.classList.add('reveal');
          el.style.opacity = '1';
          el.style.transform = 'none';
        }
      });
    }, 700);
  })();

  // Click-time safety: if any content becomes invisible after an interaction, force a reveal
  document.addEventListener('click', () => {
    document.querySelectorAll('.hero-card, .card, .visual-card').forEach(el => {
      const cs = getComputedStyle(el);
      if (Number(cs.opacity) < 0.05 || cs.visibility === 'hidden') {
        el.classList.add('reveal');
        el.style.opacity = '1';
        el.style.transform = 'none';
      }
    });
  });

  // Make pricing cards keyboard-focusable and easy to activate (Enter/Space focuses Buy)
  document.querySelectorAll('.pricing-card').forEach(card => {
    card.setAttribute('tabindex', '0');
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const buy = card.querySelector('.buy');
        if (buy) { e.preventDefault(); buy.focus(); }
      }
    });
  });

  // FAQ accordion behavior (click + keyboard)
  function toggleFaqBtn(btn) {
    const id = btn.getAttribute('aria-controls');
    const panel = document.getElementById(id);
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!expanded));
    if (!expanded) {
      panel.setAttribute('aria-hidden', 'false');
      panel.style.maxHeight = panel.scrollHeight + 'px';
    } else {
      panel.setAttribute('aria-hidden','true');
      panel.style.maxHeight = null;
    }
  }

  document.querySelectorAll('.faq .faq-question').forEach((btn, idx, list) => {
    btn.addEventListener('click', () => toggleFaqBtn(btn));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleFaqBtn(btn); }
      // Arrow navigation between FAQ questions
      if (e.key === 'ArrowDown') { e.preventDefault(); const next = list[idx+1] || list[0]; next.focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); const prev = list[idx-1] || list[list.length-1]; prev.focus(); }
    });
  });

  // --- Sign-in UI: inject header button and modal with provider options (iCloud, Google, Facebook, Email)
  (function(){
    // load Firebase SDK dynamically when needed (place your Firebase config in a local file named `firebase-config.js` following the example)
    async function loadFirebase(){
      if (window.firebase && window.firebase.auth) return;
      if (!window.FIREBASE_CONFIG || !window.FIREBASE_CONFIG.apiKey) return Promise.resolve(); // no config provided, skip
      return new Promise((resolve,reject)=>{
        const s1 = document.createElement('script');
        s1.src = 'https://www.gstatic.com/firebasejs/9.22.0/firebase-app-compat.js';
        s1.onload = () => {
          const s2 = document.createElement('script');
          s2.src = 'https://www.gstatic.com/firebasejs/9.22.0/firebase-auth-compat.js';
          s2.onload = () => {
            try { firebase.initializeApp(window.FIREBASE_CONFIG); resolve(); } catch(e){ reject(e); }
          };
          s2.onerror = reject;
          document.head.appendChild(s2);
        };
        s1.onerror = reject;
        document.head.appendChild(s1);
      });
    }

    // create modal element
    const signInModal = document.createElement('div');
    signInModal.id = 'signinModal';
    signInModal.className = 'signin-modal';
    signInModal.setAttribute('aria-hidden', 'true');
    signInModal.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="signinTitle">
        <button id="closeSignIn" aria-label="Close sign in" class="btn ghost">Close</button>
        <h3 id="signinTitle">Sign in</h3>
        <p class="meta">Sign in to access purchases and manage your account. Choose a provider:</p>
        <div class="providers">
          <button class="provider google" data-provider="google">Sign in with Google</button>
          <button class="provider facebook" data-provider="facebook">Sign in with Facebook</button>
          <button class="provider" data-provider="icloud">Sign in with iCloud / Apple</button>
          <button class="provider alt" data-provider="email">Sign in with Email</button>
        </div>
        <div id="signinStatus" class="status" aria-live="polite"></div>
      </div>`;
    document.body.appendChild(signInModal);

    function openSignIn(){ signInModal.classList.add('show'); signInModal.setAttribute('aria-hidden','false'); const first = signInModal.querySelector('.provider'); if (first) first.focus(); }
    function closeSignIn(){ signInModal.classList.remove('show'); signInModal.setAttribute('aria-hidden','true'); }

    // close handlers
    document.getElementById('closeSignIn').addEventListener('click', closeSignIn);
    signInModal.addEventListener('click', (e)=> { if (e.target === signInModal) closeSignIn(); });
    document.addEventListener('keydown', (e)=> { if ((e.key === 'Escape' || e.key === 'Esc') && signInModal.classList.contains('show')) closeSignIn(); });

    // provider buttons (use Firebase if configured, otherwise fallback to simulation)
    signInModal.querySelectorAll('.provider').forEach(btn => {
      btn.addEventListener('click', async (e)=>{
        const provider = btn.dataset.provider;
        const status = document.getElementById('signinStatus');
        status.textContent = `Signing in with ${provider}...`;
        try {
          // If Firebase config is present, use real provider flows
          if (window.FIREBASE_CONFIG && window.FIREBASE_CONFIG.apiKey) {
            await loadFirebase();
            const auth = firebase.auth();
            if (provider === 'google') {
              const p = new firebase.auth.GoogleAuthProvider();
              const res = await auth.signInWithPopup(p);
              const user = res.user; status.textContent = `Signed in as ${user.email || user.displayName}`; showAccount(user.email || user.displayName); closeSignIn(); return;
            }
            if (provider === 'facebook') {
              const p = new firebase.auth.FacebookAuthProvider();
              const res = await auth.signInWithPopup(p);
              const user = res.user; status.textContent = `Signed in as ${user.email || user.displayName}`; showAccount(user.email || user.displayName); closeSignIn(); return;
            }
            if (provider === 'icloud' || provider === 'apple') {
              const p = new firebase.auth.OAuthProvider('apple.com');
              const res = await auth.signInWithPopup(p);
              const user = res.user; status.textContent = `Signed in as ${user.email || user.displayName}`; showAccount(user.email || user.displayName); closeSignIn(); return;
            }
            if (provider === 'email') {
              const email = prompt('Email:');
              const password = prompt('Password (will create account if none):');
              try {
                const res = await auth.signInWithEmailAndPassword(email, password);
                const user = res.user; status.textContent = `Signed in as ${user.email}`; showAccount(user.email); closeSignIn(); return;
              } catch(err){
                const res = await auth.createUserWithEmailAndPassword(email, password);
                const user = res.user; status.textContent = `Account created: ${user.email}`; showAccount(user.email); closeSignIn(); return;
              }
            }
          }

          // Fallback simulation (no Firebase config)
          if (provider === 'email'){
            const email = prompt('Enter your email to receive a magic link (simulation):', '');
            if (!email) { status.textContent = 'Sign-in cancelled'; return; }
            localStorage.setItem('user', email); status.textContent = `Signed in as ${email}`; setTimeout(()=>{ closeSignIn(); showAccount(email); }, 900); return;
          }

          // open a placeholder endpoint for OAuth providers (developer can replace with server-side routes)
          window.open(`/auth/${provider}`, '_blank', 'noopener');
          const fakeUser = provider === 'icloud' ? 'musanje@icloud.com' : (provider === 'google' ? 'musanje@gmail.com' : 'musanje@facebook.com');
          localStorage.setItem('user', fakeUser); status.textContent = `Signed in as ${fakeUser}`; setTimeout(()=>{ closeSignIn(); showAccount(fakeUser); }, 900);
        } catch(err){ console.error(err); status.textContent = 'Sign-in failed: ' + (err.message || err); }
      });
    });

    // inject Sign in button into header nav if missing
    function ensureSignInUI(){
      const nav = document.querySelector('header nav');
      if (!nav) return;
      if (localStorage.getItem('user')) { showAccount(localStorage.getItem('user')); return; }
      if (!document.getElementById('signinBtn')){
        const btn = document.createElement('button');
        btn.id = 'signinBtn';
        btn.className = 'btn ghost';
        btn.textContent = 'Sign in';
        btn.addEventListener('click', openSignIn);
        nav.appendChild(btn);
      }
    }

    // show account UI (replace sign-in button)
    function showAccount(user){
      const nav = document.querySelector('header nav');
      if (!nav) return;
      // remove sign in button
      const signBtn = document.getElementById('signinBtn'); if (signBtn) signBtn.remove();
      if (document.getElementById('accountBtn')) return;
      const wrap = document.createElement('span'); wrap.id = 'accountBtn'; wrap.className = 'account';
      wrap.innerHTML = `<span class="account-name">${user}</span> <button id="logoutBtn" class="btn ghost">Log out</button>`;
      nav.appendChild(wrap);
      document.getElementById('logoutBtn').addEventListener('click', ()=>{ localStorage.removeItem('user'); wrap.remove(); ensureSignInUI(); });
    }

    ensureSignInUI();
  })();

  // Quick Price modal: show compact price view when clicking Project Alpha/Beta
  (function(){
    const PRICE_DATA = {
      alpha: { name: 'Project Alpha', url: 'alpha.html', items: [ {name:'Premium', price:3000}, {name:'Standard', price:2500}, {name:'Basic', price:1500} ] },
      beta: { name: 'Project Beta', url: 'beta.html', items: [ {name:'Free Trial', price:0}, {name:'2 Month', price:800}, {name:'1 Month', price:500} ] }
    };

    const priceModal = document.getElementById('priceModal');
    const priceProductName = document.getElementById('priceProductName');
    const priceList = document.getElementById('priceList');
    const priceViewFull = document.getElementById('priceViewFull');
    const closePrice = document.getElementById('closePriceModal');

    function openPriceModal(key){
      const data = PRICE_DATA[key];
      if (!data) return;
      priceProductName.textContent = data.name;
      priceList.innerHTML = '';
      data.items.forEach(it => {
        const li = document.createElement('li');
        const name = document.createElement('div'); name.className = 'item-name'; name.textContent = it.name;
        const right = document.createElement('div'); right.style.display='flex'; right.style.gap='8px';
        const priceTxt = document.createElement('div'); priceTxt.className = 'item-price'; priceTxt.textContent = it.price === 0 ? 'Free' : `$${it.price}`;
        const buy = document.createElement('a');
        buy.className = 'btn cta buy';
        buy.textContent = it.price === 0 ? 'Start' : `Buy $${it.price}`;
        // link to product page with params so product page can auto-open payment modal
        const params = `?open=pay&product=${encodeURIComponent(data.name+' - '+it.name)}&price=${it.price}`;
        buy.href = data.url + params;
        right.appendChild(priceTxt);
        right.appendChild(buy);
        li.appendChild(name);
        li.appendChild(right);
        priceList.appendChild(li);
      });
      priceViewFull.href = data.url;
      priceModal.classList.add('show'); priceModal.setAttribute('aria-hidden','false');
      // focus the first buy button for keyboard users
      setTimeout(()=>{ const b = priceModal.querySelector('.buy'); if (b) b.focus(); }, 120);
    }

    function closePriceModal(){ priceModal.classList.remove('show'); priceModal.setAttribute('aria-hidden','true'); }
    if (closePrice) closePrice.addEventListener('click', closePriceModal);
    priceModal && priceModal.addEventListener('click', (e)=>{ if (e.target === priceModal) closePriceModal(); });

    // attach to any .show-prices anchors
    document.querySelectorAll('.show-prices').forEach(el => el.addEventListener('click', (e)=>{
      // if user holds ctrl/meta, let them open the product page in a new tab
      if (e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      const key = el.dataset.product;
      openPriceModal(key);
    }));

    // Price modal buy handler: attempt Stripe Checkout directly from the modal
    if (priceModal) {
      priceModal.addEventListener('click', async (e) => {
        const b = e.target.closest('.buy');
        if (!b) return;
        e.preventDefault();
        const href = b.getAttribute('href') || b.href || '';
        const url = new URL(href, window.location.href);
        const price = url.searchParams.get('price') || '';
        const product = url.searchParams.get('product') || '';
        if (price === '0' || price === 'Free') {
          // free trial: navigate to product page and open trial
          window.location.href = url.pathname + '?open=pay&product=' + encodeURIComponent(product) + '&price=0';
          return;
        }
        try {
          b.textContent = 'Processing...';
          b.classList.add('disabled');
          b.setAttribute('aria-disabled', 'true');
          const resp = await fetch('/create-checkout-session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ product, amount: price, customerName: (document.getElementById('payerName')?.value || ''), customerEmail: (document.getElementById('payerEmail')?.value || '') })
          });
          if (!resp.ok) throw new Error('Server returned ' + resp.status);
          const payload = await resp.json();
          if (payload && payload.url) {
            window.location.href = payload.url;
          } else {
            throw new Error('Invalid response');
          }
        } catch (err) {
          console.error(err);
          alert('Card payments currently unavailable. You will be redirected to the product page.');
          window.location.href = url.pathname + '?open=pay&product=' + encodeURIComponent(product) + '&price=' + price;
        } finally {
          b.classList.remove('disabled');
          b.removeAttribute('aria-disabled');
          b.textContent = `Buy $${price}`;
        }
      });
    }

    // If a product page was opened with ?open=pay params, auto-open the payment modal
    (function(){
      try{
        const params = new URLSearchParams(window.location.search);
        if (params.get('open') === 'pay'){
          const prod = params.get('product') || '';
          const price = params.get('price') || '';
          const pm = document.getElementById('paymentModal');
          const payProduct = document.getElementById('payProduct');
          const payAmount = document.getElementById('payAmount');
          if (pm && payProduct && payAmount){
            payProduct.textContent = prod;
            payAmount.textContent = price === '0' ? 'Free' : `$${price}`;
            pm.classList.add('show'); pm.setAttribute('aria-hidden','false');
            const emailField = document.getElementById('payerEmail'); if (emailField) emailField.value = email || '';
          }
        }
      }catch(e){/* ignore */}
    })();

  })();

});