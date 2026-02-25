# FRIENDS — X (Twitter) Clone

A social network in the style of X (Twitter): post feed, profiles, messages, bookmarks, and Google authentication.

## Tech Stack

### Frontend
- React, TypeScript, Vite
- TanStack Query (React Query), React Router DOM
- TailwindCSS

### Backend
- **Runtime & build:** Java 21, Maven
- **Framework:** Spring Boot 3.3
- **Web:** Spring MVC (REST controllers)
- **Security:** Spring Security, Spring Security OAuth2 Client (Google authentication)
- **Auth:** JWT (jjwt), custom JWT filter and OAuth2 success handlers
- **Persistence:** Spring Data JPA, Spring JDBC, Hibernate
- **Validation:** Spring Boot Starter Validation (Jakarta Bean Validation)
- **Realtime:** Spring WebSocket (chat)
- **API docs:** SpringDoc OpenAPI (Swagger UI)
- **Mapping:** ModelMapper
- **JSON:** Jackson
- **Utilities:** Lombok, dotenv-java (env config)
- **External services:** Cloudinary (media uploads), Firebase Admin SDK
- **Testing:** JUnit, Mockito, Spring Security Test, Spring Boot Test

### Database
- PostgreSQL
- Flyway (migrations)

### Deployment
- Heroku (Node.js buildpack for frontend build, Java buildpack for backend)

## Features

- **Home feed** — “For You” and “Following” tabs, posts with author avatars and names
- **Explore** — search and browse user profiles
- **Profile** — your own posts and other users’ posts (Tweets, Replies, Liked, Media), delete your own posts
- **Messages** — chats with avatar and nickname of the conversation partner
- **Bookmarks** — saved posts
- **Notifications** — updates and interactions
- **Authentication** — sign in with Google or temporary account
- **Themes** — dark theme UI

## Screenshots

### Home Feed
Post feed with “For You” and “Following” tabs, “You might like” and “What’s Happening?” sections.

![Home Feed](docs/screenshots/01-home-feed.png)

### Explore
Search and user list with avatars and names.

![Explore](docs/screenshots/02-explore.png)

### Your Profile
Current user’s profile with posts, Tweets / Replies / Liked / Media tabs, and “Edit Profile” button.

![Your Profile](docs/screenshots/03-profile-own.png)

### Another User’s Profile
View a profile with “Message” and “Follow” buttons.

![User Profile](docs/screenshots/04-profile-other.png)

### Messages
Chat list with avatars and nicknames of conversation partners, real-time chat.

![Messages](docs/screenshots/05-messages.png)

### Bookmarks
Feed of saved posts.

![Bookmarks](docs/screenshots/06-bookmarks.png)

### Sign Up
Sign in with Google or temporary account.

![Sign Up](docs/screenshots/07-signup.png)

### Google Account Selection
Google account picker for sign-in.

![Choose Account](docs/screenshots/08-choose-account.png)

## Running Locally

### Prerequisites
- JDK 21, Maven 3.x, Node.js 18+, npm

### Backend
```bash
cd backend
mvn spring-boot:run
```
(Requires a configured PostgreSQL database and environment variables in `application.yml`.)

### Frontend (development)
```bash
cd frontend
npm ci
npm run dev
```

### Production build
From the project root:
```bash
npm run build
```
Builds the frontend and copies it to `backend/src/main/resources/static/`. Then run the backend — Spring Boot serves the static assets.

## Deploy to Heroku

```bash
git push heroku main
```

Uses buildpacks: Node.js (frontend build) and Java (Spring Boot). `Procfile`: `web: java -jar backend/target/Step_project_beck_spring-0.0.1-SNAPSHOT.jar`.

## Project Structure

```
FRIENDS/
├── backend/          # Spring Boot API
├── frontend/         # React SPA
├── docs/
│   └── screenshots/  # Screenshots for README
├── package.json      # Root build (frontend → static)
├── pom.xml           # Maven reactor (backend)
└── Procfile          # Heroku
```

## License

Private educational project.
