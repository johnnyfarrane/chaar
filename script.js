// Cart State Management
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let isCartOpen = false;

// DOM Elements
const cartDrawer = document.getElementById('cart-drawer');
const cartBackdrop = document.getElementById('cart-backdrop');
const cartItemsContainer = document.getElementById('cart-items');
const cartTotalElement = document.getElementById('cart-total');
const cartCountElements = document.querySelectorAll('.cart-count');
const mobileMenu = document.getElementById('mobile-menu');

// Products Data for Dynamic Functions (if needed)
// Migration: Fix old image paths from previous versions
cart = cart.map(item => {
    if (item.image === 'assets/collection-1.jpg') item.image = 'assets/outfit1.jpg';
    if (item.image === 'assets/collection-2.jpg') item.image = 'assets/outfit2.jpg';
    if (item.image === 'assets/collection-3.jpg') item.image = 'assets/outfit3.jpg';
    return item;
});
localStorage.setItem('cart', JSON.stringify(cart));

const products = [
  { id: 'noir-blazer', name: 'Noir Structured Blazer', price: 485, image: 'assets/outfit1.jpg' },
  { id: 'cashmere-knit', name: 'Ivory Cashmere Knit', price: 320, image: 'assets/outfit2.jpg' },
  { id: 'heritage-jacket', name: 'Heritage Leather Jacket', price: 890, image: 'assets/outfit3.jpg' },
  { id: 'noir-trousers', name: 'Tailored Wool Trousers', price: 265, image: 'assets/outfit1.jpg' },
  { id: 'stone-polo', name: 'Merino Polo Sweater', price: 195, image: 'assets/outfit2.jpg' },
  { id: 'bomber-leather', name: 'Leather Bomber Jacket', price: 750, image: 'assets/outfit3.jpg' },
];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateCartUI();
    setupEventListeners();
});

function setupEventListeners() {
    // Navbar Scroll Effect
    window.addEventListener('scroll', () => {
        const nav = document.querySelector('nav');
        if (window.scrollY > 50) {
            nav.classList.add('bg-background/90', 'backdrop-blur-md', 'border-b', 'border-border');
            nav.classList.remove('bg-transparent');
        } else {
            nav.classList.remove('bg-background/90', 'backdrop-blur-md', 'border-b', 'border-border');
            nav.classList.add('bg-transparent');
        }
    });

    // Mobile Menu Toggle
    document.getElementById('mobile-menu-toggle')?.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
    });

    // Cart Open/Close
    document.querySelectorAll('.cart-toggle').forEach(btn => {
        btn.addEventListener('click', () => toggleCart(true));
    });

    document.getElementById('close-cart')?.addEventListener('click', () => toggleCart(false));
    cartBackdrop?.addEventListener('click', () => toggleCart(false));

    // Smooth Scroll
    document.querySelectorAll('button[data-scroll]').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-scroll');
            const el = document.getElementById(id);
            if (el) {
                el.scrollIntoView({ behavior: 'smooth' });
                mobileMenu.classList.add('hidden');
            } else if (id === 'top') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    });

    // Add to Cart Buttons
    // These are handled by event delegation or individual attachment in HTML
}

function toggleCart(open) {
    isCartOpen = open;
    if (open) {
        cartDrawer.classList.remove('translate-x-full');
        cartBackdrop.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    } else {
        cartDrawer.classList.add('translate-x-full');
        cartBackdrop.classList.add('hidden');
        document.body.style.overflow = '';
    }
}

function addToCart(productId, colorName, colorValue, size) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const cartKey = `${productId}-${colorValue || 'default'}-${size || 'S'}`;
    const existing = cart.find(item => `${item.id}-${item.color || 'default'}-${item.size || 'S'}` === cartKey);

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1,
            color: colorValue,
            colorName: colorName,
            size: size || 'S'
        });
    }

    saveCart();
    updateCartUI();
    toggleCart(true);
}

function removeFromCart(productId, colorValue, size) {
    const cartKey = `${productId}-${colorValue || 'default'}-${size || 'S'}`;
    cart = cart.filter(item => `${item.id}-${item.color || 'default'}-${item.size || 'S'}` !== cartKey);
    saveCart();
    updateCartUI();
}

