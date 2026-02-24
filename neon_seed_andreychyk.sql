-- ============================================================
-- Seed: пости, лайки, коментарі, збережені пости, нотифікації,
-- підписки (follows), листування (чати) між першим юзером (Андрейчик)
-- та іншими. Використовує вже існуючих users.
-- Виконай на Neon після того, як є хоча б 2–4 користувачі.
-- Перший юзер (ORDER BY created_at DESC LIMIT 1) = Андрейчик.
-- ============================================================

-- ===================== ПОСТИ =====================
-- Від Андрейчика (1-й юзер) та інших
INSERT INTO posts (id, content, image_url, author_id, reposted_post_id, quoted_post_id, reply_to_post_id, likes_count, comments_count, reposts_count, quotes_count, created_at)
SELECT gen_random_uuid(), 'Привіт! Це мій перший пост у FRIENDS.', NULL, (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), NULL, NULL, NULL, 0, 0, 0, 0, NOW() - INTERVAL '5 days'
WHERE EXISTS (SELECT 1 FROM users LIMIT 1);
INSERT INTO posts (id, content, image_url, author_id, reposted_post_id, quoted_post_id, reply_to_post_id, likes_count, comments_count, reposts_count, quotes_count, created_at)
SELECT gen_random_uuid(), 'Сьогодні гарна погода — ідеально для коду на балконі ☀️', NULL, (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), NULL, NULL, NULL, 0, 0, 0, 0, NOW() - INTERVAL '4 days'
WHERE EXISTS (SELECT 1 FROM users LIMIT 1);
INSERT INTO posts (id, content, image_url, author_id, reposted_post_id, quoted_post_id, reply_to_post_id, likes_count, comments_count, reposts_count, quotes_count, created_at)
SELECT gen_random_uuid(), 'Хто вже тестував Google Login у нашому клоні? Працює?', NULL, (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), NULL, NULL, NULL, 0, 0, 0, 0, NOW() - INTERVAL '3 days'
WHERE EXISTS (SELECT 1 FROM users LIMIT 1);
INSERT INTO posts (id, content, image_url, author_id, reposted_post_id, quoted_post_id, reply_to_post_id, likes_count, comments_count, reposts_count, quotes_count, created_at)
SELECT gen_random_uuid(), 'Рекомендую новий альбом — слухаю вже третій день.', NULL, (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 1), NULL, NULL, NULL, 0, 0, 0, 0, NOW() - INTERVAL '4 days'
WHERE (SELECT COUNT(*) FROM users) >= 2;
INSERT INTO posts (id, content, image_url, author_id, reposted_post_id, quoted_post_id, reply_to_post_id, likes_count, comments_count, reposts_count, quotes_count, created_at)
SELECT gen_random_uuid(), 'Завершив таск по OAuth. Тепер можна логінитись через Google.', NULL, (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 1), NULL, NULL, NULL, 0, 0, 0, 0, NOW() - INTERVAL '2 days'
WHERE (SELECT COUNT(*) FROM users) >= 2;
INSERT INTO posts (id, content, image_url, author_id, reposted_post_id, quoted_post_id, reply_to_post_id, likes_count, comments_count, reposts_count, quotes_count, created_at)
SELECT gen_random_uuid(), 'Ранкова кава — обов''язковий ритуал. Без неї нікуди.', NULL, (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 2), NULL, NULL, NULL, 0, 0, 0, 0, NOW() - INTERVAL '3 days'
WHERE (SELECT COUNT(*) FROM users) >= 3;
INSERT INTO posts (id, content, image_url, author_id, reposted_post_id, quoted_post_id, reply_to_post_id, likes_count, comments_count, reposts_count, quotes_count, created_at)
SELECT gen_random_uuid(), 'Новий епізод подкасту вже в ефірі. Посилання в профілі.', NULL, (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 3), NULL, NULL, NULL, 0, 0, 0, 0, NOW() - INTERVAL '1 day'
WHERE (SELECT COUNT(*) FROM users) >= 4;

