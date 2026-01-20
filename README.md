# Karvo Backend

NestJS backend for the Karvo e-commerce platform.

## 🛠 Setup

1.  **Install dependencies**
    ```bash
    npm install
    ```

2.  **Environment**
    Copy `.env.example` to `.env` and configure your variables (Database, Redis, etc.).
    ```bash
    cp .env.example .env
    ```

3.  **Database**
    Run migrations to set up the schema.
    ```bash
    npm run migration:run
    ```

4.  **Seed Data** (Optional)
    Populate the database with initial data.
    ```bash
    npm run seed
    ```

## 🚀 Running the App

-   **Development**
    ```bash
    npm run dev
    ```

-   **Production**
    ```bash
    npm run build
    npm run start:prod
    ```

## 🧪 Testing

```bash
npm run test        # Unit tests
npm run test:e2e    # E2E tests
```
