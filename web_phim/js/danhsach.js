// 1. Lấy thông số từ URL
const urlParams = new URLSearchParams(window.location.search);
const type = urlParams.get('type');
const category = urlParams.get('category');
const country = urlParams.get('country');
let currentPage = parseInt(urlParams.get('page')) || 1;

// Đổi tiêu đề trang cho phù hợp
const titleEl = document.getElementById('page-title');
if (type === 'single') titleEl.innerText = "Phim Lẻ Cập Nhật";
else if (type === 'series') titleEl.innerText = "Phim Bộ Cập Nhật";
else if (type === 'hoathinh') titleEl.innerText = "Phim Hoạt Hình";
else if (category) titleEl.innerText = `Phim Thể Loại: ${category.toUpperCase()}`;
else if (country) titleEl.innerText = `Phim Quốc Gia: ${country.toUpperCase()}`;
else titleEl.innerText = "Danh Sách Phim";

// ==========================================
// 2. HÀM GỌI API & VẼ LƯỚI PHIM
// ==========================================
async function loadFilteredMovies(page) {
    const grid = document.getElementById('grid-list');
    grid.innerHTML = '<p style="color: #a9a9a9; padding: 20px;">Đang tải dữ liệu phim...</p>'; // Hiệu ứng loading

    try {
        let apiUrl = `http://localhost:3000/api/movies/filter?page=${page}&limit=20`;
        if (type) apiUrl += `&type=${type}`;
        if (category) apiUrl += `&category=${category}`;
        if (country) apiUrl += `&country=${country}`;

        const res = await fetch(apiUrl);
        const data = await res.json();
        
        grid.innerHTML = ''; // Xóa chữ loading

        // Bắt lỗi an toàn nếu không tìm thấy phim
        if (!data || !data.movies || data.movies.length === 0) {
            grid.innerHTML = '<p style="color: #a9a9a9; padding: 20px;">Không tìm thấy phim nào trong mục này hoặc đang cập nhật.</p>';
            document.getElementById('pagination').innerHTML = '';
            return;
        }

// Vẽ thẻ phim
        data.movies.forEach(item => {
            const phim = item.movie;
            if (!phim) return; 
            
            // Ưu tiên lấy ảnh dọc (poster) thay vì ảnh ngang
            const imgUrl = phim.poster_url || phim.thumb_url || '';

            // Đã gắn thêm class 'portrait' để ăn CSS chuẩn
            grid.innerHTML += `
                <div class="movie-card portrait" onclick="window.location.href='watch.html?slug=${phim.slug}'">
                    <img src="${imgUrl}" alt="${phim.name || 'Phim mới'}">
                    <div class="movie-info">
                        <p class="movie-title" title="${phim.name}">${phim.name || 'Đang cập nhật'}</p>
                        <div class="movie-quality">${phim.quality || 'HD'} - ${phim.lang || 'Vietsub'}</div>
                    </div>
                </div>
            `;
        });

        // Gọi hàm vẽ phân trang
        renderPagination(data.totalPages, data.currentPage);

    } catch (error) {
        console.error("Lỗi tải phim:", error);
        grid.innerHTML = '<p style="color: red; padding: 20px;">Lỗi kết nối tới máy chủ! Vui lòng kiểm tra lại Terminal.</p>';
    }
}

// ==========================================
// 3. HÀM VẼ NÚT PHÂN TRANG
// ==========================================
function renderPagination(totalPages, current) {
    const pagBox = document.getElementById('pagination');
    pagBox.innerHTML = '';
    
    if (!totalPages || totalPages <= 1) return;

    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement('button');
        btn.innerText = i;
        btn.className = `page-btn ${i === current ? 'active' : ''}`;
        
        btn.onclick = () => {
            urlParams.set('page', i);
            window.history.pushState({}, '', `${window.location.pathname}?${urlParams.toString()}`);
            loadFilteredMovies(i);
            window.scrollTo(0, 0);
        };
        pagBox.appendChild(btn);
    }
}

// ==========================================
// 4. HÀM TẢI TOP TRENDING BÊN PHẢI
// ==========================================
async function loadTrending() {
    const trendBox = document.getElementById('trending-list');
    
    try {
        const res = await fetch('http://localhost:3000/api/movies/trending');
        const movies = await res.json();
        
        trendBox.innerHTML = ''; 
        
        if (!Array.isArray(movies) || movies.length === 0) {
            trendBox.innerHTML = '<p style="color: #a9a9a9;">Chưa có dữ liệu trending.</p>';
            return;
        }

        movies.forEach((item) => {
            const phim = item.movie;
            if (!phim) return;
            
            // Fix lỗi sập web nếu thiếu điểm đánh giá (vote_average)
            let score = `👁️ ${phim.view || 0} lượt xem`;
            if (phim.tmdb && phim.tmdb.vote_average) {
                score = `⭐ ${phim.tmdb.vote_average}`;
            }
            
            trendBox.innerHTML += `
                <div class="trending-item" onclick="window.location.href='watch.html?slug=${phim.slug}'">
                    <img src="${phim.poster_url || phim.thumb_url || ''}" alt="poster">
                    <div class="trending-info">
                        <h4>${phim.name || 'Đang cập nhật'}</h4>
                        <p>${score}</p>
                    </div>
                </div>
            `;
        });
    } catch (error) {
        console.error("Lỗi Trending:", error);
        trendBox.innerHTML = '<p style="color: red;">Lỗi tải Trending.</p>';
    }
}

// Chạy khởi tạo
loadFilteredMovies(currentPage);
loadTrending();