-- Лайки: у БД на likes.post_id стоїть UNIQUE — один пост = один лайк. Один INSERT, тільки пости без лайків.
WITH posts_without_like AS (
  SELECT id, row_number() OVER (ORDER BY created_at DESC, id) AS rn
  FROM posts
  WHERE NOT EXISTS (SELECT 1 FROM likes l WHERE l.post_id = posts.id)
  LIMIT 5
),
users_ordered AS (
  SELECT id, row_number() OVER (ORDER BY created_at DESC) AS rn FROM users LIMIT 5
)
INSERT INTO likes (id, user_id, post_id, liked_at)
SELECT gen_random_uuid(), u.id, p.id, NOW() - (p.rn - 1) * INTERVAL '1 day'
FROM posts_without_like p
JOIN users_ordered u ON u.rn = p.rn;

-- Оновлення likes_count у постах
UPDATE posts SET likes_count = (SELECT COUNT(*) FROM likes WHERE likes.post_id = posts.id);

-- ===================== КОМЕНТАРІ =====================
INSERT INTO comments (id, content, author_id, post_id, created_at)
SELECT gen_random_uuid(), 'Круто! Вітаю в мережі.', (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 1), (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1 OFFSET 0), NOW() - INTERVAL '4 days'
WHERE EXISTS (SELECT 1 FROM users LIMIT 1);
INSERT INTO comments (id, content, author_id, post_id, created_at)
SELECT gen_random_uuid(), 'Тестую — у мене вже працює.', (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 2), (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1 OFFSET 2), NOW() - INTERVAL '2 days'
WHERE (SELECT COUNT(*) FROM users) >= 3;
INSERT INTO comments (id, content, author_id, post_id, created_at)
SELECT gen_random_uuid(), 'Повністю підтримую, кава рятує ранки.', (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1 OFFSET 5), NOW() - INTERVAL '1 day'
WHERE EXISTS (SELECT 1 FROM users LIMIT 1);
INSERT INTO comments (id, content, author_id, post_id, created_at)
SELECT gen_random_uuid(), 'Дякую, зараз послухаю!', (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1 OFFSET 3), NOW() - INTERVAL '3 days'
WHERE EXISTS (SELECT 1 FROM users LIMIT 1);

-- Оновлення comments_count у постах
UPDATE posts SET comments_count = (SELECT COUNT(*) FROM comments WHERE comments.post_id = posts.id);

-- ===================== ЗБЕРЕЖЕНІ ПОСТИ =====================
INSERT INTO saved_posts (id, user_id, post_id, saved_at)
SELECT gen_random_uuid(), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1 OFFSET 4), NOW() - INTERVAL '1 day'
WHERE NOT EXISTS (SELECT 1 FROM saved_posts sp WHERE sp.user_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0) AND sp.post_id = (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1 OFFSET 4));
INSERT INTO saved_posts (id, user_id, post_id, saved_at)
SELECT gen_random_uuid(), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1 OFFSET 1), NOW()
WHERE NOT EXISTS (SELECT 1 FROM saved_posts sp WHERE sp.user_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0) AND sp.post_id = (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1 OFFSET 1));
INSERT INTO saved_posts (id, user_id, post_id, saved_at)
SELECT gen_random_uuid(), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 1), (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1 OFFSET 0), NOW()
WHERE NOT EXISTS (SELECT 1 FROM saved_posts sp WHERE sp.user_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 1) AND sp.post_id = (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1 OFFSET 0));

