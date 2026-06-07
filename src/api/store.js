export const users = [
  { id: 1, name: 'Alice Chen', email: 'alice@example.com' },
  { id: 2, name: 'Bob Martinez', email: 'bob@example.com' },
  { id: 3, name: 'Carol Smith', email: 'carol@example.com' },
]

export const posts = [
  { id: 1, title: 'Getting Started with Node', body: 'Node.js makes server-side JS a breeze.', userId: 1 },
  { id: 2, title: 'Why I Love REST APIs', body: 'REST is simple, stateless, and scalable.', userId: 1 },
  { id: 3, title: 'CSS Grid vs Flexbox', body: 'Both are powerful — pick the right tool.', userId: 2 },
  { id: 4, title: 'Intro to React Hooks', body: 'useState and useEffect changed everything.', userId: 3 },
]

export function nextId(collection) {
  if (collection.length === 0) return 1
  return Math.max(...collection.map(item => item.id)) + 1
}
