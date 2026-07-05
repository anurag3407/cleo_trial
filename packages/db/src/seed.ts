import { dbAdmin } from './client';
import * as schema from './schema/index';

async function main() {
  console.log('Seeding...');
  // Seed basic data here
  console.log('Done');
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
