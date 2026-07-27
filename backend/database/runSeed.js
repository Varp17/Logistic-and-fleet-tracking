const fs = require('fs');
const path = require('path');
const pool = require('../config/db');

async function runSeed() {
  try {
    console.log('⏳ Seeding database...');
    const seedPath = path.join(__dirname, 'seed.sql');
    const seedSql = fs.readFileSync(seedPath, 'utf8');

    // Split SQL by semicolon, filtering out empty queries
    // Handling possible multi-line comments and clean splits
    const queries = seedSql
      .split(/;\s*$/m)
      .map(q => q.trim())
      .filter(q => q.length > 0 && !q.startsWith('--'));

    for (let query of queries) {
      if (query.toUpperCase().startsWith('USE ')) {
        continue; // Handled by pool connection config
      }
      await pool.query(query);
    }

    console.log('✅ Database seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error seeding database:', err);
    process.exit(1);
  }
}

runSeed();
