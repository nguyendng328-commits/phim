require('dotenv').config(); // Đọc biến môi trường
const User = require('./models/User');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Movie = require('./models/Movie');

const app = express();

app.use(cors());
app.use(express.json());

// Kết nối tới MongoDB Atlas
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Đã kết nối thành công tới MongoDB Atlas!'))
  .catch((err) => console.error('❌ Lỗi kết nối MongoDB:', err));

// ==========================================
// KHU VỰC API (Trọn bộ 5 chức năng)
// ==========================================

// 1. API lấy toàn bộ danh sách phim (Trang chủ)
app.get('/api/movies', async (req, res) => {
  try {
    const movies = await Movie.find();
    res.json(movies);
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi lấy dữ liệu phim", error });
  }
});

// 2. API Tìm kiếm phim theo tên
app.get('/api/movies/search', async (req, res) => {
  try {
    const tuKhoa = req.query.q;
    const regex = new RegExp(tuKhoa, 'i'); 
    const ketQua = await Movie.find({
      $or: [ { "movie.name": regex }, { "movie.origin_name": regex } ]
    });
    res.json(ketQua);
  } catch (error) {
    res.status(500).json({ message: "Lỗi tìm kiếm", error });
  }
});


// 3. API Lọc phim và Phân trang (Trang Danh sách)
app.get('/api/movies/filter', async (req, res) => {
  try {
    const { type, category, country, page = 1, limit = 20 } = req.query;
    let query = {};
    
    if (type) query["movie.type"] = type;
    if (category) query["movie.category.slug"] = category;
    if (country) query["movie.country.slug"] = country;

    const skip = (page - 1) * limit;
    const total = await Movie.countDocuments(query);
    const movies = await Movie.find(query).skip(skip).limit(parseInt(limit));

    res.json({ total, currentPage: parseInt(page), totalPages: Math.ceil(total / limit), movies });
  } catch (error) {
    res.status(500).json({ message: "Lỗi lọc phim", error });
  }
});

// 4. API Trending (Top 10 phim Trending bên phải)
app.get('/api/movies/trending', async (req, res) => {
  try {
    const trending = await Movie.find().sort({ "movie.view": -1 }).limit(10);
    res.json(trending);
  } catch (error) {
    res.status(500).json({ message: "Lỗi lấy trending", error });
  }
});
// ==========================================
// API CẬP NHẬT AVATAR NGƯỜI DÙNG
// ==========================================
app.put('/api/users/avatar', async (req, res) => {
    try {
        const { username, avatarUrl } = req.body;
        
        // Tìm user theo tên và cập nhật trường avatar
        const user = await User.findOneAndUpdate(
            { username: username }, // Điều kiện tìm
            { avatar: avatarUrl },  // Dữ liệu cập nhật
            { new: true }           // Trả về dữ liệu mới sau khi sửa
        );

        if (!user) {
            return res.status(404).json({ message: "Không tìm thấy tài khoản này!" });
        }

        res.json({ message: "Cập nhật avatar thành công!", avatar: user.avatar });
    } catch (error) {
        console.error("Lỗi cập nhật avatar:", error);
        res.status(500).json({ message: "Lỗi server!" });
    }
});
// --- API ĐĂNG KÝ ---  
app.post('/api/auth/register', async (req, res) => { // Đảm bảo đường dẫn khớp với login.html
    try {
        const { username, password, email } = req.body; 

        // Nếu thiếu email thì chặn lại luôn
        if (!email) {
            return res.status(400).json({ message: "Thiếu Email từ Frontend gửi xuống!" });
        }

        const userExists = await User.findOne({ username: username });
        if (userExists) return res.status(400).json({ message: "❌ Tên tài khoản đã tồn tại!" });

        const emailExists = await User.findOne({ email: email });
        if (emailExists) return res.status(400).json({ message: "❌ Email đã được sử dụng!" });

        // Tạo user mới và NHÉT EMAIL VÀO ĐÂY
        const newUser = new User({ 
            username: username, 
            password: password, 
            email: email, // <-- Bắt buộc phải có dòng này
            role: 'user',
            avatar: ''
        }); 
        
        await newUser.save();
        res.json({ message: "Đăng ký thành công!" });

    } catch (error) {
        console.error("Lỗi đăng ký:", error);
        res.status(500).json({ message: "Lỗi server!" });
    }
});

