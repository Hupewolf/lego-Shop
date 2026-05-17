let currentProduct = null;

function getProductIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get('id');
}

async function loadProductDetail() {
    const id = getProductIdFromUrl();

    if (!id) {
        window.location.href = 'products.html';
        return;
    }

    try {
        currentProduct = await getProductById(id);
        renderDetail(currentProduct);
    } catch (err) {
        document.getElementById('detailLoading').innerHTML = `
            <div class="empty-state">
                <div class="empty-icon"></div>
                <p>Không tìm thấy sản phẩm này!</p>
                <a href="products.html" class="btn-lego mt-3">← Quay lại</a>
            </div>`;
    }
}

function renderDetail(product) {
    document.getElementById('detailLoading').style.display  = 'none';
    document.getElementById('detailSection').style.display  = 'block';

    document.title = `${product.name} — LEGO Shop`;
    document.getElementById('breadcrumbName').textContent   = product.name;
    document.getElementById('detailImg').src                = product.image;
    document.getElementById('detailImg').alt                = product.name;
    document.getElementById('detailName').textContent       = product.name;
    document.getElementById('detailPrice').textContent      = formatPrice(product.price);
    document.getElementById('detailPieces').textContent     = product.pieces;
    document.getElementById('detailAge').textContent        = product.age;
    document.getElementById('detailDesc').textContent       = product.description;
    document.getElementById('detailStars').textContent      = renderStars(product.rating);
    document.getElementById('detailRating').textContent     = `${product.rating}/5`;

    const catEl       = document.getElementById('detailCategory');
    catEl.textContent = product.category;
    catEl.className   = `product-category ${getCategoryClass(product.category)}`;

    const stockEl = document.getElementById('detailStock');
    if (product.stock > 10) {
        stockEl.innerHTML = `<span class="stock-indicator"><span class="stock-dot"></span> Còn hàng (${product.stock})</span>`;
    } else if (product.stock > 0) {
        stockEl.innerHTML = `<span class="stock-indicator"><span class="stock-dot low"></span> Còn ít hàng (${product.stock})</span>`;
    } else {
        stockEl.innerHTML = `<span class="stock-indicator"><span class="stock-dot out"></span> Hết hàng</span>`;
    }

    document.getElementById('btnAddCart').addEventListener('click', () => {
        addToCart(currentProduct);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    initCart();
    loadProductDetail();
});
