const BASE_URL = 'http://localhost:3000';

async function getAllProducts() {
  const res = await fetch(`${BASE_URL}/products`);
  if (!res.ok) throw new Error('Không thể tải danh sách sản phẩm');
  return res.json();
}

async function getProductById(id) {
  const res = await fetch(`${BASE_URL}/products/${id}`);
  if (!res.ok) throw new Error('Sản phẩm không tồn tại');
  return res.json();
}

async function getProductsByCategory(category) {
  const res = await fetch(`${BASE_URL}/products?category=${category}`);
  if (!res.ok) throw new Error('Không thể lọc sản phẩm');
  return res.json();
}

async function createProduct(data) {
  const res = await fetch(`${BASE_URL}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Thêm sản phẩm thất bại');
  return res.json();
}

async function updateProduct(id, data) {
  const res = await fetch(`${BASE_URL}/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Cập nhật sản phẩm thất bại');
  return res.json();
}

async function deleteProduct(id) {
  const res = await fetch(`${BASE_URL}/products/${id}`, {
    method: 'DELETE'
  });
  if (!res.ok) throw new Error('Xóa sản phẩm thất bại');
  return true;
}

async function getAllUsers() {
  const res = await fetch(`${BASE_URL}/users`);
  if (!res.ok) throw new Error('Không thể tải dữ liệu người dùng');
  return res.json();
}

async function getUserById(id) {
  const res = await fetch(`${BASE_URL}/users/${id}`);
  if (!res.ok) throw new Error('Người dùng không tồn tại');
  return res.json();
}

async function registerUser(data) {
  const res = await fetch(`${BASE_URL}/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Đăng ký thất bại');
  return res.json();
}

async function updateUser(id, data) {
  const res = await fetch(`${BASE_URL}/users/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Cập nhật thông tin thất bại');
  return res.json();
}

async function getOrdersByUser(userId) {
  const res = await fetch(`${BASE_URL}/orders?userId=${userId}`);
  if (!res.ok) throw new Error('Không thể tải đơn hàng');
  return res.json();
}

async function createOrder(data) {
  const res = await fetch(`${BASE_URL}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Đặt hàng thất bại');
  return res.json();
}

async function submitContact(data) {
  const res = await fetch(`${BASE_URL}/contacts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Gửi liên hệ thất bại');
  return res.json();
}