// --- API ĐĂNG NHẬP ---
app.post('/api/auth/login', async (req, res) => { // Nhớ check lại đường dẫn API cho khớp nhé
    try {
        // Biến 'username' từ Frontend gửi lên bây giờ có thể chứa "Tên tài khoản" HOẶC "Email"
        const { username, password } = req.body;

        const user = await User.findOne({
            $or: [
                { username: username }, 
                { email: username }
            ],
            password: password
        });

        if (!user) {
            return res.status(400).json({ message: "❌ Sai Tài khoản, Email hoặc Mật khẩu!" });
        }

        // Đăng nhập thành công, trả về dữ liệu y như cũ
        res.json({ 
            message: "Đăng nhập thành công!", 
            username: user.username, 
            role: user.role,
            email: user.email,
            avatar: user.avatar 
        });
    } catch (error) {
        console.error("Lỗi đăng nhập:", error);
        res.status(500).json({ message: "❌ Lỗi server!" });
    }
});
// --- API XÓA PHIM THEO ID ---
app.delete('/api/users/history/:username/:slug', async (req, res) => {
    try {
        const user = await User.findOne({ username: req.params.username });
        if (!user) return res.status(404).json({ message: "Không tìm thấy user" });
        
        user.watchHistory = user.watchHistory.filter(item => item.slug !== req.params.slug);
        await user.save();
        res.json({ message: "Đã xóa phim" });
    } catch (error) {
        res.status(500).json({ message: "Lỗi server" });
    }
});

// 2. Xóa TOÀN BỘ lịch sử
app.delete('/api/users/history/:username', async (req, res) => {
    try {
        const user = await User.findOne({ username: req.params.username });
        if (!user) return res.status(404).json({ message: "Không tìm thấy user" });
        
        user.watchHistory = []; // Làm rỗng mảng
        await user.save();
        res.json({ message: "Đã xóa toàn bộ lịch sử" });
    } catch (error) {
        res.status(500).json({ message: "Lỗi server" });
    }
});
// 5. API lấy chi tiết 1 bộ phim (Bắt buộc phải nằm cuối cùng)
app.get('/api/movies/:slug', async (req, res) => {
  try {
    const movieData = await Movie.findOne({ "movie.slug": req.params.slug });
    if (!movieData) return res.status(404).json({ message: "Không tìm thấy phim!" });
    res.json(movieData);
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi lấy dữ liệu phim", error });
  }
}
);
// API Thêm phim tự động từ OPhim.live
app.post('/api/movies/import', async (req, res) => {
  try {
    const oPhimData = req.body;
    
    // Kiểm tra xem người dùng có dán đúng chuẩn dữ liệu OPhim không
    if (!oPhimData.data || !oPhimData.data.item) {
      return res.status(400).json({ message: "Dữ liệu JSON không đúng chuẩn OPhim!" });
    }

    const item = oPhimData.data.item;
    const cdnDomain = oPhimData.data.APP_DOMAIN_CDN_IMAGE || "https://img.ophim.live";

    // Tự động "phiên dịch" và nặn lại dữ liệu theo đúng form hệ thống của chúng ta
    const formattedData = {
      movie: {
        name: item.name,
        slug: item.slug,
        origin_name: item.origin_name,
        content: item.content,
        type: item.type,
        // Tự động nối link ảnh nếu OPhim cung cấp link bị khuyết
        thumb_url: item.thumb_url.startsWith('http') ? item.thumb_url : `${cdnDomain}/uploads/movies/${item.thumb_url}`,
        poster_url: item.poster_url.startsWith('http') ? item.poster_url : `${cdnDomain}/uploads/movies/${item.poster_url}`,
        time: item.time,
        quality: item.quality,
        lang: item.lang,
        year: item.year,
        view: item.view || 0,
        category: item.category,
        country: item.country,
        tmdb: item.tmdb
      },
      episodes: item.episodes
    };

    // Kiểm tra xem phim này đã tồn tại trong DB chưa để tránh bị trùng lặp
    const existMovie = await Movie.findOne({ "movie.slug": item.slug });
    if (existMovie) {
      return res.status(400).json({ message: "Phim này đã có trong Database rồi!" });
    }

    // Lưu thẳng vào MongoDB
    const newMovie = new Movie(formattedData);
    await newMovie.save();

    res.json({ message: "Thêm phim thành công!", slug: item.slug });
  } catch (error) {
    res.status(500).json({ message: "Lỗi hệ thống khi thêm phim", error });
  }
});
    // ==========================================
    // API THỐNG KÊ (Dành cho trang Admin)
    // ==========================================
      app.get('/api/stats', async (req, res) => {
      try {
          const totalMovies = await Movie.countDocuments(); 
          const totalUsers = await User.countDocuments(); 
          
          res.json({ 
              totalMovies: totalMovies, 
              totalUsers: totalUsers 
          });
      } catch (error) {
          console.error("Lỗi thống kê:", error);
          res.status(500).json({ message: "Lỗi server khi thống kê" });
      }
  });
