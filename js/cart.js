let cartState = {
  items: [],
  isOpen: false
};

function initCart() {
  const saved = localStorage.getItem('legoCart');
  if (saved) {
    cartState.items = JSON.parse(saved);
  }
  renderCart();
  updateCartBadge();
}

function saveCart() {
  localStorage.setItem('legoCart', JSON.stringify(cartState.items));
}

function addToCart(product) {
  const existingIndex = cartState.items.findIndex(item => item.id === product.id);

  if (existingIndex >= 0) {
    cartState.items[existingIndex].quantity += 1;
  } 
  else {
    cartState.items.push({
      id:       product.id,
      name:     product.name,
      price:    product.price,
      image:    product.image,
      quantity: 1
    });
  }

  saveCart();
  renderCart();
  updateCartBadge();
  showToast(` Đã thêm "${product.name}" vào giỏ!`, 'success');
}

function increaseQty(productId) {
  const item = cartState.items.find(i => i.id === productId);
  if (item) {
    item.quantity += 1;
    saveCart();
    renderCart();
    updateCartBadge();
  }
}

function decreaseQty(productId) {
  const index = cartState.items.findIndex(i => i.id === productId);
  if (index < 0) return;

  if (cartState.items[index].quantity > 1) {
    cartState.items[index].quantity -= 1;
  } else {
    cartState.items.splice(index, 1);
  }

  saveCart();
  renderCart();
  updateCartBadge();
}

function removeFromCart(productId) {
  cartState.items = cartState.items.filter(i => i.id !== productId);
  saveCart();
  renderCart();
  updateCartBadge();
}

function calcTotal() {
  return cartState.items.reduce((total, item) => total + item.price * item.quantity, 0);
}

function calcTotalQty() {
  return cartState.items.reduce((total, item) => total + item.quantity, 0);
}

function openCart() {
  cartState.isOpen = true;
  document.getElementById('cartSidebar')?.classList.add('open');
  document.getElementById('cartOverlay')?.classList.add('open');
}

function closeCart() {
  cartState.isOpen = false;
  document.getElementById('cartSidebar')?.classList.remove('open');
  document.getElementById('cartOverlay')?.classList.remove('open');
}

function renderCart() {
  const container = document.getElementById('cartItems');
  if (!container) return;

  if (cartState.items.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon"></div>
        <p>Giỏ hàng trống!</p>
        <small style="font-weight:600;color:#aaa">Hãy thêm sản phẩm yêu thích của bạn</small>
      </div>`;
  } 
  else {
    container.innerHTML = cartState.items.map(item => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}" 
             onerror="this.src='https://via.placeholder.com/70x70?text=LEGO'">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">${formatPrice(item.price)}</div>
          <div class="qty-control">
            <button class="qty-btn" onclick="decreaseQty(${item.id})">−</button>
            <span class="qty-value">${item.quantity}</span>
            <button class="qty-btn" onclick="increaseQty(${item.id})">+</button>
          </div>
        </div>
        <button class="btn-remove-item" onclick="removeFromCart(${item.id})" title="Xóa"></button>
      </div>
    `).join('');
  }

  const totalEl = document.getElementById('cartTotal');
  if (totalEl) totalEl.textContent = formatPrice(calcTotal());
}

function updateCartBadge() {
  const badges = document.querySelectorAll('.cart-badge');
  const qty    = calcTotalQty();

  badges.forEach(badge => {
    badge.textContent = qty;
    if (qty > 0) {
      badge.classList.remove('cart-badge--hidden');
    } else {
      badge.classList.add('cart-badge--hidden');
    }
  });
}

async function checkout() {
  const userId = localStorage.getItem('userId');
  if (!userId) {
    showToast(' Vui lòng đăng nhập để đặt hàng!', 'error');
    const isRoot = !window.location.pathname.includes('/pages/');
    const loginPath = isRoot ? 'pages/login.html' : 'login.html';
    setTimeout(() => window.location.href = loginPath, 1500);
    return;
  }

  if (cartState.items.length === 0) {
    showToast(' Giỏ hàng đang trống!', 'error');
    return;
  }

  try {
    const order = {
      userId: parseInt(userId),
      items: cartState.items.map(i => ({
        productId: i.id,
        name:      i.name,
        price:     i.price,
        quantity:  i.quantity
      })),
      total:     calcTotal(),
      status:    'processing',
      createdAt: new Date().toISOString().split('T')[0]
    };

    await createOrder(order);

    cartState.items = [];
    saveCart();
    renderCart();
    updateCartBadge();
    closeCart();

    showToast(' Đặt hàng thành công! Cảm ơn bạn!', 'success');
  } catch (err) {
    showToast(' Đặt hàng thất bại, thử lại nhé!', 'error');
  }
}