-- Ще збережені пости для Андрейчика (user 0)
INSERT INTO saved_posts (id, user_id, post_id, saved_at)
SELECT gen_random_uuid(), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1 OFFSET 2), NOW() - INTERVAL '2 days'
WHERE NOT EXISTS (SELECT 1 FROM saved_posts sp WHERE sp.user_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0) AND sp.post_id = (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1 OFFSET 2));
INSERT INTO saved_posts (id, user_id, post_id, saved_at)
SELECT gen_random_uuid(), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1 OFFSET 3), NOW() - INTERVAL '3 days'
WHERE NOT EXISTS (SELECT 1 FROM saved_posts sp WHERE sp.user_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0) AND sp.post_id = (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1 OFFSET 3));
INSERT INTO saved_posts (id, user_id, post_id, saved_at)
SELECT gen_random_uuid(), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1 OFFSET 5), NOW() - INTERVAL '5 hours'
WHERE NOT EXISTS (SELECT 1 FROM saved_posts sp WHERE sp.user_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0) AND sp.post_id = (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1 OFFSET 5));
INSERT INTO saved_posts (id, user_id, post_id, saved_at)
SELECT gen_random_uuid(), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1 OFFSET 6), NOW() - INTERVAL '1 hour'
WHERE NOT EXISTS (SELECT 1 FROM saved_posts sp WHERE sp.user_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0) AND sp.post_id = (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1 OFFSET 6));

-- ===================== НОТИФІКАЦІЇ =====================
-- LIKE, COMMENT, FOLLOW для Андрейчика (перший юзер = recipient)
INSERT INTO notifications (id, type, recipient_id, related_entity_id, message, link, is_read, created_at)
SELECT gen_random_uuid(), 'LIKE', (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1 OFFSET 0), 'Хтось вподобав твій пост.', '/tweet/' || (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1 OFFSET 0), false, NOW() - INTERVAL '1 day'
WHERE EXISTS (SELECT 1 FROM users LIMIT 1);
INSERT INTO notifications (id, type, recipient_id, related_entity_id, message, link, is_read, created_at)
SELECT gen_random_uuid(), 'COMMENT', (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), (SELECT id FROM comments ORDER BY created_at DESC LIMIT 1), 'Новий коментар під твоїм постом.', NULL, false, NOW() - INTERVAL '4 days'
WHERE EXISTS (SELECT 1 FROM comments LIMIT 1);
INSERT INTO notifications (id, type, recipient_id, related_entity_id, message, link, is_read, created_at)
SELECT gen_random_uuid(), 'FOLLOW', (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 1), 'На тебе підписався новий користувач.', NULL, false, NOW() - INTERVAL '3 days'
WHERE (SELECT COUNT(*) FROM users) >= 2;
INSERT INTO notifications (id, type, recipient_id, related_entity_id, message, link, is_read, created_at)
SELECT gen_random_uuid(), 'LIKE', (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1 OFFSET 1), 'Хтось вподобав твій пост.', '/tweet/' || (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1 OFFSET 1), true, NOW() - INTERVAL '2 days'
WHERE EXISTS (SELECT 1 FROM users LIMIT 1);
INSERT INTO notifications (id, type, recipient_id, related_entity_id, message, link, is_read, created_at)
SELECT gen_random_uuid(), 'MESSAGE', (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), NULL, 'У тебе нове повідомлення в особистих.', NULL, false, NOW()
WHERE EXISTS (SELECT 1 FROM users LIMIT 1);

-- Ще нотифікації для Андрейчика (recipient = user 0)
INSERT INTO notifications (id, type, recipient_id, related_entity_id, message, link, is_read, created_at)
SELECT gen_random_uuid(), 'FOLLOW', (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 2), 'На тебе підписався новий користувач.', NULL, false, NOW() - INTERVAL '4 days'
WHERE (SELECT COUNT(*) FROM users) >= 3;
INSERT INTO notifications (id, type, recipient_id, related_entity_id, message, link, is_read, created_at)
SELECT gen_random_uuid(), 'LIKE', (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1 OFFSET 2), 'Хтось вподобав твій пост.', '/tweet/' || (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1 OFFSET 2), false, NOW() - INTERVAL '6 hours'
WHERE EXISTS (SELECT 1 FROM posts LIMIT 1);
INSERT INTO notifications (id, type, recipient_id, related_entity_id, message, link, is_read, created_at)
SELECT gen_random_uuid(), 'COMMENT', (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), (SELECT id FROM comments ORDER BY created_at DESC LIMIT 1 OFFSET 1), 'Новий коментар під твоїм постом.', NULL, false, NOW() - INTERVAL '2 days'
WHERE (SELECT COUNT(*) FROM comments) >= 2;
INSERT INTO notifications (id, type, recipient_id, related_entity_id, message, link, is_read, created_at)
SELECT gen_random_uuid(), 'NEW_POST', (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1 OFFSET 1), 'Користувач, на якого ви підписані, опублікував новий пост.', '/tweet/' || (SELECT id FROM posts ORDER BY created_at DESC LIMIT 1 OFFSET 1), true, NOW() - INTERVAL '4 days'
WHERE EXISTS (SELECT 1 FROM posts LIMIT 1);
INSERT INTO notifications (id, type, recipient_id, related_entity_id, message, link, is_read, created_at)
SELECT gen_random_uuid(), 'MESSAGE', (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), NULL, 'У тебе нове повідомлення в особистих.', NULL, true, NOW() - INTERVAL '1 day'
WHERE EXISTS (SELECT 1 FROM users LIMIT 1);

