const { initDb } = require('../src/db');

async function migrate() {
  console.log('Running migrations...');
  await initDb();
  console.log('Migrations complete.');
}

migrate().catch(err => {
  console.error('Migration error:', err);
  process.exit(1);
});
