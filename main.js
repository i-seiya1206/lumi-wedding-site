/* ============================================
   LUMI by GRING - Main JavaScript
   Animations, Interactions, and UX
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  // --- Auto-Crop Logo Images ---
  // The original logos have large whitespace margins.
  // This function trims them to just the text/graphic content.
  function cropLogoImage(sourceElement, targetElements) {
    if (!sourceElement || !targetElements.length) return;

    const sourceImg = new Image();
    sourceImg.crossOrigin = 'anonymous';
    sourceImg.onload = function() {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = sourceImg.naturalWidth;
      canvas.height = sourceImg.naturalHeight;
      ctx.drawImage(sourceImg, 0, 0);

      try {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        const w = canvas.width;
        const h = canvas.height;

        let top = h, bottom = 0, left = w, right = 0;
        const threshold = 240;

        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const i = (y * w + x) * 4;
            const r = data[i], g = data[i+1], b = data[i+2], a = data[i+3];
            if (a > 20 && (r < threshold || g < threshold || b < threshold)) {
              if (y < top) top = y;
              if (y > bottom) bottom = y;
              if (x < left) left = x;
              if (x > right) right = x;
            }
          }
        }

        if (top >= bottom || left >= right) return;

        const contentW = right - left;
        const contentH = bottom - top;
        const padX = Math.round(contentW * 0.1);
        const padY = Math.round(contentH * 0.12);

        const cropLeft = Math.max(0, left - padX);
        const cropTop = Math.max(0, top - padY);
        const cropRight = Math.min(w, right + padX);
        const cropBottom = Math.min(h, bottom + padY);
        const cropW = cropRight - cropLeft;
        const cropH = cropBottom - cropTop;

        const croppedCanvas = document.createElement('canvas');
        croppedCanvas.width = cropW;
        croppedCanvas.height = cropH;
        const croppedCtx = croppedCanvas.getContext('2d');
        croppedCtx.drawImage(canvas, cropLeft, cropTop, cropW, cropH, 0, 0, cropW, cropH);

        const croppedUrl = croppedCanvas.toDataURL('image/png');
        targetElements.forEach(img => { img.src = croppedUrl; });
      } catch(e) {
        // CORS or security error - keep original
      }
    };
    sourceImg.src = sourceElement.src;
  }

  // Crop logo-text.png instances (nav, CTA, footer)
  const textLogoTargets = document.querySelectorAll('.nav-logo-img, .cta-logo-img, .footer-logo-img');
  if (textLogoTargets.length) {
    cropLogoImage(textLogoTargets[0], Array.from(textLogoTargets));
  }

  // Crop logo-script.png instances (loader, hero, mobile menu)
  const scriptLogoTargets = document.querySelectorAll('.loader-logo-img, .hero-logo-img, .mobile-menu-logo');
  if (scriptLogoTargets.length) {
    cropLogoImage(scriptLogoTargets[0], Array.from(scriptLogoTargets));
  }

  // --- Loader ---
  const loader = document.getElementById('loader');
  
  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('loaded');
    }, 800);
  });

  // Fallback: Remove loader after 3s even if images haven't loaded
  setTimeout(() => {
    if (!loader.classList.contains('loaded')) {
      loader.classList.add('loaded');
    }
  }, 3000);


  // --- Navbar Scroll ---
  const navbar = document.getElementById('navbar');
  let lastScroll = 0;

  function handleNavScroll() {
    const currentScroll = window.scrollY;
    
    if (currentScroll > 80) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    
    lastScroll = currentScroll;
  }

  window.addEventListener('scroll', throttle(handleNavScroll, 100));
  handleNavScroll();


  // --- Mobile Menu ---
  const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileLinks = mobileMenu.querySelectorAll('a');

  navToggle.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.contains('open');
    
    if (isOpen) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  });

  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      closeMobileMenu();
    });
  });

  function openMobileMenu() {
    navToggle.classList.add('active');
    mobileMenu.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileMenu() {
    navToggle.classList.remove('active');
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  }


  // --- Scroll Animations (Intersection Observer) ---
  const animatedElements = document.querySelectorAll('[data-animate]');
  
  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -60px 0px',
    threshold: 0.1
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = el.dataset.delay || 0;
        
        setTimeout(() => {
          el.classList.add('animated');
        }, parseInt(delay));
        
        observer.unobserve(el);
      }
    });
  }, observerOptions);

  animatedElements.forEach(el => observer.observe(el));


  // --- FAQ Accordion ---
  const faqQuestions = document.querySelectorAll('.faq-question');

  faqQuestions.forEach(question => {
    question.addEventListener('click', () => {
      const answer = question.nextElementSibling;
      const isOpen = answer.classList.contains('open');
      
      // Close all others
      faqQuestions.forEach(q => {
        const a = q.nextElementSibling;
        q.setAttribute('aria-expanded', 'false');
        a.classList.remove('open');
      });

      // Toggle current
      if (!isOpen) {
        question.setAttribute('aria-expanded', 'true');
        answer.classList.add('open');
      }
    });
  });


  // --- Fixed CTA (Mobile) ---
  const fixedCta = document.getElementById('fixedCta');
  const heroSection = document.getElementById('hero');
  const ctaSection = document.getElementById('cta');

  function handleFixedCta() {
    if (!fixedCta || window.innerWidth > 768) return;

    const heroBottom = heroSection.getBoundingClientRect().bottom;
    const ctaTop = ctaSection.getBoundingClientRect().top;
    const windowHeight = window.innerHeight;

    if (heroBottom < 0 && ctaTop > windowHeight) {
      fixedCta.classList.add('visible');
    } else {
      fixedCta.classList.remove('visible');
    }
  }

  window.addEventListener('scroll', throttle(handleFixedCta, 100));
  window.addEventListener('resize', debounce(handleFixedCta, 200));


  // --- Smooth Scroll for Anchor Links ---
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      
      if (target) {
        const offset = 80; // Account for fixed navbar
        const targetPosition = target.getBoundingClientRect().top + window.scrollY - offset;
        
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });


  // --- Gallery Infinite Scroll (Clone items) ---
  const galleryScroll = document.querySelector('.gallery-scroll');
  
  if (galleryScroll) {
    const items = galleryScroll.querySelectorAll('.gallery-item');
    // Clone items for seamless infinite scroll
    items.forEach(item => {
      const clone = item.cloneNode(true);
      galleryScroll.appendChild(clone);
    });
  }


  // --- Hero Static Image (no parallax/animation) ---
  // Hero background is now a static image, no motion effects.


  // --- Active Nav Link Highlight ---
  const sections = document.querySelectorAll('section[id]');
  
  function highlightNavLink() {
    const scrollY = window.scrollY;

    sections.forEach(section => {
      const sectionTop = section.offsetTop - 120;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');

      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        document.querySelectorAll('.nav-links a').forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', throttle(highlightNavLink, 100));


  // --- Utility Functions ---
  function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }

  function debounce(func, wait) {
    let timeout;
    return function(...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  }
});
