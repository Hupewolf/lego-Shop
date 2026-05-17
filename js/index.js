(function () {
    const track  = document.getElementById('carouselTrack');
    const dots   = document.getElementById('carouselDots');
    const slides = track.querySelectorAll('.carousel-slide');
    let current  = 0;
    let timer    = null;

    // Tạo dots tương ứng với số slide
    slides.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
        dot.addEventListener('click', () => goTo(i));
        dots.appendChild(dot);
    });

    /** Di chuyển đến slide thứ n */
    function goTo(n) {
        current = (n + slides.length) % slides.length;
        track.style.transform = `translateX(-${current * 100}%)`;
        dots.querySelectorAll('.carousel-dot').forEach((d, i) => {
            d.classList.toggle('active', i === current);
        });
    }

    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1); }

    function startAutoPlay() { timer = setInterval(next, 4000); }
    function stopAutoPlay()  { clearInterval(timer); }

    document.getElementById('carouselPrev').addEventListener('click', () => {
        stopAutoPlay();
        prev();
        startAutoPlay();
    });

    document.getElementById('carouselNext').addEventListener('click', () => {
        stopAutoPlay();
        next();
        startAutoPlay();
    });

    document.getElementById('heroCarousel').addEventListener('mouseenter', stopAutoPlay);
    document.getElementById('heroCarousel').addEventListener('mouseleave', startAutoPlay);

    startAutoPlay();
})();

let allProducts = [];

async function loadProducts() {
    try {
        document.getElementById('productsLoading').style.display = 'flex';
        document.getElementById('productsGrid').style.display    = 'none';

        allProducts = await getAllProducts();
        renderProducts(allProducts);
    } catch (err) {
        document.getElementById('productsLoading').innerHTML = `
            <div class="empty-state">
                <div class="empty-icon"><img src="../images/warning.png" class="icon"></div>
                <p>Không thể tải sản phẩm. Hãy chạy json-server!</p>
                <small class="loading-text">npx json-server db.json</small>
            </div>`;
    }
}

function renderProducts(products) {
    document.getElementById('productsLoading').style.display = 'none';

    const grid = document.getElementById('productsGrid');
    grid.style.display  = 'flex';
    grid.style.flexWrap = 'wrap';

    const display = products.slice(0, 8);

    if (display.length === 0) {
        grid.innerHTML = `
            <div class="col-12">
                <div class="empty-state">
                    <div class="empty-icon"><img src="../images/sad-face.png" class="icon"></div>
                    <p>Không có sản phẩm nào trong danh mục này.</p>
                </div>
            </div>`;
        return;
    }

    grid.innerHTML = display.map(p => createProductCard(p)).join('');
}

document.getElementById('filterButtons').addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;

    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const category = btn.dataset.category;
    const filtered = category === 'all'
        ? allProducts
        : allProducts.filter(p => p.category === category);

    renderProducts(filtered);
});

function renderNavUser() {
    const userId  = localStorage.getItem('userId');
    const section = document.getElementById('navUserSection');

    if (userId) {
        section.innerHTML = `
            <div class="dropdown">
                <button class="btn-lego btn-lego-blue btn-nav-user dropdown-toggle"
                        data-bs-toggle="dropdown">
                    <img src="../images/user.png" class="icon"> Tài khoản
                </button>
                <ul class="dropdown-menu dropdown-menu-end">
                    <li><a class="dropdown-item" href="pages/profile.html"><img src="../images/user.png" class="icon"> Hồ sơ của tôi</a></li>
                    <li><a class="dropdown-item" href="pages/admin.html"><img src="../images/settings.png" class="icon"> Quản lý Admin</a></li>
                    <li><hr class="dropdown-divider"></li>
                    <li><a class="dropdown-item text-danger" href="#" onclick="logout()"><img src="../images/door.png" class="icon"> Đăng xuất</a></li>
                </ul>
            </div>`;
    } else {
        section.innerHTML = `
            <a href="pages/login.html" class="btn-lego btn-lego-blue btn-nav-user">
                <img src="../images/key.png" class="icon"> Đăng nhập
            </a>`;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initCart();
    loadProducts();
    renderNavUser();
});
