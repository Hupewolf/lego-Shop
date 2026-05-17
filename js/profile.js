const userId = localStorage.getItem('userId');
if (!userId) {
    showToast(' Vui lòng đăng nhập!', 'error');
    setTimeout(() => window.location.href = 'login.html', 1000);
}

let currentUser = null;

async function loadProfile() {
    try {
        currentUser = await getUserById(userId);
        renderProfile(currentUser);
        await loadOrders();
    } catch {
        showToast(' Không thể tải thông tin!', 'error');
    } finally {
        document.getElementById('pageLoading').style.display  = 'none';
        document.getElementById('pageContent').style.display  = 'block';
    }
}

function renderProfile(user) {
    document.getElementById('profileAvatar').src            = user.avatar || '';
    document.getElementById('profileName').textContent      = user.name;
    document.getElementById('profileEmail').textContent     = ` ${user.email}`;
    document.getElementById('profilePhone').textContent     = ` ${user.phone || 'Chưa cập nhật'}`;

    document.getElementById('editName').value   = user.name;
    document.getElementById('editPhone').value  = user.phone  || '';
    document.getElementById('editAvatar').value = user.avatar || '';
}

async function loadOrders() {
    try {
        const orders    = await getOrdersByUser(parseInt(userId));
        const container = document.getElementById('ordersList');
        document.getElementById('ordersLoading').style.display = 'none';

        if (orders.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon"></div>
                    <p>Bạn chưa có đơn hàng nào!</p>
                    <a href="products.html" class="btn-lego mt-3"> Mua sắm ngay</a>
                </div>`;
            return;
        }

        container.innerHTML = orders.map(order => `
            <div class="order-card">
                <div class="d-flex justify-content-between align-items-start mb-2">
                    <div>
                        <strong class="order-id">Đơn #${order.id}</strong>
                        <span class="order-date">${order.createdAt}</span>
                    </div>
                    <span class="order-status status-${order.status}">
                        ${order.status === 'delivered'  ? ' Đã giao'     :
                          order.status === 'processing' ? ' Đang xử lý' :
                                                          ' Đã hủy'}
                    </span>
                </div>
                <p class="order-items-text">
                    ${order.items.map(i => `${i.name} (x${i.quantity})`).join(' · ')}
                </p>
                <div class="order-total">${formatPrice(order.total)}</div>
            </div>
        `).join('');
    } catch {
        document.getElementById('ordersLoading').innerHTML =
            '<p class="text-center loading-text">Không thể tải đơn hàng</p>';
    }
}

const editName   = document.getElementById('editName');
const editPhone  = document.getElementById('editPhone');
const editAvatar = document.getElementById('editAvatar');

editName.addEventListener('blur', () => {
    if (!Validator.minLength(editName.value, 2)) showFieldError(editName, 'Họ tên ít nhất 2 ký tự');
    else showFieldError(editName, null);
});

editPhone.addEventListener('blur', () => {
    if (editPhone.value && !Validator.isPhone(editPhone.value)) {
        showFieldError(editPhone, 'Số điện thoại không hợp lệ');
    } else {
        showFieldError(editPhone, null);
    }
});

editAvatar.addEventListener('blur', () => {
    if (editAvatar.value && !Validator.isImageUrl(editAvatar.value)) {
        showFieldError(editAvatar, 'URL ảnh không hợp lệ (.jpg, .png, .gif, .svg)');
    } else {
        showFieldError(editAvatar, null);
    }
});

document.getElementById('profileForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    let valid = true;
    if (!Validator.minLength(editName.value, 2))                         { showFieldError(editName, 'Họ tên ít nhất 2 ký tự');    valid = false; }
    if (editPhone.value  && !Validator.isPhone(editPhone.value))         { showFieldError(editPhone, 'SĐT không hợp lệ');          valid = false; }
    if (editAvatar.value && !Validator.isImageUrl(editAvatar.value))     { showFieldError(editAvatar, 'URL ảnh không hợp lệ');     valid = false; }
    if (!valid) return;

    try {
        const updated = await updateUser(userId, {
            name:   editName.value.trim(),
            phone:  editPhone.value.trim(),
            avatar: editAvatar.value.trim()
        });

        currentUser = updated;
        renderProfile(updated);
        showToast(' Cập nhật thông tin thành công!', 'success');
    } catch {
        showToast(' Cập nhật thất bại!', 'error');
    }
});

document.addEventListener('DOMContentLoaded', loadProfile);
