import {loadEnvFile} from 'node:process';

// Environment variables take priority, then .env.local, then .env.
for (const path of ['.env.local', '.env']) {
  try {
    loadEnvFile(path);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}
