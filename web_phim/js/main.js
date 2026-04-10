// ==========================================
// 1. HÀM TẢI HEADER (Đã gỡ lỗi mất Đăng nhập)
// ==========================================
async function loadHeader() {
    try {
        const response = await fetch('header.html');
        const responseFooter = await fetch('footer.html');
        const footerHTML = await responseFooter.text();
        const headerHTML = await response.text();
        
        const headerContainer = document.getElementById('header-container');
        if (headerContainer) headerContainer.innerHTML = headerHTML;
        const footerContainer = document.getElementById('footer-container');
        if (footerContainer) footerContainer.innerHTML = footerHTML;

        // Gắn sự kiện nhấn Enter cho ô tìm kiếm
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('keypress', function (e) {
                if (e.key === 'Enter') thucHienTimKiem();
            });
        }

        // BẢO LƯU GIAO DIỆN TÀI KHOẢN KHI ĐĂNG NHẬP
        const username = localStorage.getItem('username');
        const role = localStorage.getItem('role');
        const userMenu = document.getElementById('user-menu');
        
        if (username && userMenu) {
                // Nút Quản trị chỉ hiện khi là Admin (đã được CSS lại cho hợp với Dropdown)
                let adminLink = role === 'admin' ? '<a href="admin.html" style="display:block; padding:12px 16px; color:#e50914; text-decoration:none; font-weight:bold; border-bottom:1px solid #333; transition:0.3s;" onmouseover="this.style.background=\'#333\'" onmouseout="this.style.background=\'transparent\'">🛠️ Quản Trị Hệ Thống</a>' : '';
                
                const customAvatar = localStorage.getItem('user_avatar');
                const avatarUrl = customAvatar ? customAvatar : `https://ui-avatars.com/api/?name=${username}&background=e50914&color=fff&rounded=true&size=32`;

                userMenu.innerHTML = `
                    <div style="position: relative; display: inline-block;">
                        <div onclick="toggleDropdown(event)" style="display: flex; align-items: center; gap: 8px; cursor: pointer;" title="Tài khoản của tôi">
                            <img src="${avatarUrl}" alt="avatar" style="width: 32px; height: 32px; border-radius: 50%; border: 1px solid #444; box-shadow: 0 0 5px rgba(0,0,0,0.5);">
                            <span style="color: white; font-weight: bold; font-size: 13px;">${username} ▾</span>
                        </div>

                        <div id="userDropdown" style="display: none; position: absolute; right: 0; top: 120%; background: #1a1a1a; min-width: 220px; box-shadow: 0 8px 20px rgba(0,0,0,0.8); z-index: 9999; border-radius: 8px; overflow: hidden; border: 1px solid #333;">
                            ${adminLink}
                            
                            <a href="#" onclick="moHoSoNguoiDung(); document.getElementById('userDropdown').style.display='none';" style="display:block; padding:12px 16px; color:#fff; text-decoration:none; border-bottom:1px solid #333; transition:0.3s;" onmouseover="this.style.background='#333'" onmouseout="this.style.background='transparent'">Thông tin tài khoản</a>
                            
                            <a href="history.html" style="display:block; padding:12px 16px; color:#fff; text-decoration:none; border-bottom:1px solid #333; transition:0.3s;" onmouseover="this.style.background='#333'" onmouseout="this.style.background='transparent'">Lịch sử xem phim</a>                            
                            
                            <a href="#" onclick="dangXuat()" style="display:block; padding:12px 16px; color:#aaa; text-decoration:none; transition:0.3s;" onmouseover="this.style.background='#333'; this.style.color='#fff';" onmouseout="this.style.background='transparent'; this.style.color='#aaa';">Đăng xuất</a>
                        </div>
                    </div>
                `;
            }
        } catch (error) {
            console.error("Lỗi tải header:", error);
        }
    }

function dangXuat() {
    localStorage.clear();
    window.location.reload();
}
// ==========================================
// HÀM XỬ LÝ MENU DROPDOWN (TÀI KHOẢN)
// ==========================================
function toggleDropdown(event) {
    event.stopPropagation(); // Ngăn chặn sự kiện click bị lọt ra ngoài màn hình
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) {
        // Nếu đang mở thì đóng, nếu đang đóng thì mở
        dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
    }
}

