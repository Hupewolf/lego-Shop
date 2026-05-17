
const cName    = document.getElementById('cName');
const cEmail   = document.getElementById('cEmail');
const cPhone   = document.getElementById('cPhone');
const cSubject = document.getElementById('cSubject');
const cMessage = document.getElementById('cMessage');
const counter  = document.getElementById('charCounter');

cName.addEventListener('blur', () => {
    if (!Validator.minLength(cName.value, 2)) showFieldError(cName, 'Họ tên ít nhất 2 ký tự');
    else showFieldError(cName, null);
});

cEmail.addEventListener('blur', () => {
    if (!Validator.isEmail(cEmail.value)) showFieldError(cEmail, 'Email không đúng định dạng');
    else showFieldError(cEmail, null);
});

cPhone.addEventListener('blur', () => {
    if (cPhone.value && !Validator.isPhone(cPhone.value)) showFieldError(cPhone, 'SĐT không hợp lệ');
    else showFieldError(cPhone, null);
});

cSubject.addEventListener('change', () => {
    if (!cSubject.value) showFieldError(cSubject, 'Vui lòng chọn chủ đề');
    else showFieldError(cSubject, null);
});

cMessage.addEventListener('input', () => {
    const len = cMessage.value.trim().length;
    if (len >= 20) {
        counter.textContent = ` ${len} ký tự`;
        counter.className   = 'char-counter ok';
        showFieldError(cMessage, null);
    } else {
        counter.textContent = `${len} / 20 ký tự tối thiểu`;
        counter.className   = 'char-counter bad';
    }
});

document.getElementById('contactForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    let valid = true;
    if (!Validator.minLength(cName.value, 2))     { showFieldError(cName, 'Họ tên ít nhất 2 ký tự');       valid = false; }
    if (!Validator.isEmail(cEmail.value))          { showFieldError(cEmail, 'Email không hợp lệ');           valid = false; }
    if (!cSubject.value)                           { showFieldError(cSubject, 'Chọn chủ đề');                valid = false; }
    if (!Validator.minLength(cMessage.value, 20)) { showFieldError(cMessage, 'Tin nhắn tối thiểu 20 ký tự'); valid = false; }
    if (!valid) return;

    try {
        await submitContact({
            name:      cName.value.trim(),
            email:     cEmail.value.trim(),
            phone:     cPhone.value.trim(),
            subject:   cSubject.value,
            message:   cMessage.value.trim(),
            createdAt: new Date().toISOString()
        });

        document.getElementById('contactFormSection').style.display = 'none';
        document.getElementById('successMsg').classList.remove('d-none');
    } catch {
        showToast(' Gửi thất bại. Vui lòng thử lại!', 'error');
    }
});

function resetContactForm() {
    document.getElementById('contactForm').reset();
    document.getElementById('successMsg').classList.add('d-none');
    document.getElementById('contactFormSection').style.display = 'block';
    counter.textContent = '0 / 20 ký tự tối thiểu';
    counter.className   = 'char-counter bad';
}
