// --- ESTADO DE LA APLICACIÓN (Simulación de Base de Datos) ---
const state = {
    cart: [],
    currentUser: null, // null, 'client', 'vendor', 'admin'
    products: [
        { id: 'p1', name: 'Mesa de Centro Rústica', price: 450000, image: 'img/producto-mesa.png.png' }, // Asumiendo que no tienes estas imágenes
        { id: 'p2', name: 'Escultura "El Guardián"', price: 780000, image: 'img/producto-escultura.png.png' },
        { id: 'p3', name: 'Juego de Sillas (x4)', price: 1200000, image: 'img/producto-sillas.png.png' },
        { id: 'p4', name: 'Tabla de Picar Personalizada', price: 95000, image: 'img/producto-tabla.png.png' },
    ],
    carouselImages: [
        { src: 'img/carrusel-1.png.png', alt: 'Cuy Plebeyo' },
        { src: 'img/carrusel-2.png.png', alt: 'Emperador Cuy' }
    ]
};

// --- FUNCIONES DE LA INTERFAZ ---

const showPage = (pageId) => {
    document.querySelectorAll('#app > div[id$="-page"]').forEach(page => {
        page.classList.add('hidden');
    });
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        if (pageId === 'cart-page') renderCart(); // Renderizar el carrito al mostrar la página
        targetPage.classList.remove('hidden');
    }
};

const showStatusModal = (status, title, content) => {
    const modal = document.getElementById('status-modal');
    const modalInner = document.getElementById('modal-inner');
    const modalTitle = document.getElementById('modal-title');
    const modalContent = document.getElementById('modal-content');
    const imageContainer = document.getElementById('status-image-container');

    modalTitle.textContent = title;
    modalContent.textContent = content;

    // Asignar la imagen de éxito o error
    const successImg = 'img/exito.png.png';
    const errorImg = 'img/fallo.png.png';
    imageContainer.innerHTML = `<img src="${status === 'success' ? successImg : errorImg}" alt="${status}" class="w-full h-full object-contain" onerror="this.style.display='none'">`;

    modal.classList.add('modal-active');
    setTimeout(() => {
        modalInner.classList.add('modal-inner-active');
    }, 50);
};

const closeStatusModal = () => {
    const modal = document.getElementById('status-modal');
    const modalInner = document.getElementById('modal-inner');
    
    modalInner.classList.remove('modal-inner-active');
    setTimeout(() => {
        modal.classList.remove('modal-active');
    }, 300);
};

// --- MANEJO DE EVENTOS ---

const handleLogin = (event) => {
    event.preventDefault();
    const email = document.getElementById('login-email').value;
    const role = document.getElementById('login-role').value;

    if (email) {
        state.currentUser = role;
        updateUIBasedOnLogin();
        showPage('dashboard-page');
        showStatusModal('success', `¡Bienvenido, ${role}!`, 'Has iniciado sesión correctamente.');
    } else {
        showStatusModal('error', 'Error de Inicio de Sesión', 'Por favor, ingresa un correo válido.');
    }
};

const handleRegister = (event) => {
    event.preventDefault();
    const email = document.getElementById('reg-email').value;
    const role = document.querySelector('input[name="user_role"]:checked').value;

    if (email) {
        state.currentUser = role;
        updateUIBasedOnLogin();
        showPage('dashboard-page');
        showStatusModal('success', '¡Registro Exitoso!', 'Tu cuenta ha sido creada y has iniciado sesión.');
    } else {
        showStatusModal('error', 'Error de Registro', 'Por favor, completa todos los campos.');
    }
};

const handleLogout = () => {
    state.currentUser = null;
    updateUIBasedOnLogin();
    showPage('home-page');
    showStatusModal('success', 'Sesión Cerrada', 'Has cerrado sesión exitosamente.');
};

const handleContact = (event) => {
    event.preventDefault();
    const name = document.getElementById('contact-name').value;
    if (name) {
        showStatusModal('success', 'Mensaje Enviado', `Gracias por contactarnos, ${name}. Te responderemos pronto.`);
        showPage('home-page');
        event.target.reset();
    }
};

const handleAddToCart = (productId) => {
    const product = state.products.find(p => p.id === productId);
    if (product) {
        const itemInCart = state.cart.find(item => item.id === productId);
        if (itemInCart) {
            itemInCart.quantity++;
        } else {
            state.cart.push({ ...product, quantity: 1 });
        }
        showStatusModal('success', '¡Añadido!', `${product.name} se ha añadido al carrito.`);
        updateCartCounter();
        console.log('Carrito actual:', state.cart);
    }
};

const handleCheckout = (event) => {
    event.preventDefault();
    const address = document.getElementById('checkout-address').value;
    if (address) {
        showStatusModal('success', '¡Pedido Confirmado!', 'Tu pedido ha sido procesado y será enviado pronto.');
        // Limpiar carrito
        state.cart = [];
        updateCartCounter();
        showPage('home-page');
    } else {
        showStatusModal('error', 'Error en el Pago', 'Por favor, ingresa una dirección de envío.');
    }
};


// --- LÓGICA DE INICIALIZACIÓN ---