-- ===================== FOLLOWS (підписки між юзерами) =====================
INSERT INTO follows (id, follower_id, following_id, followed_at)
SELECT gen_random_uuid(), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 1), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), NOW() - INTERVAL '5 days'
WHERE (SELECT COUNT(*) FROM users) >= 2 AND NOT EXISTS (SELECT 1 FROM follows f WHERE f.follower_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 1) AND f.following_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0));
INSERT INTO follows (id, follower_id, following_id, followed_at)
SELECT gen_random_uuid(), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 2), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), NOW() - INTERVAL '3 days'
WHERE (SELECT COUNT(*) FROM users) >= 3 AND NOT EXISTS (SELECT 1 FROM follows f WHERE f.follower_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 2) AND f.following_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0));
INSERT INTO follows (id, follower_id, following_id, followed_at)
SELECT gen_random_uuid(), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 1), NOW() - INTERVAL '2 days'
WHERE (SELECT COUNT(*) FROM users) >= 2 AND NOT EXISTS (SELECT 1 FROM follows f WHERE f.follower_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0) AND f.following_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 1));

-- Ще фоловери Андрейчика (хто підписаний на user 0) та на кого підписаний Андрейчик
INSERT INTO follows (id, follower_id, following_id, followed_at)
SELECT gen_random_uuid(), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 3), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), NOW() - INTERVAL '6 days'
WHERE (SELECT COUNT(*) FROM users) >= 4 AND NOT EXISTS (SELECT 1 FROM follows f WHERE f.follower_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 3) AND f.following_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0));
INSERT INTO follows (id, follower_id, following_id, followed_at)
SELECT gen_random_uuid(), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 2), NOW() - INTERVAL '4 days'
WHERE (SELECT COUNT(*) FROM users) >= 3 AND NOT EXISTS (SELECT 1 FROM follows f WHERE f.follower_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0) AND f.following_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 2));
INSERT INTO follows (id, follower_id, following_id, followed_at)
SELECT gen_random_uuid(), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 3), NOW() - INTERVAL '1 day'
WHERE (SELECT COUNT(*) FROM users) >= 4 AND NOT EXISTS (SELECT 1 FROM follows f WHERE f.follower_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0) AND f.following_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 3));

-- ===================== ЧАТИ (листування Андрейчик ↔ юзер 2 та Андрейчик ↔ юзер 3) =====================
-- Без DO-блоків (сумісно з EXPLAIN та іншими обмеженнями клієнта).

-- Тред 1 (старіший: 2 дні тому). Створюємо тільки якщо ще немає тредів.
INSERT INTO chat_threads (id, created_at, updated_at)
SELECT gen_random_uuid(), NOW() - INTERVAL '2 days', NOW()
WHERE (SELECT COUNT(*) FROM users) >= 2 AND (SELECT COUNT(*) FROM chat_threads) = 0;

