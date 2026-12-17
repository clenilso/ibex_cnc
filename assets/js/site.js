(() => {
    const header = document.getElementById('siteHeader');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mainNav = document.getElementById('mainNav');
    const navBackdrop = document.getElementById('navBackdrop');
    const navLinks = Array.from(document.querySelectorAll('.main-nav a'));

    // Progressive scroll reveal with guaranteed visibility fallback
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
        const revealEls = Array.from(document.querySelectorAll('.reveal'));
        document.documentElement.classList.add('js-ready');

        const revealInView = () => {
            const cutoff = window.innerHeight + 60;
            revealEls.forEach((el) => {
                if (el.classList.contains('is-visible')) return;
                const rect = el.getBoundingClientRect();
                if (rect.top <= cutoff) {
                    el.classList.add('is-visible');
                }
            });
        };

        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.01, rootMargin: '0px 0px 60px 0px' }
        );

        revealEls.forEach((el) => revealObserver.observe(el));
        revealInView();
        window.addEventListener('scroll', revealInView, { passive: true });
        window.addEventListener('hashchange', () => setTimeout(revealInView, 120));
    }

    // Mobile drawer controls
    const setMenuOpen = (open) => {
        if (!mainNav || !mobileMenuBtn) return;
        mainNav.classList.toggle('is-open', open);
        mobileMenuBtn.setAttribute('aria-expanded', String(open));
        mobileMenuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
        if (navBackdrop) navBackdrop.hidden = !open;
        document.body.style.overflow = open ? 'hidden' : '';
    };

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            setMenuOpen(!mainNav.classList.contains('is-open'));
        });
    }

    if (navBackdrop) {
        navBackdrop.addEventListener('click', () => setMenuOpen(false));
    }

    navLinks.forEach((link) => {
        link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mainNav?.classList.contains('is-open')) {
            setMenuOpen(false);
            mobileMenuBtn?.focus();
        }
    });

    // Header scroll class
    const syncHeader = () => {
        if (!header) return;
        header.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });

    // Active nav link highlight by visible section
    const sections = navLinks
        .map((link) => {
            const href = link.getAttribute('href');
            if (!href || !href.startsWith('#')) return null;
            const target = document.querySelector(href);
            return target ? { link, target } : null;
        })
        .filter(Boolean);

    if ('IntersectionObserver' in window && sections.length) {
        const activeObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    navLinks.forEach((l) => l.classList.remove('is-active'));
                    const match = sections.find((item) => item.target === entry.target);
                    if (match) match.link.classList.add('is-active');
                });
            },
            { rootMargin: '-35% 0px -55% 0px' }
        );
        sections.forEach(({ target }) => activeObserver.observe(target));
    }

    // Pre-select product line when clicking specification CTAs
    document.querySelectorAll('[data-select-product]').forEach((trigger) => {
        trigger.addEventListener('click', () => {
            const value = trigger.getAttribute('data-select-product');
            const productSelect = document.getElementById('product');
            const subjectSelect = document.getElementById('subject');
            if (productSelect && value) productSelect.value = value;
            if (subjectSelect && !subjectSelect.value) subjectSelect.value = 'orcamento';
        });
    });

    // Contact form -> WhatsApp with proper encoding and inline status
    const contactForm = document.getElementById('contactForm');
    const formStatus = document.getElementById('formStatus');

    if (contactForm && formStatus) {
        const showStatus = (type, html) => {
            formStatus.className = `form-status is-${type}`;
            formStatus.innerHTML = html;
            formStatus.hidden = false;
        };

        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const requiredFields = Array.from(contactForm.querySelectorAll('[required]'));
            let firstInvalid = null;

            requiredFields.forEach((field) => {
                const valid = field.checkValidity() && field.value.trim().length > 0;
                field.classList.toggle('is-invalid', !valid);
                if (!valid && !firstInvalid) firstInvalid = field;
            });

            if (firstInvalid) {
                showStatus('error', 'Preencha todos os campos obrigatórios corretamente antes de enviar.');
                firstInvalid.focus();
                return;
            }

            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const phone = document.getElementById('phone').value.trim();
            const subject = document.getElementById('subject').value;
            const product = document.getElementById('product').value;
            const message = document.getElementById('message').value.trim();

            const subjectLabels = {
                orcamento: 'Solicitar Orçamento',
                demonstracao: 'Agendar Demonstração',
                suporte: 'Suporte Técnico',
                outro: 'Outro',
            };

            const productLabels = {
                metal: 'IBEX Metal',
                wood: 'IBEX Wood',
                foam: 'IBEX Foam',
                outro: 'Não sei / Outro',
            };

            const lines = [
                '*NOVA MENSAGEM DO SITE IBEX CNC*',
                '',
                `*Nome:* ${name}`,
                `*E-mail:* ${email}`,
                `*Telefone:* ${phone}`,
                `*Assunto:* ${subjectLabels[subject] || 'Outro'}`,
                `*Linha de Interesse:* ${productLabels[product] || 'Não especificada'}`,
                `*Mensagem:* ${message}`,
            ];

            const url = `https://wa.me/5591981048849?text=${encodeURIComponent(lines.join('\n'))}`;
            window.open(url, '_blank', 'noopener,noreferrer');

            contactForm.reset();
            requiredFields.forEach((field) => field.classList.remove('is-invalid'));

            showStatus(
                'success',
                `Mensagem preparada no WhatsApp. Caso a janela não tenha aberto automaticamente, <a href="${url}" target="_blank" rel="noopener noreferrer">clique aqui para continuar no WhatsApp</a>.`
            );
        });
    }
})();
