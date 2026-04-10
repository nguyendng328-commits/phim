const mongoose = require('mongoose');
const fs = require('fs');
require('dotenv').config();
const Movie = require('./models/Movie');

// Đọc file JSON
const rawData = fs.readFileSync('movies.json', 'utf8');
const moviesData = JSON.parse(rawData);

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('✅ Đã kết nối MongoDB. Đang tiến hành đẩy dữ liệu...');
    
    // Xóa dữ liệu cũ (nếu muốn) để tránh trùng lặp khi chạy nhiều lần
    await Movie.deleteMany({}); 
    
    // Thêm toàn bộ dữ liệu từ file JSON
    await Movie.insertMany(moviesData);
    
    console.log('🎉 Đã thêm toàn bộ phim thành công!');
    process.exit(); // Tự động thoát sau khi xong
  })
  .catch((err) => {
    console.error('❌ Lỗi:', err);
    process.exit(1);
  });