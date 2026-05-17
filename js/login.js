if (localStorage.getItem('userId')) {
    window.location.href = '../index.html';
}

function switchTab(tab) {
    document.getElementById('panelLogin').classList.toggle('active', tab === 'login');
    document.getElementById('panelRegister').classList.toggle('active', tab === 'register');
    document.getElementById('tabLogin').classList.toggle('active', tab === 'login');
    document.getElementById('tabRegister').classList.toggle('active', tab === 'register');
}

function togglePw(inputId, btn) {
    const input  = document.getElementById(inputId);
    input.type   = input.type === 'password' ? 'text' : 'password';
    btn.innerHTML = input.type === 'password' ? `<img src="../images/eye.png" class="icon">` : `<img src="../images/eyelashes.png" class="icon">`;
}

const loginEmail    = document.getElementById('loginEmail');
const loginPassword = document.getElementById('loginPassword');

loginEmail.addEventListener('blur', () => {
    if (!Validator.isNotEmpty(loginEmail.value)) {
        showFieldError(loginEmail, 'Vui lòng nhập email');
    } else if (!Validator.isEmail(loginEmail.value)) {
        showFieldError(loginEmail, 'Email không đúng định dạng');
    } else {
        showFieldError(loginEmail, null);
    }
});

loginPassword.addEventListener('blur', () => {
    if (!Validator.isNotEmpty(loginPassword.value)) {
        showFieldError(loginPassword, 'Vui lòng nhập mật khẩu');
    } else {
        showFieldError(loginPassword, null);
    }
});

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errorBox = document.getElementById('loginError');

    let valid = true;
    if (!Validator.isEmail(loginEmail.value))        { showFieldError(loginEmail, 'Email không hợp lệ');     valid = false; }
    if (!Validator.isNotEmpty(loginPassword.value))  { showFieldError(loginPassword, 'Nhập mật khẩu');       valid = false; }
    if (!valid) return;

    try {
        const users = await getAllUsers();
        const user  = users.find(u =>
            u.email    === loginEmail.value.trim() &&
            u.password === loginPassword.value
        );

        if (!user) {
            errorBox.innerHTML = `<img src="../images/fail.png" class="icon"> Email hoặc mật khẩu không đúng!`;
            errorBox.classList.remove('d-none');
            return;
        }

        localStorage.setItem('userId', user.id);
        showToast(`<img src="../images/congratulation.png" class="icon"> Chào mừng ${user.name}!`, 'success');
        setTimeout(() => window.location.href = '../index.html', 1200);
    } catch {
        errorBox.innerHTML = `<img src="../images/warning.png" class="icon"> Lỗi kết nối. Hãy chắc chắn json-server đang chạy!`;
        errorBox.classList.remove('d-none');
    }
});

const regName    = document.getElementById('regName');
const regEmail   = document.getElementById('regEmail');
const regPhone   = document.getElementById('regPhone');
const regPw      = document.getElementById('regPassword');
const regConfirm = document.getElementById('regConfirm');

regName.addEventListener('blur', () => {
    if (!Validator.minLength(regName.value, 2)) showFieldError(regName, 'Họ tên ít nhất 2 ký tự');
    else showFieldError(regName, null);
});

regEmail.addEventListener('blur', () => {
    if (!Validator.isEmail(regEmail.value)) showFieldError(regEmail, 'Email không đúng định dạng');
    else showFieldError(regEmail, null);
});

regPhone.addEventListener('blur', () => {
    if (!Validator.isPhone(regPhone.value)) showFieldError(regPhone, 'SĐT không hợp lệ (VD: 0901234567)');
    else showFieldError(regPhone, null);
});

regPw.addEventListener('input', () => {
    if (!Validator.isStrongPassword(regPw.value)) {
        showFieldError(regPw, 'Mật khẩu yếu! Cần có chữ hoa, thường, số và ký tự đặc biệt');
    } else {
        showFieldError(regPw, null);
    }
});

regConfirm.addEventListener('input', () => {
    if (regConfirm.value !== regPw.value) showFieldError(regConfirm, 'Mật khẩu xác nhận không khớp!');
    else showFieldError(regConfirm, null);
});

document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errorBox = document.getElementById('registerError');

    let valid = true;
    if (!Validator.minLength(regName.value, 2))       { showFieldError(regName, 'Họ tên ít nhất 2 ký tự');   valid = false; }
    if (!Validator.isEmail(regEmail.value))           { showFieldError(regEmail, 'Email không hợp lệ');        valid = false; }
    if (!Validator.isPhone(regPhone.value))           { showFieldError(regPhone, 'SĐT không hợp lệ');         valid = false; }
    if (!Validator.isStrongPassword(regPw.value))     { showFieldError(regPw, 'Mật khẩu quá yếu');            valid = false; }
    if (regConfirm.value !== regPw.value)             { showFieldError(regConfirm, 'Mật khẩu không khớp');    valid = false; }
    if (!valid) return;

    try {
        const users = await getAllUsers();
        if (users.some(u => u.email === regEmail.value.trim())) {
            showFieldError(regEmail, 'Email này đã được đăng ký!');
            return;
        }

        const newUser = {
            name:      regName.value.trim(),
            email:     regEmail.value.trim(),
            password:  regPw.value,
            phone:     regPhone.value.trim(),
            avatar:    `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${Date.now()}`,
            role:      'user',
            createdAt: new Date().toISOString().split('T')[0]
        };

        const created = await registerUser(newUser);
        localStorage.setItem('userId', created.id);
        showToast('<img src="../images/congratulation.png" class="icon"> Đăng ký thành công! Chào mừng bạn!', 'success');
        setTimeout(() => window.location.href = '../index.html', 1200);
    } catch {
        errorBox.innerHTML = `<img src="../images/warning.png" class="icon"> Đăng ký thất bại. Vui lòng thử lại!`;
        errorBox.classList.remove('d-none');
    }
});