document.addEventListener('DOMContentLoaded', () => {
    showPage('home-page');
    loadProducts();
    initCarousel();
    updateUIBasedOnLogin();
    setupEventListeners();
    updateCopyrightYear();
});

function setupEventListeners() {
    document.body.addEventListener('click', (event) => {
        const pageTarget = event.target.closest('[data-page-target]');
        if (pageTarget) {
            event.preventDefault();
            showPage(pageTarget.dataset.pageTarget);
        }
    });

    // Añadir evento al botón del carrito
    const cartButton = document.querySelector('button[aria-label="Ver carrito de compras"]');
    if (cartButton) {
        cartButton.addEventListener('click', () => showPage('cart-page'));
    }

    document.getElementById('login-form')?.addEventListener('submit', handleLogin);
    document.getElementById('register-form')?.addEventListener('submit', handleRegister);
    document.getElementById('contact-form')?.addEventListener('submit', handleContact);
    document.getElementById('checkout-form')?.addEventListener('submit', handleCheckout);
    document.getElementById('checkout-btn')?.addEventListener('click', () => showPage('checkout-page'));
    document.getElementById('nav-logout-btn')?.addEventListener('click', handleLogout);
    document.getElementById('modal-close-btn')?.addEventListener('click', closeStatusModal);
    document.getElementById('privacy-policy-link')?.addEventListener('click', (e) => { 
        e.preventDefault(); 
        showStatusModal('success', 'Políticas de Privacidad', 'Aquí iría el texto o enlace a las políticas de privacidad.'); 
    });
}

// --- FUNCIONES DE RENDERIZADO ---

