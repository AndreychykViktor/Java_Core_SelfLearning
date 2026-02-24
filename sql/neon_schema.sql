
CREATE EXTENSION IF NOT EXISTS "pgcrypto";


CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name      VARCHAR(50) NOT NULL,
    last_name       VARCHAR(50) NOT NULL,
    nick_name       VARCHAR(20) UNIQUE,
    email           VARCHAR(100) NOT NULL UNIQUE,
    firebase_uid    VARCHAR UNIQUE,
    avatar_url      VARCHAR,
    about_me        VARCHAR(160),
    created_at      TIMESTAMP,
    updated_at      TIMESTAMP
);

CREATE TABLE posts (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content           VARCHAR(280) NOT NULL,
    image_url         VARCHAR,
    author_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reposted_post_id  UUID,
    quoted_post_id    UUID,
    reply_to_post_id  UUID,
    likes_count       INT NOT NULL DEFAULT 0,
    comments_count    INT NOT NULL DEFAULT 0,
    reposts_count     INT NOT NULL DEFAULT 0,
    quotes_count      INT NOT NULL DEFAULT 0,
    created_at        TIMESTAMP
);

ALTER TABLE posts
    ADD CONSTRAINT fk_posts_reposted FOREIGN KEY (reposted_post_id) REFERENCES posts(id) ON DELETE SET NULL;
ALTER TABLE posts
    ADD CONSTRAINT fk_posts_quoted FOREIGN KEY (quoted_post_id) REFERENCES posts(id) ON DELETE SET NULL;
ALTER TABLE posts
    ADD CONSTRAINT fk_posts_reply_to FOREIGN KEY (reply_to_post_id) REFERENCES posts(id) ON DELETE SET NULL;


CREATE TABLE comments (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content    VARCHAR(500) NOT NULL,
    author_id  UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    post_id    UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    created_at TIMESTAMP
);

CREATE INDEX idx_comments_post_created ON comments(post_id, created_at DESC);
CREATE INDEX idx_comments_author ON comments(author_id);

CREATE TABLE likes (
    id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    post_id   UUID NOT NULL UNIQUE REFERENCES posts(id) ON DELETE CASCADE,
    liked_at  TIMESTAMP
);

CREATE INDEX idx_likes_user ON likes(user_id);
CREATE INDEX idx_likes_post ON likes(post_id);

CREATE TABLE follows (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    follower_id  UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    following_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    followed_at  TIMESTAMP,
    CONSTRAINT unique_follow UNIQUE (follower_id, following_id)
);

CREATE INDEX idx_follows_follower ON follows(follower_id);
CREATE INDEX idx_follows_following ON follows(following_id);


CREATE TABLE saved_posts (
    id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    post_id   UUID NOT NULL UNIQUE REFERENCES posts(id) ON DELETE CASCADE,
    saved_at  TIMESTAMP
);

CREATE INDEX idx_saved_posts_user ON saved_posts(user_id);


CREATE TABLE notifications (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type               VARCHAR(20) NOT NULL,
    recipient_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    related_entity_id  UUID,
    message            VARCHAR(200),
    link               VARCHAR(500),
    is_read            BOOLEAN NOT NULL DEFAULT FALSE,
    created_at         TIMESTAMP
);

CREATE INDEX idx_notifications_recipient ON notifications(recipient_id);
CREATE INDEX idx_notifications_created ON notifications(created_at DESC);


CREATE TABLE notification_subscriptions (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subscriber_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    target_user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    notify_on_all_posts  BOOLEAN NOT NULL DEFAULT TRUE,
    subscribed_at        TIMESTAMP,
    CONSTRAINT unique_notification_sub UNIQUE (subscriber_id, target_user_id)
);

CREATE INDEX idx_notif_subs_subscriber ON notification_subscriptions(subscriber_id);
CREATE INDEX idx_notif_subs_target ON notification_subscriptions(target_user_id);


CREATE TABLE chat_threads (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);


CREATE TABLE chat_participants (
    thread_id  UUID NOT NULL REFERENCES chat_threads(id) ON DELETE CASCADE,
    user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    PRIMARY KEY (thread_id, user_id),
    CONSTRAINT unique_chat_participant UNIQUE (thread_id, user_id)
);

CREATE INDEX idx_chat_participants_user ON chat_participants(user_id);


CREATE TABLE chat_messages (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    thread_id    UUID NOT NULL REFERENCES chat_threads(id) ON DELETE CASCADE,
    sender_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content      TEXT,
    message_type VARCHAR(32),
    created_at   TIMESTAMP
);

CREATE INDEX idx_chat_messages_thread ON chat_messages(thread_id);
CREATE INDEX idx_chat_messages_created ON chat_messages(thread_id, created_at DESC);


CREATE TABLE chat_read_status (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    thread_id             UUID NOT NULL REFERENCES chat_threads(id) ON DELETE CASCADE,
    user_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    last_read_message_id  UUID NOT NULL REFERENCES chat_messages(id) ON DELETE CASCADE,
    read_at               TIMESTAMP,
    CONSTRAINT unique_read_status UNIQUE (thread_id, user_id)
);

CREATE INDEX idx_chat_read_status_thread_user ON chat_read_status(thread_id, user_id);