function updateQuantity(productId, colorValue, size, delta) {
    const cartKey = `${productId}-${colorValue || 'default'}-${size || 'S'}`;
    const item = cart.find(i => `${i.id}-${i.color || 'default'}-${i.size || 'S'}` === cartKey);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) {
            removeFromCart(productId, colorValue, size);
        } else {
            saveCart();
            updateCartUI();
        }
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartUI() {
    // Update Counts
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountElements.forEach(el => el.textContent = totalItems);

    // Update Items List
    if (cartItemsContainer) {
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="flex flex-col items-center justify-center h-full text-center">
                    <p class="font-body text-sm text-muted-foreground">Your cart is empty</p>
                    <button onclick="toggleCart(false)" class="mt-4 font-body text-xs tracking-[0.2em] uppercase text-primary hover:opacity-80 transition-opacity">
                        Continue Shopping
                    </button>
                </div>
            `;
        } else {
            cartItemsContainer.innerHTML = cart.map(item => `
                <div class="flex gap-4">
                    <div class="relative w-20 h-24 flex-shrink-0">
                        <img src="${item.image}" alt="${item.name}" class="w-full h-full object-cover">
                        ${item.color ? `<div class="absolute inset-0" style="background-color: ${item.color}; opacity: 0.25"></div>` : ''}
                    </div>
                    <div class="flex-1 flex flex-col justify-between">
                        <div>
                            <p class="font-display text-base text-foreground">${item.name}</p>
                            <div class="flex items-center gap-2 mt-0.5">
                                <p class="font-body text-sm text-primary">$${item.price}</p>
                                <span class="text-[10px] font-body text-muted-foreground">· ${item.size}</span>
                                ${item.colorName ? `
                                    <span class="flex items-center gap-1 font-body text-xs text-muted-foreground">
                                        · <span class="w-3 h-3 rounded-full inline-block border border-border" style="background-color: ${item.color}"></span> ${item.colorName}
                                    </span>
                                ` : ''}
                            </div>
                        </div>
                        <div class="flex items-center justify-between">
                            <div class="flex items-center gap-3 border border-border">
                                <button onclick="updateQuantity('${item.id}', '${item.color || ''}', '${item.size}', -1)" class="px-2 py-1 text-muted-foreground hover:text-foreground transition-colors">-</button>
                                <span class="font-body text-xs text-foreground min-w-[16px] text-center">${item.quantity}</span>
                                <button onclick="updateQuantity('${item.id}', '${item.color || ''}', '${item.size}', 1)" class="px-2 py-1 text-muted-foreground hover:text-foreground transition-colors">+</button>
                            </div>
                            <button onclick="removeFromCart('${item.id}', '${item.color || ''}', '${item.size}')" class="text-muted-foreground hover:text-foreground transition-colors">
                                <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                            </button>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    }

    // Update Total
    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    if (cartTotalElement) {
        cartTotalElement.textContent = `$${totalPrice.toFixed(2)}`;
    }

    // Update Checkout Button Visibility
    const checkoutBtn = document.getElementById('checkout-button');
    if (checkoutBtn) {
        checkoutBtn.style.display = cart.length > 0 ? 'block' : 'none';
    }
}

function checkout() {
    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const domain = window.location.origin;
    const message = cart.map(item => {
        const imageUrl = `${domain}/${item.image}`;
        return `*${item.name}*%0ASize: ${item.size}${item.colorName ? `%0AColor: ${item.colorName}` : ''}%0AQuantity: ${item.quantity}%0APrice: $${(item.price * item.quantity).toFixed(2)}%0AImage: ${imageUrl}`;
    }).join('%0A%0A-----------------%0A%0A');
    
    const total = `%0A%0A*Total Order: $${totalPrice.toFixed(2)}*`;
    const url = `https://wa.me/96176797647?text=Hi DONN, I'd like to place an order:%0A%0A${message}${total}`;
    window.open(url, '_blank');
}

// Selection Handlers
function selectColor(productId, colorName, colorValue, element) {
    const parent = element.parentElement;
    parent.querySelectorAll('button').forEach(btn => {
        btn.classList.remove('border-primary', 'scale-110');
        btn.classList.add('border-border');
    });
    element.classList.add('border-primary', 'scale-110');
    element.classList.remove('border-border');

    const card = element.closest('.product-card');
    const overlay = card.querySelector('.color-overlay');
    if (overlay) {
        overlay.style.backgroundColor = colorValue;
        const addToCartBtn = card.querySelector('.add-to-cart-btn');
        addToCartBtn.setAttribute('data-color-name', colorName);
        addToCartBtn.setAttribute('data-color-value', colorValue);
    }
}

function selectSize(productId, size, element) {
    const parent = element.parentElement;
    parent.querySelectorAll('button').forEach(btn => {
        btn.classList.remove('bg-primary', 'text-primary-foreground', 'border-primary');
        btn.classList.add('border-border');
    });
    element.classList.add('bg-primary', 'text-primary-foreground', 'border-primary');
    element.classList.remove('border-border');

    const card = element.closest('.product-card');
    const addToCartBtn = card.querySelector('.add-to-cart-btn');
    addToCartBtn.setAttribute('data-size', size);
}