// ==========================================
// API LỊCH SỬ XEM PHIM
// ==========================================
// 1. Thêm/Cập nhật phim vào lịch sử
app.get('/api/users/history/:username', async (req, res) => {
    try {
        const user = await User.findOne({ username: req.params.username });
        if (!user) return res.status(404).json({ message: "Không tìm thấy user" });
        
        res.json(user.watchHistory);
    } catch (error) {
        console.error("Lỗi lấy lịch sử:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// 2. Lấy danh sách lịch sử
app.get('/api/users/history/:username', async (req, res) => {
    try {
        const user = await User.findOne({ username: req.params.username });
        if (!user) return res.status(404).json({ message: "Không tìm thấy user" });
        res.json(user.watchHistory);
    } catch (error) {
        res.status(500).json({ message: "Lỗi server" });
    }
});
// 4. Xóa TOÀN BỘ lịch sử
// ==========================================
// 1. LƯU LỊCH SỬ (Giờ chỉ cần lưu mỗi Slug)
// ==========================================
// ==========================================
// 1. API LƯU LỊCH SỬ (Đã vá lỗi Mongoose chỉ lưu 1 phim)
// ==========================================
app.post('/api/users/history', async (req, res) => {
    try {
        const { username, slug, name, poster, content, episodeCount } = req.body; 
        const user = await User.findOne({ username });
        if (!user) return res.status(404).json({ message: "Không tìm thấy user" });

        if (!user.watchHistory) user.watchHistory = [];

        const mangMoi = user.watchHistory.filter(item => item.slug !== slug);

        mangMoi.unshift({ 
            slug, name, poster, content, episodeCount, 
            watchedAt: new Date() 
        }); 
        if(mangMoi.length > 100) mangMoi.pop();
        user.watchHistory = mangMoi;
        user.markModified('watchHistory'); 

        await user.save();
        res.json({ message: "Đã lưu lịch sử thành công" });
    } catch (error) {
        console.error("Lỗi khi lưu lịch sử:", error); 
        res.status(500).json({ message: "Lỗi server" });
    }
});

// ==========================================
// 2. LẤY LỊCH SỬ (Móc nối sang bảng Phim)
// ==========================================
app.get('/api/users/history/:username', async (req, res) => {
    try {
        const user = await User.findOne({ username: req.params.username });
        if (!user) return res.status(404).json({ message: "Không tìm thấy user" });

        // B1: Rút danh sách các Slug người này đã xem
        const danhSachSlug = user.watchHistory.map(item => item.slug);

        // B2: Chạy sang bảng Movie, tìm TẤT CẢ các bộ phim có chứa Slug nằm trong danh sách trên
        // Lưu ý: Đảm bảo biến Movie đã được require() ở đầu file server.js
        const thongTinCacPhim = await Movie.find({ slug: { $in: danhSachSlug } });

        // B3: Ghép dữ liệu lại với nhau (Slug, Thời gian từ bảng User + Tên, Ảnh từ bảng Movie)
        const lichSuHoanChinh = user.watchHistory.map(historyItem => {
            const phimGoc = thongTinCacPhim.find(m => m.slug === historyItem.slug);
            
            if (phimGoc) {
                return {
                    slug: historyItem.slug,
                    name: phimGoc.name,
                    poster: phimGoc.poster_url || phimGoc.thumb_url,
                    watchedAt: historyItem.watchedAt
                };
            }
            return null; 
        }).filter(item => item !== null); // Lọc bỏ những phim lỡ bị Admin xóa khỏi Database gốc

        res.json(lichSuHoanChinh);
    } catch (error) {
        console.error("Lỗi lấy lịch sử:", error);
        res.status(500).json({ message: "Lỗi server" });
    }
});

// ==========================================
// CHẠY SERVER
// ==========================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
});