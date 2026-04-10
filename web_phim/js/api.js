const API_URL = 'https://phim-qb9h.onrender.com/api/movies';

async function getMovies() {
    try {
        const response = await fetch(API_URL);
        return await response.json();
    } catch (error) {
        console.error("Lỗi khi kết nối tới API:", error);
        return null;
    }
}