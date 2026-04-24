document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Efeito de Scroll na Navbar
    const header = document.getElementById('header');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // 2. Menu Mobile (Hamburger)
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    
    if (hamburger) {
        hamburger.addEventListener('click', () => {
            navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
            navLinks.style.flexDirection = 'column';
            navLinks.style.position = 'absolute';
            navLinks.style.top = '100%';
            navLinks.style.left = '0';
            navLinks.style.width = '100%';
            navLinks.style.backgroundColor = 'var(--primary)';
            navLinks.style.padding = '2rem';
        });
    }

    // 3. Smooth Scroll para links âncora
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if(targetId === '#') return;
            
            const target = document.querySelector(targetId);
            if(target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // 4. Animações de Fade-In ao rolar a página
    const fadeElements = document.querySelectorAll('.fade-in, .fade-in-up');
    
    const appearOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const appearOnScroll = new IntersectionObserver(function(entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        });
    }, appearOptions);

    fadeElements.forEach(el => {
        appearOnScroll.observe(el);
    });

    // 5. Efeito Stagger (Cascata) para Grids e Cards
    const staggerGrids = document.querySelectorAll('.stagger-grid');
    
    staggerGrids.forEach(grid => {
        const items = grid.children;
        const gridObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    Array.from(items).forEach((item, index) => {
                        setTimeout(() => {
                            item.classList.add('fade-in');
                            void item.offsetWidth; 
                            item.classList.add('visible');
                        }, index * 150);
                    });
                    observer.unobserve(entry.target);
                }
            });
        }, appearOptions);
        
        Array.from(items).forEach(item => item.classList.add('fade-in'));
        gridObserver.observe(grid);
    });

    // 6. Efeito Ripple (Onda) nos botões
    document.querySelectorAll('.btn-primary, .cta-button').forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            
            const size = Math.max(rect.width, rect.height);
            ripple.style.width = ripple.style.height = `${size}px`;
            
            ripple.style.position = 'absolute';
            ripple.style.borderRadius = '50%';
            ripple.style.background = 'rgba(255, 255, 255, 0.3)';
            ripple.style.transform = 'scale(0)';
            ripple.style.pointerEvents = 'none';
            
            ripple.style.left = `${e.clientX - rect.left - size/2}px`;
            ripple.style.top = `${e.clientY - rect.top - size/2}px`;
            
            ripple.animate([
                { transform: 'scale(0)', opacity: 1 },
                { transform: 'scale(2)', opacity: 0 }
            ], {
                duration: 600,
                easing: 'linear'
            });
            
            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);
            
            setTimeout(() => ripple.remove(), 600);
        });
    });

    // =========================================
    // 7. LÓGICA DO CARROSSEL DE TELAS E DOTS
    // =========================================
    const track = document.querySelector('.carousel-track');
    
    if (track) {
        const slides = Array.from(track.children);
        const nextButton = document.querySelector('.next-btn');
        const prevButton = document.querySelector('.prev-btn');
        const dotsContainer = document.querySelector('.carousel-dots');
        let currentIndex = 0;
        let autoPlayInterval;
        const dots = [];

        // Cria as bolinhas dinamicamente baseada na quantidade de telas
        slides.forEach((_, index) => {
            const dot = document.createElement('div');
            dot.classList.add('dot');
            if (index === 0) dot.classList.add('active'); // A primeira bolinha começa ativa
            
            // Permite clicar na bolinha para ir até a tela correspondente
            dot.addEventListener('click', () => {
                currentIndex = index;
                updateCarousel();
                resetAutoPlay();
            });
            
            dotsContainer.appendChild(dot);
            dots.push(dot); // Guarda na array para facilitar a manipulação
        });

        // Move para o slide correto e atualiza a bolinha ativa
        function updateCarousel() {
            // Pega a largura do primeiro slide em tempo real
            const slideWidth = slides[0].getBoundingClientRect().width;
            track.style.transform = `translateX(-${slideWidth * currentIndex}px)`;
            
            // Atualiza o estado das bolinhas (dots)
            dots.forEach((dot, index) => {
                if (index === currentIndex) {
                    dot.classList.add('active');
                } else {
                    dot.classList.remove('active');
                }
            });
        }

        // Função de ir para o próximo
        function moveToNext() {
            if (currentIndex < slides.length - 1) {
                currentIndex++;
            } else {
                currentIndex = 0; // Volta para o começo se chegar na última tela
            }
            updateCarousel();
        }

        // Clique para o próximo
        nextButton.addEventListener('click', () => {
            moveToNext();
            resetAutoPlay(); // Reseta o timer se o usuário clicar
        });

        // Clique para o anterior
        prevButton.addEventListener('click', () => {
            if (currentIndex > 0) {
                currentIndex--;
            } else {
                currentIndex = slides.length - 1; // Vai para a última tela se estiver na primeira
            }
            updateCarousel();
            resetAutoPlay(); // Reseta o timer se o usuário clicar
        });

        // Recalcula a posição se a janela for redimensionada
        window.addEventListener('resize', updateCarousel);
        
        // Timer de auto-play (passa sozinho a cada 5 segundos)
        function startAutoPlay() {
            autoPlayInterval = setInterval(moveToNext, 5000);
        }

        function resetAutoPlay() {
            clearInterval(autoPlayInterval);
            startAutoPlay();
        }

        // Inicia o auto-play
        startAutoPlay();
    }
});