INSERT INTO chat_participants (thread_id, user_id)
SELECT (SELECT id FROM chat_threads ORDER BY created_at ASC LIMIT 1), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0)
WHERE (SELECT COUNT(*) FROM users) >= 2 AND NOT EXISTS (SELECT 1 FROM chat_participants cp WHERE cp.thread_id = (SELECT id FROM chat_threads ORDER BY created_at ASC LIMIT 1) AND cp.user_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0))
UNION ALL
SELECT (SELECT id FROM chat_threads ORDER BY created_at ASC LIMIT 1), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 1)
WHERE (SELECT COUNT(*) FROM users) >= 2 AND NOT EXISTS (SELECT 1 FROM chat_participants cp WHERE cp.thread_id = (SELECT id FROM chat_threads ORDER BY created_at ASC LIMIT 1) AND cp.user_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 1));

INSERT INTO chat_messages (id, thread_id, sender_id, content, message_type, created_at)
SELECT gen_random_uuid(), (SELECT id FROM chat_threads ORDER BY created_at ASC LIMIT 1), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), 'Привіт! Я Андрейчик.', 'TEXT', NOW() - INTERVAL '2 days'
WHERE (SELECT COUNT(*) FROM users) >= 2;
INSERT INTO chat_messages (id, thread_id, sender_id, content, message_type, created_at)
SELECT gen_random_uuid(), (SELECT id FROM chat_threads ORDER BY created_at ASC LIMIT 1), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 1), 'Привіт! Радий познайомитись.', 'TEXT', NOW() - INTERVAL '2 days' + INTERVAL '5 minutes'
WHERE (SELECT COUNT(*) FROM users) >= 2;
INSERT INTO chat_messages (id, thread_id, sender_id, content, message_type, created_at)
SELECT gen_random_uuid(), (SELECT id FROM chat_threads ORDER BY created_at ASC LIMIT 1), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), 'Як справи з проєктом?', 'TEXT', NOW() - INTERVAL '1 day'
WHERE (SELECT COUNT(*) FROM users) >= 2;
INSERT INTO chat_messages (id, thread_id, sender_id, content, message_type, created_at)
SELECT gen_random_uuid(), (SELECT id FROM chat_threads ORDER BY created_at ASC LIMIT 1), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 1), 'Все ок, деплой на Heroku пройшов.', 'TEXT', NOW() - INTERVAL '1 day' + INTERVAL '10 minutes'
WHERE (SELECT COUNT(*) FROM users) >= 2;
INSERT INTO chat_messages (id, thread_id, sender_id, content, message_type, created_at)
SELECT gen_random_uuid(), (SELECT id FROM chat_threads ORDER BY created_at ASC LIMIT 1), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), 'Супер! Тоді до зв''язку.', 'TEXT', NOW() - INTERVAL '12 hours'
WHERE (SELECT COUNT(*) FROM users) >= 2;

INSERT INTO chat_read_status (id, thread_id, user_id, last_read_message_id, read_at)
SELECT gen_random_uuid(), t.id, u.id, (SELECT id FROM chat_messages WHERE thread_id = t.id ORDER BY created_at DESC LIMIT 1), NOW() - INTERVAL '12 hours'
FROM (SELECT id FROM chat_threads ORDER BY created_at ASC LIMIT 1) t
CROSS JOIN (SELECT id FROM users ORDER BY created_at DESC LIMIT 2) u
WHERE NOT EXISTS (SELECT 1 FROM chat_read_status cr WHERE cr.thread_id = t.id AND cr.user_id = u.id);

-- Тред 2 (новіший: 1 день тому), юзер 1 + юзер 3. Створюємо тільки якщо вже є рівно один тред.
INSERT INTO chat_threads (id, created_at, updated_at)
SELECT gen_random_uuid(), NOW() - INTERVAL '1 day', NOW()
WHERE (SELECT COUNT(*) FROM users) >= 3 AND (SELECT COUNT(*) FROM chat_threads) = 1;

