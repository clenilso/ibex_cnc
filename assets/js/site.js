// Mobile menu toggle
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mainNav = document.getElementById('mainNav');

mobileMenuBtn.addEventListener('click', () => {
    mainNav.classList.toggle('active');

    // Change icon
    const icon = mobileMenuBtn.querySelector('i');
    if (mainNav.classList.contains('active')) {
        icon.classList.remove('fa-bars');
        icon.classList.add('fa-times');
    } else {
        icon.classList.remove('fa-times');
        icon.classList.add('fa-bars');
    }
});

// Close menu when clicking a link
const navLinks = document.querySelectorAll('nav a');
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        mainNav.classList.remove('active');
        const icon = mobileMenuBtn.querySelector('i');
        icon.classList.remove('fa-times');
        icon.classList.add('fa-bars');
    });
});

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        if (this.getAttribute('href').startsWith('#') && this.getAttribute('href') !== '#') {
            e.preventDefault();

            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        }
    });
});

// Header scroll effect
window.addEventListener('scroll', () => {
    const header = document.querySelector('header');
    if (window.scrollY > 100) {
        header.style.backgroundColor = 'rgba(10, 10, 10, 0.98)';
        header.style.padding = '10px 0';
    } else {
        header.style.backgroundColor = 'rgba(10, 10, 10, 0.95)';
        header.style.padding = '15px 0';
    }
});

// Contact form submission
const contactForm = document.getElementById('contactForm');
if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();

        // Get form data
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const phone = document.getElementById('phone').value;
        const subject = document.getElementById('subject').value;
        const product = document.getElementById('product').value;
        const message = document.getElementById('message').value;

        // Map subject to readable text
        const subjectText = {
            'orcamento': 'Solicitar Orçamento',
            'demonstracao': 'Agendar Demonstração',
            'suporte': 'Suporte Técnico',
            'outro': 'Outro'
        }[subject] || 'Outro';

        // Map product to readable text
        const productText = {
            'metal': 'IBEX Metal',
            'wood': 'IBEX Wood',
            'foam': 'IBEX Foam',
            'outro': 'Não sei / Outro'
        }[product] || 'Não especificado';

        // Create WhatsApp message
        const whatsappMessage = `*NOVA MENSAGEM DO SITE IBEX CNC*%0A%0A` +
            `*Nome:* ${name}%0A` +
            `*E-mail:* ${email}%0A` +
            `*Telefone:* ${phone}%0A` +
            `*Assunto:* ${subjectText}%0A` +
            `*Produto de Interesse:* ${productText}%0A` +
            `*Mensagem:* ${message}`;

        // Open WhatsApp
        window.open(`https://wa.me/5591981048849?text=${whatsappMessage}`, '_blank');

        // Reset form
        contactForm.reset();

        // Show success message
        alert('Formulário enviado com sucesso! Você será redirecionado para o WhatsApp para finalizar o contato.');
    });
}
