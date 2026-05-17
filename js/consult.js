const dateInput = document.getElementById('csDate');
const today     = new Date().toISOString().split('T')[0];
dateInput.min   = today;

let selectedTime = '';

document.getElementById('timeGrid').addEventListener('click', (e) => {
    const slot = e.target.closest('.time-slot');
    if (!slot || slot.classList.contains('taken')) return;

    document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('active'));
    slot.classList.add('active');
    selectedTime = slot.dataset.time;

    document.getElementById('timeError').style.display = 'none';
    updateSummary();
});

function updateSummary() {
    const date = dateInput.value;
    if (!date || !selectedTime) return;

    const formatted = new Date(date).toLocaleDateString('vi-VN', {
        weekday: 'long',
        year:    'numeric',
        month:   'long',
        day:     'numeric'
    });

    document.getElementById('summaryText').textContent = `${formatted} lúc ${selectedTime}`;
    document.getElementById('bookingSummary').classList.remove('d-none');
}

const csName  = document.getElementById('csName');
const csPhone = document.getElementById('csPhone');
const csEmail = document.getElementById('csEmail');
const csType  = document.getElementById('csType');
const csMeth  = document.getElementById('csMethod');

csName.addEventListener('blur', () => {
    if (!Validator.minLength(csName.value, 2)) showFieldError(csName, 'Họ tên ít nhất 2 ký tự');
    else showFieldError(csName, null);
});

csPhone.addEventListener('blur', () => {
    if (!Validator.isPhone(csPhone.value)) showFieldError(csPhone, 'SĐT không hợp lệ (VD: 0901234567)');
    else showFieldError(csPhone, null);
});

csEmail.addEventListener('blur', () => {
    if (csEmail.value && !Validator.isEmail(csEmail.value)) showFieldError(csEmail, 'Email không hợp lệ');
    else showFieldError(csEmail, null);
});

// Validate ngày — không được chọn quá khứ
dateInput.addEventListener('change', () => {
    if (!Validator.isFutureDate(dateInput.value)) {
        showFieldError(dateInput, ' Không được chọn ngày trong quá khứ!');
    } else {
        showFieldError(dateInput, null);
        updateSummary();
    }
});

document.getElementById('consultForm').addEventListener('submit', (e) => {
    e.preventDefault();

    let valid = true;
    if (!Validator.minLength(csName.value, 2))    { showFieldError(csName, 'Họ tên ít nhất 2 ký tự');       valid = false; }
    if (!Validator.isPhone(csPhone.value))        { showFieldError(csPhone, 'SĐT không hợp lệ');             valid = false; }
    if (!csType.value)                            { showFieldError(csType, 'Vui lòng chọn loại tư vấn');     valid = false; }
    if (!csMeth.value)                            { showFieldError(csMeth, 'Vui lòng chọn hình thức');       valid = false; }
    if (!Validator.isFutureDate(dateInput.value)) { showFieldError(dateInput, 'Ngày không hợp lệ');          valid = false; }

    if (!selectedTime) {
        document.getElementById('timeError').style.display = 'block';
        valid = false;
    }

    if (!valid) return;

    const dateStr = new Date(dateInput.value).toLocaleDateString('vi-VN', {
        weekday: 'long',
        year:    'numeric',
        month:   'long',
        day:     'numeric'
    });

    document.getElementById('successDetail').textContent =
        `Lịch tư vấn của ${csName.value} vào ${dateStr} lúc ${selectedTime} đã được ghi nhận. Chúng tôi sẽ gọi lại sớm!`;

    document.getElementById('consultFormSection').style.display = 'none';
    document.getElementById('successMsg').classList.remove('d-none');
    showToast(' Đặt lịch tư vấn thành công!', 'success');
});

function resetForm() {
    document.getElementById('consultForm').reset();
    selectedTime = '';
    document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('active'));
    document.getElementById('bookingSummary').classList.add('d-none');
    document.getElementById('successMsg').classList.add('d-none');
    document.getElementById('consultFormSection').style.display = 'block';
}
