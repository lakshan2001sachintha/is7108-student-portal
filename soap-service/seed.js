import { seed } from './store.js'

// Usage: npm run seed  -> resets books and reservations to the sample data
seed({ reset: true })
console.log('Library data reset to sample data.')
