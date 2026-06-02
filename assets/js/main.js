;(function(){
'use strict';

function init(){
    // --- PRELOADER ---
    var preloader = document.getElementById('preloader');
    if(preloader){
        setTimeout(function(){ preloader.classList.add('hidden'); }, 800);
        setTimeout(function(){
            if(!preloader.classList.contains('hidden')) preloader.classList.add('hidden');
        }, 3000);
    }

    // --- NAVBAR ---
    var navbar = document.getElementById('navbar');
    var menuToggle = document.getElementById('menu-toggle');
    var mobileMenu = document.getElementById('mobile-menu');
    var snapContainer = document.querySelector('.snap-container');
    var lastScroll = 0;

    function getScrollTop(){
        return snapContainer ? snapContainer.scrollTop : window.scrollY;
    }

    if(navbar && snapContainer){
        snapContainer.addEventListener('scroll', function(){
            var cs = getScrollTop();
            navbar.classList.toggle('scrolled', cs > 80);
            if(cs > lastScroll && cs > 300){
                navbar.style.transform = 'translateY(-100%)';
            } else {
                navbar.style.transform = 'translateY(0)';
            }
            lastScroll = cs;
            updateActiveLink();
        });
    }

    function updateActiveLink(){
        if(!snapContainer) return;
        var sections = document.querySelectorAll('section[id]');
        var links = document.querySelectorAll('.nav-links a');
        var current = '';
        var st = getScrollTop();
        sections.forEach(function(s){
            var top = s.offsetTop - 200;
            if(st >= top && st < top + s.offsetHeight){
                current = s.id;
            }
        });
        links.forEach(function(l){
            l.classList.toggle('active', l.getAttribute('href') === '#' + current);
        });
    }

    // --- MOBILE MENU ---
    if(menuToggle && mobileMenu){
        menuToggle.addEventListener('click', function(){
            menuToggle.classList.toggle('active');
            mobileMenu.classList.toggle('open');
            document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
        });
        mobileMenu.querySelectorAll('a').forEach(function(link){
            link.addEventListener('click', function(){
                menuToggle.classList.remove('active');
                mobileMenu.classList.remove('open');
                document.body.style.overflow = '';
            });
        });
    }

    // --- SMOOTH SCROLL ---
    document.querySelectorAll('a[href^="#"]').forEach(function(a){
        a.addEventListener('click', function(e){
            var href = this.getAttribute('href');
            if(!href || href === '#') return;
            e.preventDefault();
            var target = document.querySelector(href);
            if(target && snapContainer){
                var offset = target.offsetTop - 60;
                snapContainer.scrollTo({top:offset, behavior:'smooth'});
            }
        });
    });

    // --- GOLD PARTICLES (Canvas) ---
    var canvas = document.getElementById('particles-canvas');
    if(canvas){
        var ctx = canvas.getContext('2d');
        var particles = [];
        var animId;

        function resize(){
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }

        function Particle(){
            this.reset = function(){
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 2 + 0.3;
                this.speedY = -Math.random() * 0.4 - 0.15;
                this.speedX = (Math.random() - 0.5) * 0.25;
                this.opacity = Math.random() * 0.5 + 0.1;
                this.life = 0;
                this.maxLife = Math.random() * 300 + 200;
            };
            this.reset();
            this.update = function(){
                this.x += this.speedX;
                this.y += this.speedY;
                this.life++;
                this.currentOpacity = this.opacity * (0.5 + 0.5 * Math.sin(this.life * 0.02));
                if(this.life > this.maxLife || this.y < -10){
                    this.reset();
                    this.y = canvas.height + 10;
                }
            };
            this.draw = function(){
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(212,175,55,' + this.currentOpacity + ')';
                ctx.fill();
                if(this.size > 1.2){
                    ctx.beginPath();
                    ctx.arc(this.x, this.y, this.size * 2.5, 0, Math.PI * 2);
                    ctx.fillStyle = 'rgba(212,175,55,' + (this.currentOpacity * 0.1) + ')';
                    ctx.fill();
                }
            };
        }

        function initParticles(){
            resize();
            var count = Math.min(Math.floor(canvas.width * 0.04), 60);
            particles = [];
            for(var i=0; i<count; i++) particles.push(new Particle());
        }

        function animate(){
            ctx.clearRect(0,0,canvas.width,canvas.height);
            particles.forEach(function(p){ p.update(); p.draw(); });
            animId = requestAnimationFrame(animate);
        }

        initParticles();
        animate();
        window.addEventListener('resize', initParticles);
    }

    // --- COUNTERS ---
    var counters = document.querySelectorAll('.stat-number');
    var counterObs = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
            if(entry.isIntersecting){
                var el = entry.target;
                var target = parseInt(el.getAttribute('data-count')) || 0;
                var start = performance.now();
                var dur = 2000;
                (function upd(now){
                    var p = Math.min((now - start) / dur, 1);
                    var ease = 1 - Math.pow(1 - p, 3);
                    el.textContent = Math.floor(ease * target).toLocaleString() + '+';
                    if(p < 1) requestAnimationFrame(upd);
                    else el.textContent = target.toLocaleString() + '+';
                })(start);
                counterObs.unobserve(el);
            }
        });
    }, {threshold:0.5});
    counters.forEach(function(c){ counterObs.observe(c); });

    // --- REVEAL ON SCROLL ---
    var revealEls = document.querySelectorAll('.service-card, .barber-card, .testimonial-card, .gallery-item');
    var revObs = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
            if(entry.isIntersecting){
                entry.target.style.animation = 'fadeIn 0.7s ease forwards';
                revObs.unobserve(entry.target);
            }
        });
    }, {threshold:0.08});
    revealEls.forEach(function(el){
        el.style.opacity = '0';
        revObs.observe(el);
    });

    // --- FORM ---
    var form = document.querySelector('.contact-form');
    if(form){
        form.addEventListener('submit', function(e){
            e.preventDefault();
            var btn = form.querySelector('.btn-gold');
            var orig = btn.innerHTML;
            btn.innerHTML = 'Enviando...';
            btn.disabled = true;
            setTimeout(function(){
                btn.innerHTML = '✓ Mensaje Enviado';
                btn.style.background = 'rgba(212,175,55,0.2)';
                btn.style.color = '#D4AF37';
                btn.style.border = '1px solid rgba(212,175,55,0.3)';
                setTimeout(function(){
                    btn.innerHTML = orig;
                    btn.style.background = '';
                    btn.style.color = '';
                    btn.style.border = '';
                    btn.disabled = false;
                    form.reset();
                }, 3000);
            }, 1500);
        });
    }

    // --- HERO PARALLAX ---
    var hero = document.querySelector('.hero');
    if(hero){
        document.addEventListener('mousemove', function(e){
            var overlay = hero.querySelector('.hero-overlay');
            if(overlay){
                var x = (e.clientX / window.innerWidth - 0.5) * 15;
                var y = (e.clientY / window.innerHeight - 0.5) * 15;
                overlay.style.backgroundPosition = (50 + x) + '% ' + (50 + y) + '%';
            }
        });
    }

    // --- GALLERY LIGHTBOX ---
    var galleryItems = document.querySelectorAll('.gallery-item');
    if(galleryItems.length){
        var lb = document.createElement('div');
        lb.className = 'gallery-lightbox';
        lb.innerHTML = '<button class="lb-close" aria-label="Cerrar">&times;</button><img class="lb-img" src="" alt=""><div class="lb-caption"></div>';
        document.body.appendChild(lb);
        var lbImg = lb.querySelector('.lb-img');
        var lbCap = lb.querySelector('.lb-caption');
        lb.addEventListener('click', function(e){
            if(e.target === lb || e.target === lb.querySelector('.lb-close')){
                lb.classList.remove('open');
                document.body.style.overflow = '';
                if(snapContainer) snapContainer.style.overflow = '';
            }
        });
        document.addEventListener('keydown', function(e){
            if(e.key === 'Escape' && lb.classList.contains('open')){
                lb.classList.remove('open');
                document.body.style.overflow = '';
                if(snapContainer) snapContainer.style.overflow = '';
            }
        });
        galleryItems.forEach(function(item){
            item.addEventListener('click', function(){
                var img = this.querySelector('img');
                var cap = this.querySelector('.gallery-overlay span');
                if(img){
                    lbImg.src = img.src;
                    lbImg.alt = img.alt;
                    lbCap.textContent = cap ? cap.textContent : '';
                    lb.classList.add('open');
                    document.body.style.overflow = 'hidden';
                    if(snapContainer) snapContainer.style.overflow = 'hidden';
                }
            });
        });
    }

    // --- SERVICE CARD ICONS ---
    document.querySelectorAll('.service-card').forEach(function(card){
        card.addEventListener('mouseenter', function(){
            var icon = this.querySelector('.card-icon i');
            if(icon) icon.style.transform = 'scale(1.15) rotate(3deg)';
        });
        card.addEventListener('mouseleave', function(){
            var icon = this.querySelector('.card-icon i');
            if(icon) icon.style.transform = '';
        });
    });

    console.log('%c Brotherhood Deluxe ',
        'background:#D4AF37;color:#0B0B0B;font-size:14px;font-weight:bold;padding:6px 14px;border-radius:2px;');
    console.log('%c Mas que una barberia, una hermandad. ',
        'color:#D4AF37;font-size:11px;font-style:italic;');
}

// Run on DOM ready
if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

})();
