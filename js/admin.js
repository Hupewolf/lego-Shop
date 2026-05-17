const userId = localStorage.getItem('userId');
if (!userId) {
    alert('<img src="../images/warning.png" class="icon"> Bạn chưa đăng nhập! Chuyển về trang đăng nhập.');
    window.location.href = 'login.html';
}

let products     = [];
let editingId    = null;
let deleteTarget = null;
let bsModal      = null;

async function loadAdminInfo() {
    try {
        const user = await getUserById(userId);
        document.getElementById('adminUserInfo').textContent = `👤 ${user.name}`;
    } catch {}
}

async function loadProducts() {
    try {
        products = await getAllProducts();
        renderTable(products);
        renderStats();
    } catch {
        document.getElementById('tableLoading').innerHTML = `
            <p class="loading-text text-center"><img src="../images/warning.png" class="icon"> Không thể tải dữ liệu. Hãy chạy json-server!</p>`;
    }
}

function renderTable(list) {
    document.getElementById('tableLoading').style.display  = 'none';
    document.getElementById('productTable').style.display  = 'table';

    document.getElementById('productTableBody').innerHTML = list.map(p => {
        const stockClass = p.stock > 10 ? 'high' : p.stock > 0 ? 'medium' : 'out';

        return `
            <tr>
                <td>
                    <img src="${p.image}" alt="${p.name}" class="product-thumb"
                         onerror="this.src='https://via.placeholder.com/52x52?text=?'">
                </td>
                <td>
                    <strong>${p.name}</strong>
                    ${p.featured
                        ? '<span class="featured-badge"> Nổi bật</span>'
                        : ''
                    }
                </td>
                <td>
                    <span class="product-category ${getCategoryClass(p.category)}">
                        ${p.category}
                    </span>
                </td>
                <td class="product-price-cell">${formatPrice(p.price)}</td>
                <td>${p.pieces}</td>
                <td>
                    <span class="stock-value ${stockClass}">${p.stock}</span>
                </td>
                <td>
                    <button class="btn-action btn-edit me-1"
                            onclick="openEditModal(${p.id})"> Sửa</button>
                    <button class="btn-action btn-delete"
                            onclick="confirmDelete(${p.id})"> Xóa</button>
                </td>
            </tr>`;
    }).join('');
}

function renderStats() {
    const totalRevenue = products.reduce((s, p) => s + p.price * p.stock, 0);

    document.getElementById('statsGrid').innerHTML = `
        <div class="col-md-3 col-6">
            <div class="stat-card">
                <div class="stat-icon stat-icon--yellow"></div>
                <div>
                    <div class="stat-value">${products.length}</div>
                    <div class="stat-label">Sản phẩm</div>
                </div>
            </div>
        </div>
        <div class="col-md-3 col-6">
            <div class="stat-card">
                <div class="stat-icon stat-icon--green"></div>
                <div>
                    <div class="stat-value stat-value--sm">${formatPrice(totalRevenue)}</div>
                    <div class="stat-label">Tổng tồn kho</div>
                </div>
            </div>
        </div>
        <div class="col-md-3 col-6">
            <div class="stat-card">
                <div class="stat-icon stat-icon--pink"></div>
                <div>
                    <div class="stat-value">${products.filter(p => p.featured).length}</div>
                    <div class="stat-label">Nổi bật</div>
                </div>
            </div>
        </div>
        <div class="col-md-3 col-6">
            <div class="stat-card">
                <div class="stat-icon stat-icon--orange"><img src="../images/warning.png" class="icon"></div>
                <div>
                    <div class="stat-value">${products.filter(p => p.stock <= 5).length}</div>
                    <div class="stat-label">Sắp hết hàng</div>
                </div>
            </div>
        </div>`;
}

function showSection(section) {
    document.getElementById('sectionProducts').style.display = section === 'products' ? 'block' : 'none';
    document.getElementById('sectionStats').style.display    = section === 'stats'    ? 'block' : 'none';
}

function openModal(product = null) {
    editingId = product ? product.id : null;
    document.getElementById('modalTitle').textContent = product ? ' Sửa Sản Phẩm' : ' Thêm Sản Phẩm';

    document.getElementById('productForm').reset();
    document.getElementById('imagePreviewBox').style.display = 'none';
    document.querySelectorAll('#productForm .is-invalid, #productForm .is-valid')
        .forEach(el => el.classList.remove('is-invalid', 'is-valid'));

    if (product) {
        document.getElementById('fName').value       = product.name;
        document.getElementById('fDesc').value       = product.description;
        document.getElementById('fPrice').value      = product.price;
        document.getElementById('fPieces').value     = product.pieces;
        document.getElementById('fStock').value      = product.stock;
        document.getElementById('fCategory').value   = product.category;
        document.getElementById('fAge').value        = product.age;
        document.getElementById('fImage').value      = product.image;
        document.getElementById('fRating').value     = product.rating;
        document.getElementById('fFeatured').checked = product.featured;
        previewImage(product.image);
    }

    bsModal = new bootstrap.Modal(document.getElementById('productModal'));
    bsModal.show();
}

