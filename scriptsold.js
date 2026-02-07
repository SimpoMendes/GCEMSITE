document.addEventListener('DOMContentLoaded', () => {

  const CLOUD_NAME = "dg38hyxzi"; 
  const UPLOAD_PRESET = "news_upload"; 
  let isAdmin = false;

  // ===== Slider =====
  const slides = document.querySelectorAll('.slide');
  if(slides.length > 0){
    let currentSlide = 0;
    const showSlide = i => slides.forEach((s, idx) => s.classList.toggle('active', idx === i));
    const nextSlide = () => { currentSlide = (currentSlide + 1) % slides.length; showSlide(currentSlide); };
    showSlide(currentSlide);
    setInterval(nextSlide, 4000);
  }

  // ===== Menu Mobile =====
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('header nav');
  if(menuToggle && nav){
    menuToggle.addEventListener('click', () => nav.classList.toggle('active'));
    document.querySelectorAll('header nav a').forEach(a => {
      a.addEventListener('click', e => {
        e.preventDefault();
        const target = document.querySelector(a.getAttribute('href'));
        if(target) target.scrollIntoView({behavior:'smooth'});
        nav.classList.remove('active');
      });
    });
  }

  // ===== Scroll Reveal =====
  const sections = document.querySelectorAll('section');
  const reveal = () => sections.forEach(sec => {
    const top = sec.getBoundingClientRect().top;
    if(top < window.innerHeight - 100) sec.classList.add('visible');
  });
  if(sections.length > 0){ window.addEventListener('scroll', reveal); reveal(); }

  // ===== Pedido de Oração =====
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
          alert('Pedido de oração enviado com sucesso! 🙏');
          prayerForm.reset();
        } else alert('Erro ao enviar. Tente novamente.');
      } catch(err){ alert('Erro de conexão. Verifique sua internet.'); }
    });
  }

  // ===== Notícias e Depoimentos =====
  let news = JSON.parse(localStorage.getItem('news')) || [];
  let testimonials = JSON.parse(localStorage.getItem('testimonials')) || [];
  const newsContainer = document.querySelector('#news-container');
  const testimonialsContainer = document.querySelector('.testimonials-container');

  function renderNews(){
    newsContainer.innerHTML = '';
    news.slice(-3).reverse().forEach((item, idx) => {
      const article = document.createElement('article');
      article.className = 'news-item';
      article.innerHTML = `
        ${item.image ? `<img src="${item.image}" alt="Imagem da notícia">` : ''}
        <div class="news-content">
          <div class="news-date">${item.date}</div>
          <h3>${item.title}</h3>
          <p>${item.content}</p>
        </div>
      `;
      if(isAdmin){
        const btn = document.createElement('button');
        btn.className = 'delete-btn';
        btn.innerHTML = '<i class="fas fa-trash"></i>';
        btn.addEventListener('click', () => {
          if(confirm('Deseja realmente deletar esta notícia?')){
            news.splice(news.length - 1 - idx, 1);
            localStorage.setItem('news', JSON.stringify(news));
            renderNews();
          }
        });
        article.appendChild(btn);
      }
      newsContainer.appendChild(article);
    });
  }

  function renderTestimonials(){
    testimonialsContainer.innerHTML = '';
    testimonials.slice(-3).reverse().forEach((item, idx) => {
      const div = document.createElement('div');
      div.className = 'testimonial';
      div.innerHTML = `
        ${item.image ? `<img src="${item.image}" alt="Imagem do depoimento">` : ''}
        <h4>${item.author}</h4>
        <p>${item.content}</p>
      `;
      if(isAdmin){
        const btn = document.createElement('button');
        btn.className = 'delete-btn';
        btn.innerHTML = '<i class="fas fa-trash"></i>';
        btn.addEventListener('click', () => {
          if(confirm('Deseja realmente deletar este depoimento?')){
            testimonials.splice(testimonials.length - 1 - idx, 1);
            localStorage.setItem('testimonials', JSON.stringify(testimonials));
            renderTestimonials();
          }
        });
        div.appendChild(btn);
      }
      testimonialsContainer.appendChild(div);
    });
  }

  renderNews();
  renderTestimonials();

  // ===== Painel Admin =====
  const adminForm = document.querySelector('#admin-form');
  const ADMIN_PASSWORD = "1234";
  const adminIcon = document.querySelector('#admin-login-icon');

  adminIcon.addEventListener('click', () => {
    const pass = prompt("Digite a senha do admin:");
    if(pass === ADMIN_PASSWORD){
      isAdmin = true;
      adminForm.style.display = adminForm.style.display === 'flex' ? 'none' : 'flex';
      adminForm.scrollIntoView({behavior: 'smooth'});
      alert('Painel admin aberto!');
      renderNews();
      renderTestimonials();
    } else alert('Senha incorreta!');
  });

  document.querySelector('#close-admin').addEventListener('click', () => {
    adminForm.style.display = 'none';
  });

  // ===== Adicionar Notícia =====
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
      formData.append('upload_preset', UPLOAD_PRESET);
      try {
        const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/upload`, { method: 'POST', body: formData });
        const data = await res.json();
        imageUrl = data.secure_url;
      } catch(err){ alert('Erro ao enviar imagem'); return; }
    }

    news.push({ title, date, content, image: imageUrl });
    localStorage.setItem('news', JSON.stringify(news));
    document.querySelector('#news-title').value = '';
    document.querySelector('#news-date').value = '';
    document.querySelector('#news-content').value = '';
    document.querySelector('#news-image-upload').value = '';
    renderNews();
    alert('Notícia adicionada com sucesso!');
  });

  // ===== Adicionar Depoimento =====
  document.querySelector('#add-testimonial').addEventListener('click', async () => {
    const author = document.querySelector('#testimonial-name').value.trim();
    const content = document.querySelector('#testimonial-text').value.trim();
    const file = document.querySelector('#testimonial-image-upload').files[0];
    if(!author || !content){ alert('Preencha todos os campos'); return; }

    let imageUrl = '';
    if(file){
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', UPLOAD_PRESET);
      try {
        const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/upload`, { method: 'POST', body: formData });
        const data = await res.json();
        imageUrl = data.secure_url;
      } catch(err){ alert('Erro ao enviar imagem'); return; }
    }

    testimonials.push({ author, content, image: imageUrl });
    localStorage.setItem('testimonials', JSON.stringify(testimonials));
    document.querySelector('#testimonial-name').value = '';
    document.querySelector('#testimonial-text').value = '';
    document.querySelector('#testimonial-image-upload').value = '';
    renderTestimonials();
    alert('Depoimento adicionado com sucesso!');
  });

});