// Bắt sự kiện: Nếu người dùng bấm chuột ra ngoài khoảng trống của web thì tự động đóng Dropdown
window.addEventListener('click', function(event) {
    const dropdown = document.getElementById('userDropdown');
    // Nếu dropdown đang hiển thị thì ẩn nó đi
    if (dropdown && dropdown.style.display === 'block') {
        dropdown.style.display = 'none';
    }
});
async function doiAvatar() {
    const linkAnh = prompt("🖼️ ĐỔI ẢNH ĐẠI DIỆN\n\nHãy copy một đường link ảnh bất kỳ trên mạng và dán vào đây:");
    const currentUsername = localStorage.getItem('username');

    if (linkAnh && linkAnh.trim() !== "" && currentUsername) {
        try {
            // Gọi API gửi link ảnh xuống Backend
            const res = await fetch('http://localhost:3000/api/users/avatar', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    username: currentUsername, 
                    avatarUrl: linkAnh.trim() 
                })
            });

            const data = await res.json();

            if (res.ok) {
                // Nếu Database lưu thành công, mới cập nhật ngoài màn hình
                localStorage.setItem('user_avatar', linkAnh.trim());
                alert("✅ " + data.message);
                window.location.reload();
            } else {
                alert("❌ Lỗi: " + data.message);
            }
        } catch (error) {
            console.error("Lỗi:", error);
            alert("❌ Không thể kết nối đến máy chủ!");
        }
    }
}
// ==========================================
// HỆ THỐNG HỒ SƠ NGƯỜI DÙNG
// ==========================================
function moHoSoNguoiDung() {
    const username = localStorage.getItem('username');
    if (!username) return;

    if (!document.getElementById('userProfileModal')) {
        const modalHTML = `
            <div id="userProfileModal" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); z-index:99999; justify-content:center; align-items:center;">
                <div style="background:#141414; padding:30px; border-radius:12px; width:400px; max-width:90%; color:white; position:relative; border: 1px solid #333; box-shadow: 0 10px 30px rgba(0,0,0,0.8);">
                    <span onclick="document.getElementById('userProfileModal').style.display='none'" style="position:absolute; top:15px; right:20px; font-size:28px; cursor:pointer; color:#aaa;">&times;</span>
                    <h2 style="margin-top:0; border-bottom:1px solid #333; padding-bottom:15px; font-size: 20px;">👤 Hồ Sơ Của Tôi</h2>
                    <div style="display:flex; gap: 20px; align-items: center; margin: 25px 0;">
                        <img id="profileAvatar" src="" onclick="xemAvatarTo(this.src)" title="Bấm để xem ảnh gốc" style="width:90px; height:90px; border-radius:50%; object-fit:cover; border:3px solid #e50914; cursor:zoom-in;">
                        <div>
                            <h3 id="profileName" style="margin:0 0 5px 0; font-size: 24px;">Tên</h3>
                            <p id="profileEmail" style="color:#aaa; font-size:14px; margin:0 0 10px 0;"></p>
                            <button onclick="doiAvatar()" style="background:#333; color:white; border:none; padding:8px 15px; border-radius:4px; cursor:pointer; font-size:13px; font-weight:bold;">🔄 Đổi Avatar</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    const customAvatar = localStorage.getItem('user_avatar');
    const email = localStorage.getItem('user_email') || `${username.toLowerCase()}@gmail.com`; 
    
    document.getElementById('profileName').innerText = username;
    document.getElementById('profileEmail').innerText = email;
    document.getElementById('profileAvatar').src = customAvatar ? customAvatar : `https://ui-avatars.com/api/?name=${username}&background=e50914&color=fff&rounded=true&size=100`;

    document.getElementById('userProfileModal').style.display = 'flex';
}
// ==========================================
// HÀM PHÓNG TO ẢNH AVATAR (LIGHTBOX)
// ==========================================
function xemAvatarTo(srcUrl) {
    // 1. Nếu chưa có khung xem ảnh thì tự động tạo ra
    if (!document.getElementById('avatarViewer')) {
        const viewerHTML = `
            <div id="avatarViewer" onclick="this.style.display='none'" title="Bấm ra ngoài để đóng" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.9); z-index:9999999; justify-content:center; align-items:center; cursor:zoom-out; backdrop-filter: blur(5px);">
                <img id="avatarViewerImg" src="" style="max-width:90%; max-height:90%; border-radius:8px; box-shadow: 0 10px 30px rgba(0,0,0,0.8); border: 2px solid #333; object-fit: contain; animation: zoomIn 0.3s ease;">
            </div>
            <style>
                @keyframes zoomIn {
                    from { transform: scale(0.5); opacity: 0; }
                    to { transform: scale(1); opacity: 1; }
                }
            </style>
        `;
        document.body.insertAdjacentHTML('beforeend', viewerHTML);
    }

    // 2. Gắn link ảnh hiện tại vào khung phóng to và hiển thị lên
    document.getElementById('avatarViewerImg').src = srcUrl;
    document.getElementById('avatarViewer').style.display = 'flex';
}

// ==========================================
// 2. HÀM TÌM KIẾM PHIM
// ==========================================

// ==========================================
// HÀM TÌM KIẾM PHIM (Đã Fix lỗi phóng to ảnh)
// ==========================================
async function thucHienTimKiem() {
    const tuKhoa = document.getElementById('searchInput').value.trim();
    if (!tuKhoa) return alert("Vui lòng nhập tên phim!");

    // Nếu đang ở trang khác, đẩy về index.html kèm từ khóa
    if (!document.getElementById('search-section')) {
        window.location.href = `index.html?search=${encodeURIComponent(tuKhoa)}`;
        return;
    }

    try {
        const response = await fetch(`http://localhost:3000/api/movies/search?q=${tuKhoa}`);
        const ketQua = await response.json();
        
        // Ẩn toàn bộ slider trang chủ đi, và hiện khu vực tìm kiếm lên
        document.getElementById('home-sliders').style.display = 'none';
        document.getElementById('search-section').style.display = 'block';
        document.getElementById('search-title').innerText = `Kết quả tìm kiếm cho: "${tuKhoa}"`;
        
        const searchGrid = document.getElementById('search-results');
        searchGrid.innerHTML = '';

        if (!ketQua || ketQua.length === 0) {
            searchGrid.innerHTML = '<p style="color: white;">Không tìm thấy phim nào.</p>';
            return;
        }

        // Vẽ thẻ phim nhét vào Grid (không dính dáng đến class của Swiper nữa)
        ketQua.forEach(item => {
            const phim = item.movie;
            const imgUrl = phim.poster_url || phim.thumb_url || '';
            searchGrid.innerHTML += `
                <div class="movie-card portrait" onclick="window.location.href='watch.html?slug=${phim.slug}'">
                    <img src="${imgUrl}" alt="${phim.name}">
                    <div class="movie-info">
                        <p class="movie-title">${phim.name}</p>
                        <div class="movie-quality">${phim.quality || 'HD'} - ${phim.lang || 'Vietsub'}</div>
                    </div>
                </div>
            `;
        });

    } catch (error) {
        console.error("Lỗi tìm kiếm:", error);
    }
}

// ==========================================
// HÀM TẢI CỘT TRENDING 
// ==========================================
async function loadTrending() {
    const trendBox = document.getElementById('trending-list');
    if (!trendBox) return;

    try {
        // Lấy toàn bộ phim về (Tái sử dụng API cũ cho an toàn)
        const res = await fetch('http://localhost:3000/api/movies');
        let movies = await res.json();
        
        trendBox.innerHTML = ''; 
        
        if (!Array.isArray(movies) || movies.length === 0) {
            trendBox.innerHTML = '<p style="color: #a9a9a9;">Chưa có dữ liệu trending.</p>';
            return;
        }

        // THUẬT TOÁN TRENDING: Sắp xếp phim theo lượt xem (view) giảm dần
        movies.sort((a, b) => (b.movie.view || 0) - (a.movie.view || 0));
        
        // Lấy 5 phim đứng đầu bảng
        const top10 = movies.slice(0, 10);

        top10.forEach((item) => {
            const phim = item.movie;
            if (!phim) return;
            
            let score = `${phim.view || 0} lượt xem`;
            if (phim.tmdb && phim.tmdb.vote_average) score = ` ${phim.tmdb.vote_average}`;
            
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
// ==========================================
// 3. HÀM VẼ PHIM RA MÀN HÌNH (Kết hợp chống méo ảnh)
// ==========================================
function veDanhSachPhim(danhSach, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return; 

    container.innerHTML = ''; 
    
    if (!danhSach || danhSach.length === 0) {
        container.innerHTML = '<p style="padding-left: 20px; color: white;">Không tìm thấy phim nào.</p>';
        return;
    }

    danhSach.forEach(item => {
        const phim = item.movie;
        const imgUrl = phim.poster_url || phim.thumb_url; // Ưu tiên ảnh dọc
        
        const slideHTML = `
            <div class="swiper-slide" style="height: auto;">
                <div class="movie-card portrait" onclick="window.location.href='watch.html?slug=${phim.slug}'" style="display:flex; flex-direction:column; height:100%; cursor:pointer; background:#1a1a1a; border-radius:8px; overflow:hidden;">
                    <img src="${imgUrl}" alt="${phim.name}" style="width:100%; aspect-ratio: 2/3; object-fit: cover;">
                    <div class="movie-info" style="padding:10px;">
                        <p class="movie-title" style="margin:0 0 5px 0; font-size:15px; font-weight:bold; color:white; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">${phim.name}</p>
                        <div class="movie-quality" style="font-size:12px; color:#aaa; margin-top:auto;">${phim.quality || 'HD'} - ${phim.lang || 'Vietsub'}</div>
                    </div>
                </div>
            </div>
        `;
        container.innerHTML += slideHTML;
    });
}

// ==========================================
// 5. HÀM KHỞI TẠO TRANG CHỦ & TẠO NÚT CUỘN
// ==========================================
async function renderHomePage() {
    if (!document.getElementById('phim-moi')) return;

    const urlParams = new URLSearchParams(window.location.search);
    const searchKw = urlParams.get('search');
    if (searchKw) {
        setTimeout(() => {
            const searchInput = document.getElementById('searchInput');
            if (searchInput) searchInput.value = searchKw;
            thucHienTimKiem();
        }, 300);
        return;
    }

    const moviesData = await getMovies();
    if (!moviesData) return;

    veDanhSachPhim(moviesData, 'phim-moi');
    
    const phimLe = moviesData.filter(item => item.movie.type === 'single');
    veDanhSachPhim(phimLe, 'phim-le');
    const phimHoatHinh = moviesData.filter(item => item.movie.type === 'hoathinh');
    veDanhSachPhim(phimHoatHinh, 'phim-hoat-hinh');

    const phimAuMy = moviesData.filter(item => 
        item.movie.country && item.movie.country.some(c => c.slug === 'au-my')
    );
    veDanhSachPhim(phimAuMy, 'phim-au-my');

    // Khởi tạo slider Swiper (Chỉnh số lượng hiển thị cho phù hợp vì có cột Trending chiếm chỗ)
    const swipers = document.querySelectorAll('.mySwiper');
    swipers.forEach(element => {
        new Swiper(element, {
            slidesPerView: 2,
            spaceBetween: 15,
            navigation: {
                nextEl: element.querySelector('.swiper-button-next'),
                prevEl: element.querySelector('.swiper-button-prev'),
            },
            breakpoints: {
                640: { slidesPerView: 3 },
                1024: { slidesPerView: 4 },
                1440: { slidesPerView: 5 },
            },
        });
    });

    // Gọi tải Trending
    loadTrending();
}

function taoNutCuonLen() {
    const btn = document.createElement('button');
    btn.innerHTML = '↑';
    btn.title = "Lên đầu trang";
    Object.assign(btn.style, {
        position: 'fixed', bottom: '30px', right: '30px',
        background: '#e50914', color: '#fff', border: 'none',
        width: '45px', height: '45px', borderRadius: '8px',
        fontSize: '24px', fontWeight: 'bold', cursor: 'pointer',
        display: 'none', zIndex: '9999', transition: '0.3s',
        boxShadow: '0 4px 10px rgba(0,0,0,0.5)'
    });
    btn.onmouseover = () => btn.style.background = '#ff0f1a';
    btn.onmouseout = () => btn.style.background = '#e50914';
    btn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
    
    document.body.appendChild(btn);
    
    window.addEventListener('scroll', () => {
        btn.style.display = window.scrollY > 300 ? 'block' : 'none';
    });
}

// Chạy khởi tạo
loadHeader();
renderHomePage();
taoNutCuonLen();