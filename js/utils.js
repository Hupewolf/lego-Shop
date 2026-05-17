
/** Định dạng số thành chuỗi tiền VNĐ — VD: 1250000 thành "1.250.000 ₫" */
function formatPrice(amount) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(amount);
}


/**
 * Hiển thị thông báo tạm thời góc dưới phải
 * @param {string} message - Nội dung thông báo
 * @param {string} type    - 'success' | 'error' | 'info'
 */
function showToast(message, type = 'info') {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container-custom';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast-custom ${type}`;
  toast.innerHTML = message;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'slideIn 0.3s reverse';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function renderStars(rating) {
  const full  = Math.floor(rating);
  const half  = rating % 1 >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);

  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
}

function getCurrentUserId() {
  return localStorage.getItem('userId');
}

function requireAuth() {
  if (!getCurrentUserId()) {
    showToast(' Vui lòng đăng nhập để tiếp tục!', 'error');
    setTimeout(() => {
      window.location.href = '/pages/login.html';
    }, 1000);
    return false;
  }
  return true;
}

function logout() {
  localStorage.removeItem('userId');
  localStorage.removeItem('legoCart');
  showToast(' Đã đăng xuất thành công!', 'info');
  setTimeout(() => window.location.href = '/index.html', 1000);
}

function getCategoryClass(category) {
  const map = {
    'City':         'cat-City',
    'Technic':      'cat-Technic',
    'Harry Potter': 'cat-Harry',
    'Star Wars':    'cat-Star',
    'Creator':      'cat-Creator',
    'Minecraft':    'cat-Minecraft',
    'Duplo':        'cat-Duplo',
    'Architecture': 'cat-Architecture',
    'Friends':      'cat-Friends',
    'Ninjago':      'cat-Ninjago'
  };
  return map[category] || 'cat-City';
}

function createProductCard(product) {
  return `
    <div class="col-6 col-md-4 col-lg-3 mb-4">
      <div class="product-card" onclick="goToDetail(${product.id})">
        <img class="card-img-top" 
             src="${product.image}" 
             alt="${product.name}"
             onerror="this.src='https://via.placeholder.com/220x220?text=LEGO'">
        <div class="card-body">
          <span class="product-category ${getCategoryClass(product.category)}">
            ${product.category}
          </span>
          <h5>${product.name}</h5>
          <div class="d-flex justify-content-between align-items-center my-2">
            <span class="stars">${renderStars(product.rating)}</span>
            <span class="product-pieces"> ${product.pieces} mảnh</span>
          </div>
          <div class="product-price mb-2">${formatPrice(product.price)}</div>
          <button class="btn-add-cart" onclick="event.stopPropagation(); addToCart(${JSON.stringify(product).replace(/"/g, '&quot;')})">
             Thêm vào giỏ
          </button>
        </div>
      </div>
    </div>
  `;
}

function goToDetail(id) {
  window.location.href = `/pages/product-detail.html?id=${id}`;
}

const Validator = {
  isEmail: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),

  isStrongPassword: (val) =>
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/.test(val),

  isPhone: (val) => /^(0|\+84)[0-9]{9}$/.test(val.replace(/\s/g, '')),

  isNotEmpty: (val) => val.trim().length > 0,

  minLength: (val, min) => val.trim().length >= min,

  isFutureDate: (val) => {
    if (!val) return false;
    const selected = new Date(val);
    const today    = new Date();
    today.setHours(0, 0, 0, 0);
    return selected >= today;
  },

  isPositiveInt: (val) => /^\d+$/.test(val) && parseInt(val) > 0,

  isImageUrl: (val) => /\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i.test(val)
};

/**
 * @param {HTMLElement} input - Element input
 * @param {string|null} error - Chuỗi lỗi, hoặc null nếu hợp lệ
 */
function showFieldError(input, error) {
  input.classList.remove('is-invalid', 'is-valid');

  let feedback = input.nextElementSibling;
  if (!feedback || !feedback.classList.contains('invalid-feedback')) {
    feedback = document.createElement('div');
    feedback.className = 'invalid-feedback';
    input.insertAdjacentElement('afterend', feedback);
  }

  if (error) {
    input.classList.add('is-invalid');
    feedback.textContent = error;
    feedback.style.display = 'block';
  } else {
    input.classList.add('is-valid');
    feedback.style.display = 'none';
  }
}
