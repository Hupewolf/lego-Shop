let allProducts = [];
let filtered    = [];

async function loadProducts() {
    try {
        allProducts = await getAllProducts();
        filtered    = [...allProducts];
        renderProducts(filtered);
    } catch {
        document.getElementById('productsLoading').innerHTML = `
            <div class="empty-state">
                <div class="empty-icon"></div>
                <p>Không thể tải sản phẩm. Hãy khởi động json-server!</p>
            </div>`;
    }
}

function renderProducts(products) {
    document.getElementById('productsLoading').style.display = 'none';

    const grid = document.getElementById('productsGrid');
    grid.style.display  = 'flex';
    grid.style.flexWrap = 'wrap';

    document.getElementById('resultCount').textContent = `Hiển thị ${products.length} sản phẩm`;

    if (products.length === 0) {
        grid.innerHTML = `
            <div class="col-12">
                <div class="empty-state">
                    <div class="empty-icon"></div>
                    <p>Không tìm thấy sản phẩm phù hợp!</p>
                </div>
            </div>`;
        return;
    }

    grid.innerHTML = products.map(p => createProductCard(p)).join('');
}

function applyFilter() {
    const category = document.querySelector('.filter-btn.active').dataset.category;
    const search   = document.getElementById('searchInput').value.toLowerCase();
    const sort     = document.getElementById('sortSelect').value;

    let result = category === 'all'
        ? [...allProducts]
        : allProducts.filter(p => p.category === category);

    if (search) {
        result = result.filter(p =>
            p.name.toLowerCase().includes(search) ||
            p.description.toLowerCase().includes(search)
        );
    }

    if (sort === 'price-asc')  result.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') result.sort((a, b) => b.price - a.price);
    if (sort === 'rating')     result.sort((a, b) => b.rating - a.rating);
    if (sort === 'pieces')     result.sort((a, b) => b.pieces - a.pieces);

    filtered = result;
    renderProducts(filtered);
}

document.getElementById('filterButtons').addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    applyFilter();
});

document.getElementById('searchInput').addEventListener('input', applyFilter);
document.getElementById('sortSelect').addEventListener('change', applyFilter);

function renderNavUser() {
    const userId = localStorage.getItem('userId');
    const el     = document.getElementById('navUserSection');

    if (userId) {
        el.innerHTML = `
            <div class="dropdown">
                <button class="btn-lego btn-lego-blue btn-nav-user dropdown-toggle"
                        data-bs-toggle="dropdown">
                    👤 Tài khoản
                </button>
                <ul class="dropdown-menu dropdown-menu-end">
                    <li><a class="dropdown-item" href="profile.html"> Hồ sơ</a></li>
                    <li><a class="dropdown-item" href="admin.html"> Admin</a></li>
                    <li><hr class="dropdown-divider"></li>
                    <li><a class="dropdown-item text-danger" href="#" onclick="logout()"> Đăng xuất</a></li>
                </ul>
            </div>`;
    } else {
        el.innerHTML = `
            <a href="login.html" class="btn-lego btn-lego-blue btn-nav-user">
                <img src="../images/key.png" class="icon"> Đăng nhập
            </a>`;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initCart();
    loadProducts();
    renderNavUser();
});
