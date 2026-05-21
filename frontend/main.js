const API_URL = 'http://localhost:5000/api/employees';

// Các thành phần giao diện (DOM Elements)
const employeeList = document.getElementById('employeeList');
const employeeForm = document.getElementById('employeeForm');
const employeeModal = document.getElementById('employeeModal');
const addEmployeeBtn = document.getElementById('addEmployeeBtn');
const closeModalBtns = document.querySelectorAll('.close-modal');
const modalTitle = document.getElementById('modalTitle');
const saveBtn = document.getElementById('saveBtn');
const searchInput = document.getElementById('searchInput');
const toast = document.getElementById('toast');

let employees = [];

// Khởi tạo ứng dụng khi trang web đã tải xong
document.addEventListener('DOMContentLoaded', () => {
    fetchEmployees();
    setupEventListeners();
});

function setupEventListeners() {
    addEmployeeBtn.addEventListener('click', () => openModal());
    
    closeModalBtns.forEach(btn => {
        btn.addEventListener('click', closeModal);
    });

    window.addEventListener('click', (e) => {
        if (e.target === employeeModal) closeModal();
    });

    employeeForm.addEventListener('submit', handleFormSubmit);

    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = employees.filter(emp => 
            emp.name.toLowerCase().includes(term) || 
            emp.email.toLowerCase().includes(term) ||
            emp.position.toLowerCase().includes(term) ||
            emp.department.toLowerCase().includes(term)
        );
        renderEmployees(filtered);
    });
}

// Lấy danh sách nhân viên từ API (Backend)
async function fetchEmployees() {
    try {
        const response = await fetch(API_URL);
        employees = await response.json();
        renderEmployees(employees);
    } catch (err) {
        showToast('Lỗi khi tải danh sách nhân viên', 'danger');
    }
}

// Hiển thị danh sách nhân viên lên bảng HTML
function renderEmployees(data) {
    employeeList.innerHTML = '';
    
    if (data.length === 0) {
        employeeList.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 3rem; color: #64748b;">Không tìm thấy nhân viên nào.</td></tr>`;
        return;
    }

    data.forEach(emp => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <div style="font-weight: 600; color: #1e293b;">${emp.name}</div>
            </td>
            <td style="color: #64748b;">${emp.email}</td>
            <td>
                <span style="background: #f1f5f9; padding: 4px 10px; border-radius: 6px; font-size: 0.85rem; font-weight: 500;">${emp.position}</span>
            </td>
            <td>${emp.department}</td>
            <td style="font-weight: 500;">$${emp.salary.toLocaleString()}</td>
            <td>
                <div class="actions">
                    <button class="action-btn edit" onclick="editEmployee('${emp._id}')">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                    </button>
                    <button class="action-btn delete" onclick="deleteEmployee('${emp._id}')">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                    </button>
                </div>
            </td>
        `;
        employeeList.appendChild(tr);
    });
}

// Các logic xử lý Modal (Hộp thoại)
function openModal(emp = null) {
    if (emp) {
        modalTitle.innerText = 'Chỉnh sửa nhân viên';
        saveBtn.innerText = 'Cập nhật nhân viên';
        document.getElementById('employeeId').value = emp._id;
        document.getElementById('name').value = emp.name;
        document.getElementById('email').value = emp.email;
        document.getElementById('position').value = emp.position;
        document.getElementById('department').value = emp.department;
        document.getElementById('salary').value = emp.salary;
    } else {
        modalTitle.innerText = 'Thêm nhân viên mới';
        saveBtn.innerText = 'Lưu nhân viên';
        employeeForm.reset();
        document.getElementById('employeeId').value = '';
    }
    employeeModal.style.display = 'block';
}

function closeModal() {
    employeeModal.style.display = 'none';
}

// Xử lý gửi Form (Thêm mới hoặc Cập nhật)
async function handleFormSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('employeeId').value;
    const employeeData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        position: document.getElementById('position').value,
        department: document.getElementById('department').value,
        salary: parseInt(document.getElementById('salary').value)
    };

    try {
        let response;
        if (id) {
            // Update
            response = await fetch(`${API_URL}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(employeeData)
            });
        } else {
            // Create
            response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(employeeData)
            });
        }

        if (response.ok) {
            showToast(id ? 'Cập nhật nhân viên thành công' : 'Thêm nhân viên thành công');
            closeModal();
            fetchEmployees();
        } else {
            const err = await response.json();
            showToast(err.message, 'danger');
        }
    } catch (err) {
        showToast('Thao tác thất bại', 'danger');
    }
}

// Hành động Chỉnh sửa (Được gọi trực tiếp từ thuộc tính onclick của HTML)
window.editEmployee = (id) => {
    const emp = employees.find(e => e._id === id);
    if (emp) openModal(emp);
};

// Hành động Xóa nhân viên
window.deleteEmployee = async (id) => {
    if (!confirm('Bạn có chắc chắn muốn xóa nhân viên này không?')) return;
    
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showToast('Xóa nhân viên thành công');
            fetchEmployees();
        } else {
            showToast('Xóa nhân viên thất bại', 'danger');
        }
    } catch (err) {
        showToast('Thao tác thất bại', 'danger');
    }
};

// Hiển thị thông báo Toast (Thông báo nổi)
function showToast(message, type = 'success') {
    toast.innerText = message;
    toast.style.background = type === 'danger' ? '#ef4444' : '#1e293b';
    toast.style.display = 'block';
    
    setTimeout(() => {
        toast.style.display = 'none';
    }, 3000);
}
