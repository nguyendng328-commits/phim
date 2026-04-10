const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  movie: {
    name: String,
    slug: String,
    origin_name: String,
    content: String,
    type: { type: String }, // Trong Mongoose, chữ 'type' là từ khóa đặc biệt nên phải viết thế này
    status: String,
    thumb_url: String,
    poster_url: String,
    is_copyright: Boolean,
    sub_docquyen: Boolean,
    chieurap: Boolean,
    trailer_url: String,
    time: String,
    episode_current: String,
    episode_total: String,
    quality: String,
    lang: String,
    year: Number,
    view: Number,
    actor: [String],
    director: [String],
    category: [{
      id: String,
      name: String,
      slug: String
    }],
    country: [{
      id: String,
      name: String,
      slug: String
    }]
  },
  episodes: [{
    server_name: String,
    server_data: [{
      name: String,
      slug: String,
      filename: String,
      link_embed: String,
      link_m3u8: String
    }]
  }]
});

module.exports = mongoose.model('Movie', movieSchema);