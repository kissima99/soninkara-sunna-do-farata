import { defineHandler } from "nitro";
import { sql } from "../../utils/db";

export default defineHandler(async () => {
  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      first_name VARCHAR(100) NOT NULL,
      last_name VARCHAR(100) NOT NULL,
      gender VARCHAR(20) NOT NULL CHECK (gender IN ('homme', 'femme')),
      age INTEGER NOT NULL CHECK (age >= 18 AND age <= 99),
      phone VARCHAR(50),
      whatsapp VARCHAR(50),
      country VARCHAR(100) NOT NULL,
      city VARCHAR(100) NOT NULL,
      origin_region VARCHAR(100),
      marital_status VARCHAR(50) NOT NULL,
      education_level VARCHAR(100),
      profession VARCHAR(150),
      religious_practice VARCHAR(100),
      bio TEXT,
      photo_url VARCHAR(500),
      photo_blurred BOOLEAN DEFAULT false,
      is_verified BOOLEAN DEFAULT false,
      is_online BOOLEAN DEFAULT false,
      last_seen TIMESTAMP DEFAULT NOW(),
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS conversations (
      id SERIAL PRIMARY KEY,
      user1_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      user2_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW(),
      UNIQUE(user1_id, user2_id)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS messages (
      id SERIAL PRIMARY KEY,
      conversation_id INTEGER NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
      sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      content TEXT NOT NULL,
      is_read BOOLEAN DEFAULT false,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `;

  await sql`CREATE INDEX IF NOT EXISTS idx_users_gender ON users(gender)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_users_country ON users(country)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_users_age ON users(age)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_conversations_users ON conversations(user1_id, user2_id)`;

  return { message: "Base de données initialisée avec succès" };
});
