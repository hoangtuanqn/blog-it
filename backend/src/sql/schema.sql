CREATE TABLE IF NOT EXISTS posts (
  id CHAR(36) NOT NULL PRIMARY KEY,
  slug VARCHAR(191) NOT NULL UNIQUE,
  title VARCHAR(255) NOT NULL,
  meta_description VARCHAR(500) NOT NULL DEFAULT '',
  lede TEXT,
  category VARCHAR(100) NOT NULL DEFAULT '',
  read_minutes INT NOT NULL DEFAULT 1,
  thumbnail VARCHAR(255) NOT NULL DEFAULT '',
  status VARCHAR(20) NOT NULL DEFAULT 'draft',
  author VARCHAR(100) NOT NULL DEFAULT '',
  content_md MEDIUMTEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  related JSON NULL,
  INDEX idx_status_created (status, created_at)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tags (
  name VARCHAR(100) NOT NULL PRIMARY KEY
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS post_tags (
  post_id CHAR(36) NOT NULL,
  tag VARCHAR(100) NOT NULL,
  PRIMARY KEY (post_id, tag),
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  FOREIGN KEY (tag) REFERENCES tags(name) ON DELETE CASCADE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  google_sub VARCHAR(64) NULL UNIQUE,
  github_id VARCHAR(32) NULL UNIQUE,
  password_hash VARCHAR(255) NULL,
  email_verified_at DATETIME NULL,
  email VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL DEFAULT '',
  picture VARCHAR(512) NOT NULL DEFAULT '',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_login_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- one-time links sent by email (verify / reset); only the sha256 of the token is stored
CREATE TABLE IF NOT EXISTS auth_tokens (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  kind VARCHAR(10) NOT NULL,
  token_hash CHAR(64) NOT NULL,
  expires_at DATETIME NOT NULL,
  UNIQUE KEY uq_token (token_hash),
  KEY idx_user_kind (user_id, kind),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- id = sha256(token) so a DB leak does not leak usable session cookies
CREATE TABLE IF NOT EXISTS sessions (
  id CHAR(64) NOT NULL PRIMARY KEY,
  user_id BIGINT NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_expires (expires_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS comments (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  post_id CHAR(36) NOT NULL,
  user_id BIGINT NOT NULL,
  parent_id BIGINT NULL,
  body TEXT NOT NULL, -- length limit is enforced by the API (COMMENT_MAX); an existing VARCHAR(1000) table needs: ALTER TABLE comments MODIFY body TEXT NOT NULL
  status VARCHAR(10) NOT NULL DEFAULT 'visible',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_post (post_id, status, created_at),
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS comment_reports (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  comment_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  reason VARCHAR(255) NOT NULL DEFAULT '',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_report (comment_id, user_id),
  FOREIGN KEY (comment_id) REFERENCES comments(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS reading_history (
  user_id BIGINT NOT NULL,
  post_id CHAR(36) NOT NULL,
  read_count INT NOT NULL DEFAULT 1,
  last_read_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, post_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS saved_posts (
  user_id BIGINT NOT NULL,
  post_id CHAR(36) NOT NULL,
  saved_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, post_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Topic email notifications: opt-in only: a row exists when a logged-in user ticked the box (no confirmation mail; confirmed_at = that moment).
CREATE TABLE IF NOT EXISTS notify_subs (
  user_id BIGINT NOT NULL PRIMARY KEY,
  token CHAR(32) NOT NULL UNIQUE,
  consent_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  confirmed_at DATETIME NULL,
  last_digest_at DATETIME NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notify_topics (
  user_id BIGINT NOT NULL,
  tag VARCHAR(100) NOT NULL,
  PRIMARY KEY (user_id, tag),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (tag) REFERENCES tags(name) ON DELETE CASCADE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- OAuth for agents (authorization code + PKCE). Only hashes of codes and refresh tokens are stored.
CREATE TABLE IF NOT EXISTS oauth_clients (
  id CHAR(22) NOT NULL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  redirect_uris JSON NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS oauth_codes (
  code_hash CHAR(64) NOT NULL PRIMARY KEY,
  family_id CHAR(22) NOT NULL,
  client_id CHAR(22) NOT NULL,
  user_id BIGINT NOT NULL,
  redirect_uri VARCHAR(2000) NOT NULL,
  scope VARCHAR(200) NOT NULL,
  code_challenge CHAR(43) NOT NULL,
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  INDEX idx_expires (expires_at),
  FOREIGN KEY (client_id) REFERENCES oauth_clients(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS oauth_refresh_tokens (
  token_hash CHAR(64) NOT NULL PRIMARY KEY,
  family_id CHAR(22) NOT NULL,
  client_id CHAR(22) NOT NULL,
  user_id BIGINT NOT NULL,
  scope VARCHAR(200) NOT NULL,
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  revoked_at DATETIME NULL,
  INDEX idx_family (family_id),
  INDEX idx_expires (expires_at),
  FOREIGN KEY (client_id) REFERENCES oauth_clients(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Agent registration by email (auth.md service_auth): the agent polls with claim_token, a signed-in user with the same email approves with user_code.
CREATE TABLE IF NOT EXISTS agent_claims (
  id CHAR(22) NOT NULL PRIMARY KEY,
  claim_hash CHAR(64) NOT NULL UNIQUE,
  code_hash CHAR(64) NOT NULL,
  email VARCHAR(255) NOT NULL,
  scope VARCHAR(200) NOT NULL,
  user_id BIGINT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NOT NULL,
  last_poll_at DATETIME NULL,
  approved_at DATETIME NULL,
  denied_at DATETIME NULL,
  consumed_at DATETIME NULL,
  INDEX idx_email (email),
  INDEX idx_expires (expires_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS contact_messages (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(60) NOT NULL,
  email VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  read_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_created (created_at)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- affiliate banner shown in the middle of an article; keywords are matched against the post tags and category
CREATE TABLE IF NOT EXISTS ads (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  link VARCHAR(1000) NOT NULL,
  image VARCHAR(255) NOT NULL,
  image_wide VARCHAR(255) NOT NULL DEFAULT '', -- 728x90, desktop only
  keywords VARCHAR(500) NOT NULL DEFAULT '',
  active TINYINT(1) NOT NULL DEFAULT 1,
  clicks INT NOT NULL DEFAULT 0
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- social posts written in admin: Facebook profile caption, TikTok and YouTube video descriptions.
-- 'group', group_name, status and posted_at are unused, kept so old rows survive. An existing table needs:
-- ALTER TABLE fb_posts MODIFY mode ENUM('personal', 'group', 'tiktok', 'youtube') NOT NULL;
CREATE TABLE IF NOT EXISTS fb_posts (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  mode ENUM('personal', 'group', 'tiktok', 'youtube') NOT NULL,
  group_name VARCHAR(150) NOT NULL DEFAULT '',
  post_slug VARCHAR(191) NOT NULL DEFAULT '', -- blog post this one was written from
  body TEXT NOT NULL,
  first_comment VARCHAR(2000) NOT NULL DEFAULT '',
  status ENUM('draft', 'posted') NOT NULL DEFAULT 'draft',
  posted_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_fb_posts_updated (updated_at)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS pages (
  id CHAR(36) NOT NULL PRIMARY KEY,
  slug VARCHAR(191) NOT NULL UNIQUE,
  title VARCHAR(255) NOT NULL,
  meta_description VARCHAR(500) NOT NULL DEFAULT '',
  content_md MEDIUMTEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'draft',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Luyện phỏng vấn: chủ đề -> đề -> câu hỏi
CREATE TABLE IF NOT EXISTS interview_topics (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(80) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS interview_sets (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  topic_id INT NOT NULL,
  slug VARCHAR(80) NOT NULL,
  name VARCHAR(100) NOT NULL,
  UNIQUE KEY uq_set (topic_id, slug),
  FOREIGN KEY (topic_id) REFERENCES interview_topics(id) ON DELETE CASCADE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS interview_questions (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  set_id INT NOT NULL,
  position INT NOT NULL,
  slug VARCHAR(160) NOT NULL,
  title VARCHAR(500) NOT NULL,
  level VARCHAR(10) NOT NULL,
  kind VARCHAR(40) NOT NULL DEFAULT '',
  answer_md MEDIUMTEXT NOT NULL,
  key_points_md TEXT NOT NULL,
  followups_md TEXT NOT NULL,
  mistakes_md TEXT NOT NULL,
  is_free TINYINT(1) NOT NULL DEFAULT 0,
  status VARCHAR(10) NOT NULL DEFAULT 'draft',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_position (set_id, position),
  UNIQUE KEY uq_slug (set_id, slug),
  FOREIGN KEY (set_id) REFERENCES interview_sets(id) ON DELETE CASCADE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- expires_at chỉ có khi đã trả; hạn VIP của một người = expires_at lớn nhất
CREATE TABLE IF NOT EXISTS orders (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  plan VARCHAR(10) NOT NULL,
  months TINYINT UNSIGNED NOT NULL,
  amount INT UNSIGNED NOT NULL,
  code VARCHAR(20) NOT NULL UNIQUE,
  status VARCHAR(10) NOT NULL DEFAULT 'pending',
  sepay_id BIGINT NULL,
  paid_at DATETIME NULL,
  expires_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_orders_user (user_id, expires_at)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- câu trả lời đã được AI chấm; số dòng cũng là số lượt đã dùng
CREATE TABLE IF NOT EXISTS interview_attempts (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  question_id INT NOT NULL,
  answer TEXT NOT NULL,
  result JSON NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_attempts_user (user_id, created_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (question_id) REFERENCES interview_questions(id) ON DELETE CASCADE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- kho repo GitHub; summary là tóm tắt tiếng Việt do AI viết từ README
CREATE TABLE IF NOT EXISTS repos (
  full_name VARCHAR(140) NOT NULL PRIMARY KEY,
  category VARCHAR(20) NOT NULL,
  language VARCHAR(40) NOT NULL DEFAULT '',
  stars INT NOT NULL DEFAULT 0,
  description VARCHAR(500) NOT NULL DEFAULT '',
  summary VARCHAR(600) NULL,
  tags VARCHAR(120) NOT NULL DEFAULT '',
  detail TEXT NULL,
  meta TEXT NULL,
  archived BOOLEAN NOT NULL DEFAULT FALSE,
  cover VARCHAR(300) NOT NULL DEFAULT '',
  pushed_at CHAR(20) NOT NULL DEFAULT '',
  born_at CHAR(20) NOT NULL DEFAULT '',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_repos_category (category, stars)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS skills (
  source VARCHAR(140) NOT NULL,
  name VARCHAR(140) NOT NULL,
  installs INT NOT NULL DEFAULT 0,
  weekly VARCHAR(200) NOT NULL DEFAULT '',
  official BOOLEAN NOT NULL DEFAULT FALSE,
  seen_on DATE NOT NULL,
  PRIMARY KEY (source, name)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS repo_stars (
  full_name VARCHAR(140) NOT NULL,
  day DATE NOT NULL,
  stars INT NOT NULL,
  PRIMARY KEY (full_name, day),
  KEY idx_repo_stars_day (day)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- thư viện skill/agent/command… lấy từ davila7/claude-code-templates (MIT)
CREATE TABLE IF NOT EXISTS library (
  type VARCHAR(12) NOT NULL,
  slug VARCHAR(190) NOT NULL,
  name VARCHAR(190) NOT NULL,
  category VARCHAR(80) NOT NULL,
  description TEXT NOT NULL,
  -- mô tả tiếng Việt viết tay; import-library không ghi đè
  description_vi VARCHAR(300) NULL,
  -- JSON {use, when[], need, ask, note}
  detail_vi TEXT NULL,
  author VARCHAR(120) NOT NULL DEFAULT '',
  downloads INT UNSIGNED NOT NULL DEFAULT 0,
  weekly INT UNSIGNED NOT NULL DEFAULT 0,
  install VARCHAR(300) NOT NULL DEFAULT '',
  source_url VARCHAR(300) NOT NULL,
  content MEDIUMTEXT NULL,
  -- JSON đường dẫn các file chữ trong thư mục của mục đó
  files MEDIUMTEXT NULL,
  PRIMARY KEY (type, slug)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Tìm theo vấn đề: thẻ vấn đề và vector của từng bài (scripts/ai-index.ts)
CREATE TABLE IF NOT EXISTS post_ai (
  post_id CHAR(36) NOT NULL PRIMARY KEY,
  content_hash CHAR(64) NOT NULL,
  card TEXT NOT NULL,
  excludes TEXT NOT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (post_id) REFERENCES posts (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS post_vectors (
  post_id CHAR(36) NOT NULL,
  idx INT NOT NULL,
  heading VARCHAR(255) NOT NULL DEFAULT '',
  vec MEDIUMBLOB NOT NULL,
  PRIMARY KEY (post_id, idx),
  FOREIGN KEY (post_id) REFERENCES posts (id) ON DELETE CASCADE
);

-- câu tìm không ra bài hoặc không qua AI, không gắn IP hay tài khoản, xóa sau 90 ngày
CREATE TABLE IF NOT EXISTS search_log (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  q VARCHAR(200) NOT NULL,
  used_ai BOOLEAN NOT NULL,
  results INT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX (created_at)
);

-- tiền đã tiêu cho AI tìm kiếm, mỗi lần gọi một dòng; không lưu câu tìm hay IP
CREATE TABLE IF NOT EXISTS ai_usage (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  kind VARCHAR(10) NOT NULL,
  model VARCHAR(60) NOT NULL,
  input_tokens INT NOT NULL,
  output_tokens INT NOT NULL,
  cost_usd DECIMAL(12, 8) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX (created_at)
);

CREATE TABLE IF NOT EXISTS glossary_terms (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(100) NOT NULL UNIQUE,
  term VARCHAR(100) NOT NULL,
  short_desc VARCHAR(400) NOT NULL,
  body_md TEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Tìm theo nhu cầu trong Kho repo và AI Templates: một vector cho mỗi mục (scripts/ai-index.ts)
CREATE TABLE IF NOT EXISTS item_vectors (
  kind VARCHAR(8) NOT NULL,
  item_id VARCHAR(220) NOT NULL,
  content_hash CHAR(64) NOT NULL,
  vec MEDIUMBLOB NOT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (kind, item_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Mời cà phê: dòng được tạo khi người mời để lại tên hoặc khi tiền vào
CREATE TABLE IF NOT EXISTS coffees (
  code VARCHAR(16) NOT NULL PRIMARY KEY,
  name VARCHAR(60) NOT NULL DEFAULT '',
  message VARCHAR(200) NOT NULL DEFAULT '',
  amount INT NULL,
  sepay_id BIGINT NULL UNIQUE,
  paid_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- đánh giá (kind = review, question_id = 0) và báo lỗi (kind = report) của buổi phỏng vấn thử
CREATE TABLE IF NOT EXISTS interview_feedback (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  session_id CHAR(36) NOT NULL,
  kind VARCHAR(10) NOT NULL,
  question_id INT NOT NULL DEFAULT 0,
  label VARCHAR(160) NOT NULL DEFAULT '',
  rating TINYINT UNSIGNED NULL,
  score DECIMAL(3,1) NULL,
  reason VARCHAR(20) NOT NULL DEFAULT '',
  message VARCHAR(1000) NOT NULL DEFAULT '',
  status VARCHAR(10) NOT NULL DEFAULT 'new',
  admin_note VARCHAR(1000) NOT NULL DEFAULT '',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_feedback (user_id, session_id, kind, question_id, reason),
  KEY idx_feedback_list (kind, status, created_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS series (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(191) NOT NULL UNIQUE,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  thumbnail VARCHAR(255) NOT NULL DEFAULT '',
  planned_count INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS series_posts (
  series_id INT NOT NULL,
  post_id CHAR(36) NOT NULL,
  position INT NOT NULL,
  PRIMARY KEY (series_id, post_id),
  UNIQUE KEY uq_series_pos (series_id, position),
  KEY idx_series_post (post_id),
  FOREIGN KEY (series_id) REFERENCES series(id) ON DELETE CASCADE,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
