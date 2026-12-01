// Start page for each role
export const homePathFor = (user) => (user?.role === 'admin' ? '/admin' : '/dashboard')
