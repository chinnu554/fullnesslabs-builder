import env from '../config/environment.js';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { seedDefaultTemplates } from '../modules/templates/templates.service.js';

async function runSeed() {
  try {
    await connectDatabase(env.MONGODB_URI, env.MONGODB_DATABASE_NAME);
    const templates = await seedDefaultTemplates();
    console.log(
      `Seeded ${templates.length} active templates:`,
      templates.map((t) => t.slug).join(', ')
    );
    await disconnectDatabase();
    process.exit(0);
  } catch (error) {
    console.error('Failed to seed templates:', error);
    await disconnectDatabase();
    process.exit(1);
  }
}

runSeed();
