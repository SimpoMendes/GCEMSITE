// scripts.js
// Espera o carregamento completo do DOM
document.addEventListener('DOMContentLoaded', () => {

  // ===== CONFIGURAÇÕES FIREBASE =====
  const firebaseConfig = {
    apiKey: "AIzaSyDChGYXMg6S-QXcq1SyjWtBSzbnpx6gKzY",
    authDomain: "celulaatos2-fb1e6.firebaseapp.com",
    projectId: "celulaatos2-fb1e6",
    storageBucket: "celulaatos2-fb1e6.appspot.com",
    messagingSenderId: "969931351469",
    appId: "1:969931351469:web:EXEMPLO",
  };

  // Inicializa Firebase
  firebase.initializeApp(firebaseConfig);
  const auth = firebase.auth();
  const db = firebase.firestore();

  let isAdmin = false;

  // ===== SLIDER =====
  const slides = document.querySelectorAll('.slide');
  if (slides.length > 0) {
    let currentSlide = 0;
    const showSlide = i => slides.forEach((s, idx) => s.classList.toggle('active', idx === i));
    const nextSlide = () => { currentSlide = (currentSlide + 1) % slides.length; showSlide(currentSlide); };
    showSlide(currentSlide);
    setInterval(nextSlide, 4000);
  }

  // ===== MENU MOBILE =====
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('header nav');
  const header = document.querySelector('header');
  
  if (menuToggle && nav) {
    // Toggle do menu
    menuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      nav.classList.toggle('active');
      menuToggle.innerHTML = nav.classList.contains('active') ? 
        '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
    });

    // Navegação suave e fechamento do menu
    document.querySelectorAll('header nav a').forEach(a => {
      a.addEventListener('click', e => {
        e.preventDefault();
        const target = document.querySelector(a.getAttribute('href'));
        if (target) {
          target.scrollIntoView({behavior:'smooth', block: 'start'});
          // Ajusta o scroll para compensar o header fixo
          setTimeout(() => {
            window.scrollBy(0, -80);
          }, 500);
        }
        nav.classList.remove('active');
        menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
      });
    });

    // Fecha o menu ao clicar fora dele
    document.addEventListener('click', (e) => {
      if (!header.contains(e.target) && nav.classList.contains('active')) {
        nav.classList.remove('active');
        menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
      }
    });

    // Fecha o menu ao redimensionar a tela
    window.addEventListener('resize', () => {
      if (window.innerWidth > 768 && nav.classList.contains('active')) {
        nav.classList.remove('active');
        menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
      }
    });
  }

  // ===== SCROLL REVEAL =====
  const sections = document.querySelectorAll('section');
  const reveal = () => sections.forEach(sec => {
    const top = sec.getBoundingClientRect().top;
    if(top < window.innerHeight - 100) {
      sec.classList.add('visible');
      sec.classList.add('fade-in');
    }
  });
  if(sections.length > 0){ 
    window.addEventListener('scroll', reveal); 
    reveal(); 
  }

  // ===== EFEITO PARALLAX NO HEADER =====
  window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const header = document.querySelector('header');
    if (scrolled > 50) {
      header.style.background = 'rgba(255, 255, 255, 0.98)';
      header.style.boxShadow = '0 4px 30px rgba(0, 0, 0, 0.1)';
    } else {
      header.style.background = 'rgba(255, 255, 255, 0.95)';
      header.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.08)';
    }
  });

  // ===== FORMULÁRIO DE PEDIDO DE ORAÇÃO =====
  const prayerForm = document.querySelector('#prayerForm');
  if(prayerForm){
    prayerForm.addEventListener('submit', async e => {
      e.preventDefault();
      const name = document.querySelector('#name').value.trim();
      const email = document.querySelector('#email').value.trim();
      const prayer = document.querySelector('#prayerText').value.trim();
      if(!name || !email || !prayer){ alert('Preencha todos os campos'); return; }
      const data = new FormData(prayerForm);
      try {
        const response = await fetch(prayerForm.action, {
          method: prayerForm.method,
          body: data,
          headers: { Accept: 'application/json' }
        });
        if(response.ok){
          // Efeito visual de sucesso
          const button = prayerForm.querySelector('button');
          const originalText = button.innerHTML;
          button.innerHTML = '<i class="fas fa-check"></i> Enviado!';
          button.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
          
          setTimeout(() => {
            alert('Pedido de oração enviado com sucesso! 🙏');
            prayerForm.reset();
            button.innerHTML = originalText;
            button.style.background = '';
          }, 1500);
        } else {
          alert('Erro ao enviar. Tente novamente.');
        }
      } catch(err){ alert('Erro de conexão. Verifique sua internet.'); }
    });
  }

  const newsContainer = document.querySelector('#news-container');
const testimonialsContainer = document.querySelector('.testimonials-container');