INSERT INTO chat_participants (thread_id, user_id)
SELECT (SELECT id FROM chat_threads ORDER BY created_at ASC LIMIT 1 OFFSET 1), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0)
WHERE (SELECT COUNT(*) FROM users) >= 3 AND NOT EXISTS (SELECT 1 FROM chat_participants cp WHERE cp.thread_id = (SELECT id FROM chat_threads ORDER BY created_at ASC LIMIT 1 OFFSET 1) AND cp.user_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0))
UNION ALL
SELECT (SELECT id FROM chat_threads ORDER BY created_at ASC LIMIT 1 OFFSET 1), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 2)
WHERE (SELECT COUNT(*) FROM users) >= 3 AND NOT EXISTS (SELECT 1 FROM chat_participants cp WHERE cp.thread_id = (SELECT id FROM chat_threads ORDER BY created_at ASC LIMIT 1 OFFSET 1) AND cp.user_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 2));

INSERT INTO chat_messages (id, thread_id, sender_id, content, message_type, created_at)
SELECT gen_random_uuid(), (SELECT id FROM chat_threads ORDER BY created_at ASC LIMIT 1 OFFSET 1), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 2), 'Привіт, Андрейчик! Чув про твій клон.', 'TEXT', NOW() - INTERVAL '1 day'
WHERE (SELECT COUNT(*) FROM users) >= 3;
INSERT INTO chat_messages (id, thread_id, sender_id, content, message_type, created_at)
SELECT gen_random_uuid(), (SELECT id FROM chat_threads ORDER BY created_at ASC LIMIT 1 OFFSET 1), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), 'Так, це X Clone на Spring + React.', 'TEXT', NOW() - INTERVAL '1 day' + INTERVAL '3 minutes'
WHERE (SELECT COUNT(*) FROM users) >= 3;
INSERT INTO chat_messages (id, thread_id, sender_id, content, message_type, created_at)
SELECT gen_random_uuid(), (SELECT id FROM chat_threads ORDER BY created_at ASC LIMIT 1 OFFSET 1), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 2), 'Круто. Google Login вже працює?', 'TEXT', NOW() - INTERVAL '20 hours'
WHERE (SELECT COUNT(*) FROM users) >= 3;
INSERT INTO chat_messages (id, thread_id, sender_id, content, message_type, created_at)
SELECT gen_random_uuid(), (SELECT id FROM chat_threads ORDER BY created_at ASC LIMIT 1 OFFSET 1), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), 'Так, щойно задеплоїв фікс.', 'TEXT', NOW() - INTERVAL '19 hours'
WHERE (SELECT COUNT(*) FROM users) >= 3;

INSERT INTO chat_read_status (id, thread_id, user_id, last_read_message_id, read_at)
SELECT gen_random_uuid(), (SELECT id FROM chat_threads ORDER BY created_at ASC LIMIT 1 OFFSET 1), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0), (SELECT id FROM chat_messages WHERE thread_id = (SELECT id FROM chat_threads ORDER BY created_at ASC LIMIT 1 OFFSET 1) ORDER BY created_at DESC LIMIT 1), NOW()
WHERE (SELECT COUNT(*) FROM users) >= 3 AND NOT EXISTS (SELECT 1 FROM chat_read_status cr WHERE cr.thread_id = (SELECT id FROM chat_threads ORDER BY created_at ASC LIMIT 1 OFFSET 1) AND cr.user_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 0));
INSERT INTO chat_read_status (id, thread_id, user_id, last_read_message_id, read_at)
SELECT gen_random_uuid(), (SELECT id FROM chat_threads ORDER BY created_at ASC LIMIT 1 OFFSET 1), (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 2), (SELECT id FROM chat_messages WHERE thread_id = (SELECT id FROM chat_threads ORDER BY created_at ASC LIMIT 1 OFFSET 1) ORDER BY created_at DESC LIMIT 1), NOW()
WHERE (SELECT COUNT(*) FROM users) >= 3 AND NOT EXISTS (SELECT 1 FROM chat_read_status cr WHERE cr.thread_id = (SELECT id FROM chat_threads ORDER BY created_at ASC LIMIT 1 OFFSET 1) AND cr.user_id = (SELECT id FROM users ORDER BY created_at DESC LIMIT 1 OFFSET 2));
