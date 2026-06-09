/*
  =========================================
  PAWS & TAILS PET SHOP - JAVASCRIPT
  =========================================
*/

document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================
  // 1. MOBILE MENU TOGGLE
  // ==========================================
  const menuToggleBtn = document.getElementById('menu-toggle-btn');
  const navMenu = document.getElementById('nav-menu');
  
  menuToggleBtn.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    const isExpanded = navMenu.classList.contains('active');
    menuToggleBtn.innerHTML = isExpanded 
      ? '<i class="fa-solid fa-xmark"></i>' 
      : '<i class="fa-solid fa-bars-staggered"></i>';
  });

  // Close mobile menu when clicking a link
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      navMenu.classList.remove('active');
      menuToggleBtn.innerHTML = '<i class="fa-solid fa-bars-staggered"></i>';
    });
  });

  // ==========================================
  // 2. HEADER SCROLL EFFECT & ACTIVE LINKS
  // ==========================================
  const mainHeader = document.getElementById('main-header');
  const sections = document.querySelectorAll('section');

  window.addEventListener('scroll', () => {
    // Header background change
    if (window.scrollY > 50) {
      mainHeader.classList.add('scrolled');
    } else {
      mainHeader.classList.remove('scrolled');
    }

    // Dynamic active nav link highlighting based on scroll position
    let currentSectionId = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 120; // offset header height
      const sectionHeight = section.offsetHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
        currentSectionId = section.getAttribute('id');
      }
    });

    navItems.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSectionId}`) {
        link.classList.add('active');
      }
    });
  });

  // ==========================================
  // 3. SHOPPING CART STATE & STORAGE
  // ==========================================
  let cart = [];

  // DOM Elements for Cart
  const cartOverlay = document.getElementById('cart-overlay');
  const openCartBtn = document.getElementById('open-cart-btn');
  const closeCartBtn = document.getElementById('close-cart-btn');
  const cartCounter = document.getElementById('cart-counter');
  const cartItemsList = document.getElementById('cart-items-list');
  const cartSubtotal = document.getElementById('cart-subtotal');
  const cartClearBtn = document.getElementById('cart-clear-btn');
  const cartCheckoutBtn = document.getElementById('cart-checkout-btn');

  // Load cart items from localStorage if available
  if (localStorage.getItem('paws_tails_cart')) {
    try {
      cart = JSON.parse(localStorage.getItem('paws_tails_cart'));
      updateCartUI();
    } catch (e) {
      cart = [];
    }
  }

  // Toggle Cart Drawer
  function openCartDrawer() {
    cartOverlay.classList.add('open');
    document.body.style.overflow = 'hidden'; // Prevent main page scrolling
  }

  function closeCartDrawer() {
    cartOverlay.classList.remove('open');
    document.body.style.overflow = 'auto'; // Re-enable main page scrolling
  }

  openCartBtn.addEventListener('click', openCartDrawer);
  closeCartBtn.addEventListener('click', closeCartDrawer);
  
  // Close drawer if clicking on the background overlay
  cartOverlay.addEventListener('click', (e) => {
    if (e.target === cartOverlay) {
      closeCartDrawer();
    }
  });

  // Add Item to Cart Function
  function addToCart(id, name, price, image) {
    // Check if item already exists in the cart
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({
        id: id,
        name: name,
        price: parseFloat(price),
        image: image,
        quantity: 1
      });
    }

    saveCart();
    updateCartUI();
    openCartDrawer(); // Show the cart drawer when item is added
  }

  // Save Cart to LocalStorage
  function saveCart() {
    localStorage.setItem('paws_tails_cart', JSON.stringify(cart));
  }

  // Update Cart UI, count, and totals
  function updateCartUI() {
    // 1. Update counter badge in navbar
    const totalCount = cart.reduce((total, item) => total + item.quantity, 0);
    cartCounter.textContent = totalCount;

    // 2. Render cart items
    if (cart.length === 0) {
      cartItemsList.innerHTML = `
        <div class="empty-cart-message">
          <i class="fa-solid fa-basket-shopping"></i>
          <p>Your shopping cart is empty</p>
        </div>
      `;
      cartSubtotal.textContent = '$0.00';
    } else {
      cartItemsList.innerHTML = '';
      let subtotal = 0;

      cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;

        const cartItemHTML = `
          <div class="cart-item">
            <img src="${item.image}" alt="${item.name}" class="cart-item-img">
            <div class="cart-item-info">
              <h4 class="cart-item-title">${item.name}</h4>
              <p class="cart-item-price">$${item.price.toFixed(2)}</p>
              <div class="cart-item-controls">
                <button class="qty-btn dec-btn" data-id="${item.id}">-</button>
                <span class="cart-item-qty">${item.quantity}</span>
                <button class="qty-btn inc-btn" data-id="${item.id}">+</button>
              </div>
            </div>
            <button class="remove-item-btn" data-id="${item.id}" aria-label="Remove item">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        `;
        cartItemsList.insertAdjacentHTML('beforeend', cartItemHTML);
      });

      cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
    }
  }

  // Add to cart event listeners for all product cards
  const addToCartBtns = document.querySelectorAll('.add-to-cart-btn');
  addToCartBtns.forEach(button => {
    button.addEventListener('click', () => {
      const id = button.getAttribute('data-id');
      const name = button.getAttribute('data-name');
      const price = button.getAttribute('data-price');
      const image = button.getAttribute('data-image');
      addToCart(id, name, price, image);
    });
  });

  // Handle click events within the Cart Drawer (Increment, Decrement, Remove)
  cartItemsList.addEventListener('click', (e) => {
    const target = e.target;
    
    // Find closest element with data-id since user might click icon inside button
    const button = target.closest('button');
    if (!button) return;
    
    const itemId = button.getAttribute('data-id');
    const itemIndex = cart.findIndex(item => item.id === itemId);

    if (itemIndex === -1) return;

    if (button.classList.contains('inc-btn')) {
      // Increment quantity
      cart[itemIndex].quantity += 1;
    } else if (button.classList.contains('dec-btn')) {
      // Decrement quantity
      if (cart[itemIndex].quantity > 1) {
        cart[itemIndex].quantity -= 1;
      } else {
        // Remove item if quantity falls to 0
        cart.splice(itemIndex, 1);
      }
    } else if (button.classList.contains('remove-item-btn')) {
      // Remove item entirely
      cart.splice(itemIndex, 1);
    }

    saveCart();
    updateCartUI();
  });

  // Clear Cart Button
  cartClearBtn.addEventListener('click', () => {
    if (cart.length === 0) return;
    cart = [];
    saveCart();
    updateCartUI();
  });

  // Checkout Button Triggering Success Pop-up Modal
  cartCheckoutBtn.addEventListener('click', () => {
    if (cart.length === 0) {
      showModal(
        'Empty Cart',
        'Please add some products to your cart before checking out.',
        'fa-solid fa-exclamation-triangle',
        '#fef3c7',
        '#d97706'
      );
      return;
    }

    // Clear cart on successful checkout mock
    cart = [];
    saveCart();
    updateCartUI();
    closeCartDrawer();

    // Show custom modal
    showModal(
      'Order Confirmed!',
      'Thank you for shopping with Paws & Tails! Your order is being processed and will be delivered shortly.',
      'fa-solid fa-circle-check',
      '#ecfdf5',
      '#10b981'
    );
  });

  // ==========================================
  // 4. SUCCESS POP-UP MODAL LOGIC
  // ==========================================
  const modalOverlay = document.getElementById('success-modal-overlay');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalTitle = document.getElementById('modal-title');
  const modalMessage = document.getElementById('modal-message');
  const modalIconContainer = document.getElementById('modal-icon-container');
  const modalIcon = document.getElementById('modal-icon');

  function showModal(title, message, iconClass = 'fa-solid fa-check', bgCol = '#ecfdf5', iconCol = '#10b981') {
    modalTitle.textContent = title;
    modalMessage.textContent = message;
    modalIcon.className = iconClass;
    modalIconContainer.style.backgroundColor = bgCol;
    modalIconContainer.style.color = iconCol;
    modalIconContainer.style.borderColor = bgCol; // Subtle border tint match
    
    modalOverlay.classList.add('open');
  }

  function closeModal() {
    modalOverlay.classList.remove('open');
  }

  modalCloseBtn.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) {
      closeModal();
    }
  });

  // ==========================================
  // 5. CONTACT FORM VALIDATION & SUBMIT
  // ==========================================
  const contactForm = document.getElementById('contact-form');
  const nameInput = document.getElementById('contact-name');
  const emailInput = document.getElementById('contact-email');
  const messageInput = document.getElementById('contact-message');

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault(); // Prevent page reload

    let isValid = true;

    // Validate Name
    if (nameInput.value.trim() === '') {
      setErrorFor(nameInput);
      isValid = false;
    } else {
      setSuccessFor(nameInput);
    }

    // Validate Email
    if (emailInput.value.trim() === '') {
      setErrorFor(emailInput);
      isValid = false;
    } else if (!isEmailValid(emailInput.value.trim())) {
      setErrorFor(emailInput, 'Please enter a valid email address.');
      isValid = false;
    } else {
      setSuccessFor(emailInput);
    }

    // Validate Message
    if (messageInput.value.trim() === '') {
      setErrorFor(messageInput);
      isValid = false;
    } else {
      setSuccessFor(messageInput);
    }

    // If form is valid, reset fields and trigger success popup
    if (isValid) {
      showModal(
        'Thank You!',
        'Thank you for contacting Paws & Tails! We have received your message and will get back to you shortly.',
        'fa-solid fa-envelope-circle-check',
        '#eff6ff',
        '#3b82f6'
      );
      contactForm.reset();
      
      // Remove any leftover success borders
      document.querySelectorAll('.form-group').forEach(group => {
        group.classList.remove('has-error');
      });
    }
  });

  // Utility helpers for validation styles
  function setErrorFor(input, message = '') {
    const formGroup = input.parentElement;
    formGroup.classList.add('has-error');
    if (message) {
      const errorSpan = formGroup.querySelector('.form-error');
      errorSpan.textContent = message;
    }
  }

  function setSuccessFor(input) {
    const formGroup = input.parentElement;
    formGroup.classList.remove('has-error');
  }

  function isEmailValid(email) {
    const re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return re.test(String(email).toLowerCase());
  }

  // ==========================================
  // 6. SCROLL ANIMATION EFFECTS (Intersection Observer)
  // ==========================================
  // Fade in elements elegantly as the user scrolls them into view
  const animatedElements = document.querySelectorAll('.fade-in');

  const animationObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Element is in view, trigger CSS transition animation
        entry.target.style.animationPlayState = 'running';
        // Add a class that can trigger styling if needed
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15, // Trigger when 15% of the element is visible
    rootMargin: '0px 0px -50px 0px' // Offset a little for better experience
  });

  // Set initial states and observe
  animatedElements.forEach(element => {
    element.style.animationPlayState = 'paused'; // Hold animation until observed
    animationObserver.observe(element);
  });
});
