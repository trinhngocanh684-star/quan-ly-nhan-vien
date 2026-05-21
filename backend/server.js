const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const Employee = require('./models/Employee');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Cấu hình Middleware
app.use(cors());
app.use(express.json());

// Kết nối cơ sở dữ liệu MongoDB
const mongoURI = process.env.MONGODB_URI;

if (mongoURI.includes('<db_password>')) {
    console.warn('⚠️  CẢNH BÁO: Bạn chưa thay thế <db_password> trong file .env bằng mật khẩu thực tế!');
}

mongoose.connect(mongoURI)
    .then(() => console.log('✅ MongoDB Connected'))
    .catch(err => {
        console.error('❌ MongoDB Connection Error:');
        console.error(err.message);
        if (err.message.includes('Authentication failed')) {
            console.error('👉 Mẹo: Hãy kiểm tra lại tên đăng nhập và mật khẩu trong file .env');
        }
    });

// --- Các đường dẫn API (Routes) ---

// @route   GET /api/employees
// @desc    Lấy danh sách tất cả nhân viên
app.get('/api/employees', async (req, res) => {
    try {
        const employees = await Employee.find().sort({ createdAt: -1 });
        res.json(employees);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   POST /api/employees
// @desc    Thêm mới một nhân viên
app.post('/api/employees', async (req, res) => {
    const { name, email, position, department, salary } = req.body;
    
    try {
        const newEmployee = new Employee({
            name,
            email,
            position,
            department,
            salary
        });
        const savedEmployee = await newEmployee.save();
        res.status(201).json(savedEmployee);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// @route   PUT /api/employees/:id
// @desc    Cập nhật thông tin nhân viên
app.put('/api/employees/:id', async (req, res) => {
    try {
        const updatedEmployee = await Employee.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!updatedEmployee) return res.status(404).json({ message: 'Employee not found' });
        res.json(updatedEmployee);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// @route   DELETE /api/employees/:id
// @desc    Xóa một nhân viên
app.delete('/api/employees/:id', async (req, res) => {
    try {
        const deletedEmployee = await Employee.findByIdAndDelete(req.params.id);
        if (!deletedEmployee) return res.status(404).json({ message: 'Employee not found' });
        res.json({ message: 'Employee deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