async function renderNews() {
  newsContainer.innerHTML = '';
  const snapshot = await db.collection('news').orderBy('date', 'desc').limit(3).get();
  snapshot.forEach(doc => {
    const item = doc.data();
    const formattedDate = new Date(item.date).toLocaleDateString('pt-BR');
    const article = document.createElement('article');
    article.className = 'news-item';
    article.innerHTML = `
      ${item.image ? `<img src="${item.image}" alt="Imagem da notícia">` : ''}
      <div class="news-content">
        <div class="news-date">${formattedDate}</div>
        <h3>${item.title}</h3>
        <p>${item.content}</p>
      </div>
    `;
    if (isAdmin) {
      const btn = document.createElement('button');
      btn.className = 'delete-btn';
      btn.innerHTML = '<i class="fas fa-trash"></i>';
      btn.addEventListener('click', async () => {
        if (confirm('Deseja realmente deletar esta notícia?')) {
          await db.collection('news').doc(doc.id).delete();
          renderNews();
        }
      });
      article.appendChild(btn);
    }
    newsContainer.appendChild(article);
  });
}

async function renderTestimonials() {
  testimonialsContainer.innerHTML = '';
  const snapshot = await db.collection('testimonials').orderBy('timestamp', 'desc').limit(6).get();

  const testimonials = [];

  snapshot.forEach(doc => {
    const item = doc.data();
    const div = document.createElement('div');
    div.className = 'testimonial';
    div.innerHTML = `
      ${item.image ? `<img src="${item.image}" alt="Imagem do depoimento">` : ''}
      <h4>${item.author}</h4>
      <p>${item.content}</p>
    `;
    if (isAdmin) {
      const btn = document.createElement('button');
      btn.className = 'delete-btn';
      btn.innerHTML = '<i class="fas fa-trash"></i>';
      btn.addEventListener('click', async () => {
        if (confirm('Deseja realmente deletar este Testemunho?')) {
          await db.collection('testimonials').doc(doc.id).delete();
          renderTestimonials();
        }
      });
      div.appendChild(btn);
    }

    testimonials.push(div);
  });

  // Exibir o primeiro depoimento
  let currentIndex = 0;
  if (testimonials.length > 0) {
    testimonialsContainer.appendChild(testimonials[currentIndex]);
  }

  // Trocar depoimento a cada 5 segundos
  setInterval(() => {
    if (testimonials.length > 1) {
      testimonialsContainer.innerHTML = ''; // limpa o container
      currentIndex = (currentIndex + 1) % testimonials.length; // próximo depoimento
      testimonialsContainer.appendChild(testimonials[currentIndex]);
    }
  }, 20000);
}

renderNews();
renderTestimonials();

  // ===== PAINEL ADMIN COM LOGIN FIREBASE =====
  const adminForm = document.querySelector('#admin-form');
  const adminIcon = document.querySelector('#admin-login-icon');

  adminIcon.addEventListener('click', async () => {
    const email = prompt("Digite o email do admin:");
    const password = prompt("Digite a senha do admin:");
    try {
      await auth.signInWithEmailAndPassword(email, password);
      isAdmin = true;
      adminForm.style.display = 'flex';
      adminForm.scrollIntoView({behavior: 'smooth'});
      alert('Painel admin aberto!');
      renderNews();
      renderTestimonials();
    } catch(err){
      alert("Falha no login: " + err.message);
    }
  });

  document.querySelector('#close-admin').addEventListener('click', () => {
    adminForm.style.display = 'none';
  });

  // ===== ADICIONAR NOTÍCIA =====
  document.querySelector('#add-news').addEventListener('click', async () => {
    const title = document.querySelector('#news-title').value.trim();
    const date = document.querySelector('#news-date').value;
    const content = document.querySelector('#news-content').value.trim();
    const file = document.querySelector('#news-image-upload').files[0];
    if(!title || !date || !content){ alert('Preencha todos os campos!'); return; }

    let imageUrl = '';
    if(file){
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', 'news_upload');
      try {
        const res = await fetch(`https://api.cloudinary.com/v1_1/dg38hyxzi/upload`, { method: 'POST', body: formData });
        const data = await res.json();
        imageUrl = data.secure_url;
      } catch(err){ alert('Erro ao enviar imagem'); return; }
    }

    await db.collection('news').add({ title, date, content, image: imageUrl });
    document.querySelector('#news-title').value = '';
    document.querySelector('#news-date').value = '';
    document.querySelector('#news-content').value = '';
    document.querySelector('#news-image-upload').value = '';
    renderNews();
    alert('Notícia adicionada com sucesso!');
  });

  // ===== ADICIONAR DEPOIMENTO =====
  document.querySelector('#add-testimonial').addEventListener('click', async () => {
    const author = document.querySelector('#testimonial-name').value.trim();
    const content = document.querySelector('#testimonial-text').value.trim();
    const file = document.querySelector('#testimonial-image-upload').files[0];
    if(!author || !content){ alert('Preencha todos os campos'); return; }

    let imageUrl = '';
    if(file){
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', 'news_upload');
      try {
        const res = await fetch(`https://api.cloudinary.com/v1_1/dg38hyxzi/upload`, { method: 'POST', body: formData });
        const data = await res.json();
        imageUrl = data.secure_url;
      } catch(err){ alert('Erro ao enviar imagem'); return; }
    }

    await db.collection('testimonials').add({ author, content, image: imageUrl, timestamp: firebase.firestore.FieldValue.serverTimestamp() });
    document.querySelector('#testimonial-name').value = '';
    document.querySelector('#testimonial-text').value = '';
    document.querySelector('#testimonial-image-upload').value = '';
    renderTestimonials();
    alert('Depoimento adicionado com sucesso!');
  });

});