function renderCart() {
    const container = document.getElementById('cart-items-container');
    const summary = document.getElementById('cart-summary');
    container.innerHTML = '';

    if (state.cart.length === 0) {
        container.innerHTML = `<div class="bg-stone-800 p-8 rounded-xl text-center"><p class="text-stone-300">Tu carrito está vacío. ¡Añade productos desde el catálogo!</p></div>`;
        summary.classList.add('hidden');
        return;
    }

    let totalPrice = 0;
    const cartTable = document.createElement('div');
    cartTable.className = 'space-y-4';

    state.cart.forEach(item => {
        const itemElement = document.createElement('div');
        itemElement.className = 'bg-stone-800 p-4 rounded-xl flex items-center gap-4';
        
        itemElement.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="w-20 h-20 object-cover rounded-lg">
            <div class="flex-grow">
                <h3 class="text-lg font-bold text-white">${item.name}</h3>
                <p class="text-amber-500">$${item.price.toLocaleString('es-CO')}</p>
            </div>
            <p class="text-white">Cantidad: ${item.quantity}</p>
        `;
        cartTable.appendChild(itemElement);
        totalPrice += item.price * item.quantity;
    });

    container.appendChild(cartTable);
    document.getElementById('cart-total-price').textContent = `$${totalPrice.toLocaleString('es-CO')}`;
    summary.classList.remove('hidden');
}

function renderVendorDashboard() {
    const container = document.getElementById('dashboard-content');
    container.innerHTML = `
        <div class="form-card p-8 rounded-2xl">
            <h3 class="text-2xl font-bold text-white mb-4">Añadir Nuevo Producto</h3>
            <form id="add-product-form">
                <div class="mb-4">
                    <label for="product-name" class="block text-stone-300 text-sm font-bold mb-2">Nombre del Producto</label>
                    <input type="text" id="product-name" required class="shadow appearance-none border-none rounded-lg w-full py-3 px-4 text-stone-800 bg-stone-200">
                </div>
                <div class="mb-4">
                    <label for="product-price" class="block text-stone-300 text-sm font-bold mb-2">Precio</label>
                    <input type="number" id="product-price" required class="shadow appearance-none border-none rounded-lg w-full py-3 px-4 text-stone-800 bg-stone-200">
                </div>
                <div class="mb-4">
                    <label for="product-image" class="block text-stone-300 text-sm font-bold mb-2">URL de la Imagen</label>
                    <input type="text" id="product-image" required placeholder="img/nombre-archivo.png" class="shadow appearance-none border-none rounded-lg w-full py-3 px-4 text-stone-800 bg-stone-200">
                </div>
                <button type="submit" class="btn-primary text-white font-bold py-3 px-6 rounded-xl w-full">Poner en Venta</button>
            </form>
        </div>
    `;
    document.getElementById('add-product-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('product-name').value;
        const price = parseFloat(document.getElementById('product-price').value);
        const image = document.getElementById('product-image').value;
        if (name && price && image) {
            const newProduct = {
                id: `p${state.products.length + 1}`,
                name,
                price,
                image
            };
            state.products.push(newProduct);
            loadProducts(); // Recargar el catálogo
            showStatusModal('success', '¡Producto Añadido!', `${name} ahora está a la venta.`);
            e.target.reset();
        }
    });
}

function renderAdminDashboard() {
    const container = document.getElementById('dashboard-content');
    container.innerHTML = `<div class="form-card p-8 rounded-2xl"><h3 class="text-2xl font-bold text-white mb-4">Gestionar Productos</h3><div id="admin-product-list" class="space-y-3"></div></div>`;
    const productListContainer = document.getElementById('admin-product-list');
    
    state.products.forEach(product => {
        const productEl = document.createElement('div');
        productEl.className = 'bg-stone-900 p-3 rounded-lg flex justify-between items-center';
        productEl.innerHTML = `<p class="text-white">${product.name}</p><button data-product-id="${product.id}" class="bg-red-700 text-white text-xs py-1 px-3 rounded-md">Eliminar</button>`;
        productListContainer.appendChild(productEl);
    });

    productListContainer.addEventListener('click', (e) => {
        if (e.target.tagName === 'BUTTON') {
            const productId = e.target.dataset.productId;
            state.products = state.products.filter(p => p.id !== productId);
            loadProducts(); // Actualizar catálogo
            renderAdminDashboard(); // Volver a renderizar el panel de admin
            showStatusModal('success', 'Producto Eliminado', 'El producto ha sido eliminado de la tienda.');
        }
    });
}

// --- FUNCIONES INTERNAS ---

function updateCartCounter() {
    const counter = document.getElementById('cart-counter');
    const totalItems = state.cart.reduce((sum, item) => sum + item.quantity, 0);

    if (totalItems > 0) {
        counter.textContent = totalItems;
        counter.classList.remove('hidden');
    } else {
        counter.classList.add('hidden');
    }
}

function updateCopyrightYear() {
    document.getElementById('copyright-year').textContent = new Date().getFullYear();
}

function updateUIBasedOnLogin() {
    const userRoleDisplay = document.getElementById('user-role-display');
    const loginBtn = document.getElementById('nav-login-btn');
    const registerBtn = document.getElementById('nav-register-btn');
    const logoutBtn = document.getElementById('nav-logout-btn');
    const dashboardContent = document.getElementById('dashboard-content');
    const dashboardTitle = document.getElementById('dashboard-title');

    if (state.currentUser) {
        userRoleDisplay.textContent = `Rol: ${state.currentUser.charAt(0).toUpperCase() + state.currentUser.slice(1)}`;
        userRoleDisplay.classList.remove('hidden');
        loginBtn.classList.add('hidden');
        registerBtn.classList.add('hidden');
        logoutBtn.classList.remove('hidden');

        dashboardTitle.textContent = `Panel de ${state.currentUser.charAt(0).toUpperCase() + state.currentUser.slice(1)}`;
        
        // Limpiar contenido anterior de forma segura
        dashboardContent.innerHTML = '';
        const p = document.createElement('p');
        p.className = 'text-white';

        switch (state.currentUser) {
            case 'admin':
                renderAdminDashboard();
                break;
            case 'vendor':
                renderVendorDashboard();
                break;
            case 'client':
                dashboardContent.innerHTML = `<div class="bg-stone-800 p-8 rounded-xl"><p class="text-white">Bienvenido a tu panel. Aquí puedes ver tus pedidos y gestionar tu perfil.</p></div>`;
                break;
        }
    } else {
        userRoleDisplay.classList.add('hidden');
        loginBtn.classList.remove('hidden');
        registerBtn.classList.remove('hidden');
        logoutBtn.classList.add('hidden');
    }
}

function loadProducts() {
    const grid = document.getElementById('products-grid');
    if (!grid) return;

    grid.innerHTML = '';

    state.products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'form-card p-4 rounded-xl shadow-lg flex flex-col';

        const img = document.createElement('img');
        img.src = product.image;
        img.alt = product.name;
        img.className = 'w-full h-48 object-cover rounded-lg mb-4';
        img.onerror = function() { this.src = `https://placehold.co/600x400/8d6e63/ffffff?text=${encodeURIComponent(product.name)}`; };

        const title = document.createElement('h3');
        title.className = 'text-xl font-bold text-amber-500 mb-2';
        title.textContent = product.name;

        const price = document.createElement('p');
        price.className = 'text-stone-300 mb-4 flex-grow';
        price.textContent = `Precio: $${product.price.toLocaleString('es-CO')}`;

        const button = document.createElement('button');
        button.className = 'btn-primary text-white font-semibold py-2 px-4 rounded-xl mt-auto';
        button.textContent = 'Añadir al Carrito';
        button.onclick = () => handleAddToCart(product.id);

        card.appendChild(img);
        card.appendChild(title);
        card.appendChild(price);
        card.appendChild(button);

        grid.appendChild(card);
    });
}

function initCarousel() {
    const carouselContainer = document.getElementById('image-carousel');
    if (!carouselContainer) return;

    let currentIndex = 0;

    // El HTML ahora contiene las diapositivas, así que el JS solo necesita controlarlas.
    const slides = carouselContainer.querySelectorAll('.carousel-slide');
    if (slides.length <= 1) return; // No iniciar el carrusel si hay 1 o 0 diapositivas

    const nextSlide = () => {
        slides[currentIndex].classList.remove('active');
        currentIndex = (currentIndex + 1) % slides.length;
        slides[currentIndex].classList.add('active');
    };

    setInterval(nextSlide, 4000);
}
