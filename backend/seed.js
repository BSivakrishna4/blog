const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

const schemaPath = path.join(__dirname, 'schema.sql');

async function seed() {
  console.log('🌱 Starting database seeding process...');

  // Create temporary connection to MySQL without database specified (in case DB doesn't exist yet)
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true
  });

  try {
    // 1. Read schema.sql and execute
    if (!fs.existsSync(schemaPath)) {
      throw new Error(`schema.sql not found at ${schemaPath}`);
    }
    
    console.log('⚡ Reading schema.sql...');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    
    console.log('⚡ Executing schema queries...');
    await connection.query(schemaSql);
    console.log('✅ Database and tables created successfully.');
    
    // Release and connect specifically to the newly created database
    await connection.end();
    
    const db = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'blogsphere_db'
    });
    
    // Clean old data to allow fresh seed
    console.log('🧹 Cleaning old data...');
    await db.query('SET FOREIGN_KEY_CHECKS = 0');
    await db.query('TRUNCATE TABLE `post_likes`');
    await db.query('TRUNCATE TABLE `comments`');
    await db.query('TRUNCATE TABLE `posts`');
    await db.query('TRUNCATE TABLE `categories`');
    await db.query('TRUNCATE TABLE `users`');
    await db.query('SET FOREIGN_KEY_CHECKS = 1');
    
    // 2. Hash passwords
    console.log('🔐 Hashing default passwords...');
    const adminPassword = await bcrypt.hash('admin123', 10);
    const userPassword = await bcrypt.hash('password123', 10);
    
    // 3. Insert mock Users
    console.log('👤 Inserting mock users...');
    const [userResult] = await db.query(
      `INSERT INTO users (name, email, password, role, avatar) VALUES 
      (?, ?, ?, ?, ?),
      (?, ?, ?, ?, ?)`,
      [
        'BlogSphere Admin', 'admin@blogsphere.com', adminPassword, 'admin', 'https://api.dicebear.com/7.x/bottts/svg?seed=admin',
        'Siva Krishna', 'siva@blogsphere.com', userPassword, 'user', 'https://api.dicebear.com/7.x/avataaars/svg?seed=siva'
      ]
    );
    
    const adminId = userResult.insertId;
    const userId = adminId + 1;
    
    // 4. Insert Categories
    console.log('🏷️ Inserting default categories...');
    const categories = [
      ['Technology', 'technology'],
      ['Design', 'design'],
      ['Lifestyle', 'lifestyle'],
      ['Business', 'business'],
      ['Health & Fitness', 'health-fitness']
    ];
    
    const categoryIds = [];
    for (const [name, slug] of categories) {
      const [catResult] = await db.query(
        'INSERT INTO categories (name, slug) VALUES (?, ?)',
        [name, slug]
      );
      categoryIds.push(catResult.insertId);
    }
    
    // 5. Insert Posts
    console.log('📝 Inserting sample blog posts...');
    const posts = [
      {
        title: 'The Future of Web Development in 2026',
        content: `Web development is changing rapidly, driven by breakthrough advancements in browser capabilities, compiler tools, and generative AI. In 2026, we are witnessing a significant convergence of client-side frameworks and backend environments. Let's break down the key trends shaping our industry today.

### 1. Edge-Native Architectures
Serverless at the edge is no longer a luxury; it is the default. Modern architectures render and serve content globally in single-digit milliseconds, eliminating traditional cold starts.

### 2. High-Performance Tooling
Rust, Go, and Zig have completely taken over development tooling. Bundling, compilation, and linting now take microseconds instead of minutes, providing a magical, instantaneous developer experience.

### 3. AI-Driven Pair Programming
Generative coding agents act as proactive collaborators. They draft boilerplate, write database migrations, maintain code-base consistency, and verify software resilience.

This article details how developers can prepare for this exciting new paradigm by mastering solid software engineering fundamentals.`,
        thumbnail: null, // Placeholder or null, handled cleanly by UI
        category_id: categoryIds[0], // Technology
        author_id: adminId,
        likes_count: 5
      },
      {
        title: '10 Essential Rules for Exceptional UI Design',
        content: `Creating interfaces that truly delight users is a blend of art, cognitive science, and structured engineering. Beautiful visual systems invite interaction, build trust, and keep users engaged.

Here are ten rules you should implement on every digital canvas:

1. **Leverage HSL Color Systems**: Don't rely on raw HEX values. HSL gives you direct mathematical control over saturation and lightness to build cohesive color schemes.
2. **Prioritize Typography Scales**: Establish visual hierarchy using contrasting font weights and sizes.
3. **Embrace Generous Whitespace**: Let your elements breathe. Whitespace focuses the user's attention.
4. **Use Subtlety in Shadows**: Soft, layered box shadows replicate physical materials. Avoid harsh, solid borders.
5. **Micro-animations over Static Visuals**: Small animated responses during hover or clicks make an app feel alive.
6. **Eliminate Placeholders**: Design with realistic images and titles to validate layout authenticity.

By applying these principles, you will elevate your designs from standard products to premium digital experiences.`,
        thumbnail: null,
        category_id: categoryIds[1], // Design
        author_id: userId,
        likes_count: 3
      },
      {
        title: 'How to Build a Mindful Work Routine',
        content: `In an era of notifications, messaging platforms, and remote work, maintaining deep focus has become a primary challenge. Developing a mindful work routine is key to sustaining high performance without burning out.

### Start with Silent Mornings
Refrain from looking at emails or social feeds for the first 45 minutes of the day. Utilize this window to journal, review priorities, or plan key outcomes.

### The Power of Pomodoro
Break your day into focus sprints. Work with complete dedication for 25 minutes, followed by a mandatory 5-minute offline stretch.

### Dynamic Unplugging
Establish clear end-of-day boundaries. Close work tabs, disable notifications, and transition fully to family or creative leisure to recharge your nervous system.`,
        thumbnail: null,
        category_id: categoryIds[2], // Lifestyle
        author_id: userId,
        likes_count: 2
      }
    ];
    
    const postIds = [];
    for (const post of posts) {
      const [postResult] = await db.query(
        'INSERT INTO posts (title, content, thumbnail, category_id, author_id, likes_count) VALUES (?, ?, ?, ?, ?, ?)',
        [post.title, post.content, post.thumbnail, post.category_id, post.author_id, post.likes_count]
      );
      postIds.push(postResult.insertId);
    }
    
    // 6. Insert Comments
    console.log('💬 Inserting sample comments...');
    const comments = [
      [postIds[0], userId, 'This is an outstanding write-up! The insight about Rust-based tooling matches exactly what I feel during dev.'],
      [postIds[0], adminId, 'Thank you Siva! Highly appreciate the feedback. It is indeed a revolutionary period for engineers.'],
      [postIds[1], adminId, 'The rules about dynamic HSL styling are spot on. I love modern glassmorphic designs!']
    ];
    
    for (const [postId, authId, content] of comments) {
      await db.query(
        'INSERT INTO comments (post_id, author_id, content) VALUES (?, ?, ?)',
        [postId, authId, content]
      );
    }

    // 7. Insert Likes
    console.log('❤️ Inserting sample likes...');
    await db.query('INSERT INTO post_likes (post_id, user_id) VALUES (?, ?), (?, ?)', [postIds[0], userId, postIds[1], adminId]);

    console.log('🎉 Database seeding completed successfully!');
    await db.end();
  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await connection.end();
  }
}

seed();
