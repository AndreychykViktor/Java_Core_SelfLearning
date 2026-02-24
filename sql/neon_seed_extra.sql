-- ============================================================
-- Додатковий seed: більше постів, лайків, фоловерів, аватарки.
-- Виконай після neon_seed_andreychyk.sql на Neon.
-- ============================================================

-- Фото профілів для всіх користувачів (якщо avatar_url порожній)
UPDATE users
SET avatar_url = 'https://api.dicebear.com/7.x/avataaars/svg?seed=' || REPLACE(id::text, '-', '')
WHERE avatar_url IS NULL OR avatar_url = '';

-- Додаткові пости (щоб на профілі було видно більше твітів)
INSERT INTO posts (id, content, image_url, author_id, reposted_post_id, quoted_post_id, reply_to_post_id, likes_count, comments_count, reposts_count, quotes_count, created_at)
SELECT gen_random_uuid(), 'Ще один твіт для наповнення профілю 🚀', NULL, (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), NULL, NULL, NULL, 0, 0, 0, 0, NOW() - INTERVAL '6 days'
WHERE EXISTS (SELECT 1 FROM users LIMIT 1);
INSERT INTO posts (id, content, image_url, author_id, reposted_post_id, quoted_post_id, reply_to_post_id, likes_count, comments_count, reposts_count, quotes_count, created_at)
SELECT gen_random_uuid(), 'Код ревью дня: знайшов цікаве рішення в PR.', NULL, (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), NULL, NULL, NULL, 0, 0, 0, 0, NOW() - INTERVAL '7 days'
WHERE EXISTS (SELECT 1 FROM users LIMIT 1);
INSERT INTO posts (id, content, image_url, author_id, reposted_post_id, quoted_post_id, reply_to_post_id, likes_count, comments_count, reposts_count, quotes_count, created_at)
SELECT gen_random_uuid(), 'Вітаю всіх у FRIENDS! Не соромтесь писати 👋', NULL, (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 1), NULL, NULL, NULL, 0, 0, 0, 0, NOW() - INTERVAL '5 days'
WHERE (SELECT COUNT(*) FROM users) >= 2;
INSERT INTO posts (id, content, image_url, author_id, reposted_post_id, quoted_post_id, reply_to_post_id, likes_count, comments_count, reposts_count, quotes_count, created_at)
SELECT gen_random_uuid(), 'Кінець тижня — час на рефакторинг.', NULL, (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 1), NULL, NULL, NULL, 0, 0, 0, 0, NOW() - INTERVAL '6 days'
WHERE (SELECT COUNT(*) FROM users) >= 2;
INSERT INTO posts (id, content, image_url, author_id, reposted_post_id, quoted_post_id, reply_to_post_id, likes_count, comments_count, reposts_count, quotes_count, created_at)
SELECT gen_random_uuid(), 'Погода спонукає до прогулянки. Хто з нами?', NULL, (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 2), NULL, NULL, NULL, 0, 0, 0, 0, NOW() - INTERVAL '5 days'
WHERE (SELECT COUNT(*) FROM users) >= 3;
INSERT INTO posts (id, content, image_url, author_id, reposted_post_id, quoted_post_id, reply_to_post_id, likes_count, comments_count, reposts_count, quotes_count, created_at)
SELECT gen_random_uuid(), 'Новий туторіал вийшов — посилання в біо.', NULL, (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 3), NULL, NULL, NULL, 0, 0, 0, 0, NOW() - INTERVAL '2 days'
WHERE (SELECT COUNT(*) FROM users) >= 4;

-- Лайки не додаємо: у Neon на таблиці likes стоїть UNIQUE(post_id),
-- тобто один пост = один лайк. Додаткові лайки призведуть до duplicate key.

-- Додаткові підписки (follows) (follows)
INSERT INTO follows (id, follower_id, following_id, followed_at)
SELECT gen_random_uuid(), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 3), NOW() - INTERVAL '2 days'
WHERE (SELECT COUNT(*) FROM users) >= 4 AND NOT EXISTS (SELECT 1 FROM follows f WHERE f.follower_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0) AND f.following_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 3));
INSERT INTO follows (id, follower_id, following_id, followed_at)
SELECT gen_random_uuid(), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 2), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 1), NOW() - INTERVAL '1 day'
WHERE (SELECT COUNT(*) FROM users) >= 3 AND NOT EXISTS (SELECT 1 FROM follows f WHERE f.follower_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 2) AND f.following_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 1));
INSERT INTO follows (id, follower_id, following_id, followed_at)
SELECT gen_random_uuid(), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 3), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 1), NOW()
WHERE (SELECT COUNT(*) FROM users) >= 4 AND NOT EXISTS (SELECT 1 FROM follows f WHERE f.follower_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 3) AND f.following_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 1));

-- Оновлюємо лічильники в постах
UPDATE posts SET likes_count = (SELECT COUNT(*) FROM likes WHERE likes.post_id = posts.id);
UPDATE posts SET comments_count = (SELECT COUNT(*) FROM comments WHERE comments.post_id = posts.id);
