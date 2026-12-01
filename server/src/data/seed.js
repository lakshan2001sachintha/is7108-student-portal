import { seed } from './store.js'

// Usage: npm run seed  -> resets all data to the original sample data
seed({ reset: true })
console.log('Database reset to sample data.')