function openEditModal(id) {
    const product = products.find(p => p.id === id);
    if (product) openModal(product);
}

document.getElementById('fImage').addEventListener('input', (e) => {
    previewImage(e.target.value);
});

function previewImage(url) {
    const box = document.getElementById('imagePreviewBox');
    const img = document.getElementById('imagePreview');
    if (url && Validator.isImageUrl(url)) {
        img.src              = url;
        box.style.display    = 'block';
    } else {
        box.style.display    = 'none';
    }
}

const fName     = document.getElementById('fName');
const fDesc     = document.getElementById('fDesc');
const fPrice    = document.getElementById('fPrice');
const fPieces   = document.getElementById('fPieces');
const fCategory = document.getElementById('fCategory');
const fImage    = document.getElementById('fImage');

fName.addEventListener('blur', () => {
    if (!Validator.minLength(fName.value, 3) || !Validator.isNotEmpty(fName.value)) {
        showFieldError(fName, 'Tên sản phẩm ít nhất 3 ký tự, không để trống');
    } else {
        showFieldError(fName, null);
    }
});

fDesc.addEventListener('blur', () => {
    const len = fDesc.value.trim().length;
    if (len < 10)        showFieldError(fDesc, 'Mô tả tối thiểu 10 ký tự');
    else if (len > 500)  showFieldError(fDesc, 'Mô tả tối đa 500 ký tự');
    else                 showFieldError(fDesc, null);
});

fPrice.addEventListener('blur', () => {
    if (!Validator.isPositiveInt(fPrice.value)) showFieldError(fPrice, 'Giá phải là số nguyên dương');
    else showFieldError(fPrice, null);
});

fPieces.addEventListener('blur', () => {
    if (!Validator.isPositiveInt(fPieces.value)) showFieldError(fPieces, 'Số mảnh phải là số nguyên dương');
    else showFieldError(fPieces, null);
});

fImage.addEventListener('blur', () => {
    if (!Validator.isImageUrl(fImage.value)) showFieldError(fImage, 'URL ảnh không hợp lệ (.jpg .png .gif .webp .svg)');
    else showFieldError(fImage, null);
});

async function submitProduct() {
    let valid = true;
    if (!Validator.minLength(fName.value, 3))    { showFieldError(fName, 'Tên ít nhất 3 ký tự');           valid = false; }
    if (!Validator.minLength(fDesc.value, 10))   { showFieldError(fDesc, 'Mô tả tối thiểu 10 ký tự');      valid = false; }
    if (!Validator.isPositiveInt(fPrice.value))  { showFieldError(fPrice, 'Giá phải là số nguyên dương');   valid = false; }
    if (!Validator.isPositiveInt(fPieces.value)) { showFieldError(fPieces, 'Số mảnh phải > 0');             valid = false; }
    if (!fCategory.value)                        { showFieldError(fCategory, 'Vui lòng chọn danh mục');     valid = false; }
    if (!Validator.isImageUrl(fImage.value))     { showFieldError(fImage, 'URL ảnh không hợp lệ');          valid = false; }
    if (!valid) return;

    const data = {
        name:        fName.value.trim(),
        description: fDesc.value.trim(),
        price:       parseInt(fPrice.value),
        pieces:      parseInt(fPieces.value),
        stock:       parseInt(document.getElementById('fStock').value) || 0,
        category:    fCategory.value,
        age:         document.getElementById('fAge').value,
        image:       fImage.value.trim(),
        rating:      parseFloat(document.getElementById('fRating').value) || 4.5,
        featured:    document.getElementById('fFeatured').checked
    };

    try {
        if (editingId) {
            const updated = await updateProduct(editingId, { ...data, id: editingId });
            const idx     = products.findIndex(p => p.id === editingId);
            if (idx >= 0) products[idx] = updated;
            showToast(' Cập nhật sản phẩm thành công!', 'success');
        } 
        else {
            const created = await createProduct(data);
            products.push(created);
            showToast(' Thêm sản phẩm thành công!', 'success');
        }

        renderTable(products);
        renderStats();
        bsModal.hide();
    } catch {
        showToast(' Thao tác thất bại! Kiểm tra json-server.', 'error');
    }
}

function confirmDelete(id) {
    deleteTarget = id;
    document.getElementById('confirmDialog').classList.add('open');

    document.getElementById('confirmYesBtn').onclick = async () => {
        try {
            await deleteProduct(deleteTarget);
            products = products.filter(p => p.id !== deleteTarget);
            renderTable(products);
            renderStats();
            showToast(' Đã xóa sản phẩm!', 'success');
        } catch {
            showToast(' Xóa thất bại!', 'error');
        }
        closeConfirm();
    };
}

function closeConfirm() {
    document.getElementById('confirmDialog').classList.remove('open');
    deleteTarget = null;
}

document.getElementById('confirmDialog').addEventListener('click', (e) => {
    if (e.target === document.getElementById('confirmDialog')) closeConfirm();
});

document.addEventListener('DOMContentLoaded', () => {
    loadAdminInfo();
    loadProducts();
});
