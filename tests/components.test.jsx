import { render, screen, waitFor } from '@testing-library/react'
import Users from '../src/components/Users.jsx'
import Posts from '../src/components/Posts.jsx'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const seededUsers = [
  { id: 1, name: 'Alice Chen', email: 'alice@example.com' },
  { id: 2, name: 'Bob Martinez', email: 'bob@example.com' },
  { id: 3, name: 'Carol Smith', email: 'carol@example.com' },
]

const seededPosts = [
  { id: 1, title: 'Getting Started with Node', body: 'Node.js makes server-side JS a breeze.', userId: 1 },
  { id: 2, title: 'Why I Love REST APIs', body: 'REST is simple, stateless, and scalable.', userId: 1 },
  { id: 3, title: 'CSS Grid vs Flexbox', body: 'Both are powerful — pick the right tool.', userId: 2 },
  { id: 4, title: 'Intro to React Hooks', body: 'useState and useEffect changed everything.', userId: 3 },
]

/** Build a minimal fetch mock that responds based on the URL. */
function makeFetchMock(responseMap) {
  return vi.fn((url) => {
    const entry = responseMap[url]
    if (!entry) {
      return Promise.resolve({
        ok: false,
        status: 404,
        json: async () => ({ error: 'Not found' }),
      })
    }
    return Promise.resolve({
      ok: true,
      status: 200,
      json: async () => entry,
    })
  })
}

// ---------------------------------------------------------------------------
// Users component
// ---------------------------------------------------------------------------

describe('Users component', () => {
  beforeEach(() => {
    global.fetch = makeFetchMock({
      '/api/users': seededUsers,
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders a seeded user name after the mocked load', async () => {
    render(<Users />)
    // The component renders each user as "#{id} {name}"
    const alice = await screen.findByText(/#1 Alice Chen/)
    expect(alice).toBeTruthy()
  })

  it('renders all three seeded users', async () => {
    render(<Users />)
    await screen.findByText(/#1 Alice Chen/)
    expect(screen.getByText(/#2 Bob Martinez/)).toBeTruthy()
    expect(screen.getByText(/#3 Carol Smith/)).toBeTruthy()
  })

  it('renders the create form with Name and Email inputs', async () => {
    render(<Users />)
    // Wait for the async load to settle so the form is in its resting state
    await screen.findByText(/#1 Alice Chen/)

    const nameInput = screen.getByPlaceholderText('Name')
    const emailInput = screen.getByPlaceholderText('Email')
    expect(nameInput).toBeTruthy()
    expect(emailInput).toBeTruthy()
  })

  it('renders the Add User submit button', async () => {
    render(<Users />)
    await screen.findByText(/#1 Alice Chen/)
    expect(screen.getByRole('button', { name: /add user/i })).toBeTruthy()
  })
})

// ---------------------------------------------------------------------------
// Posts component
// ---------------------------------------------------------------------------

describe('Posts component', () => {
  beforeEach(() => {
    // Posts.load() calls Promise.all([listPosts(), listUsers()])
    // Both go through fetch with their respective paths.
    global.fetch = makeFetchMock({
      '/api/posts': seededPosts,
      '/api/users': seededUsers,
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders a seeded post title after the mocked load', async () => {
    render(<Posts />)
    // Component renders each post as "#{id} {title}"
    const post = await screen.findByText(/#1 Getting Started with Node/)
    expect(post).toBeTruthy()
  })

  it('renders all four seeded post titles', async () => {
    render(<Posts />)
    await screen.findByText(/#1 Getting Started with Node/)
    expect(screen.getByText(/#2 Why I Love REST APIs/)).toBeTruthy()
    expect(screen.getByText(/#3 CSS Grid vs Flexbox/)).toBeTruthy()
    expect(screen.getByText(/#4 Intro to React Hooks/)).toBeTruthy()
  })

  it('renders the author name derived from users list', async () => {
    render(<Posts />)
    await screen.findByText(/#1 Getting Started with Node/)
    // PostCard renders: "by {author.name}"
    const byLine = screen.getAllByText(/by Alice Chen/)
    expect(byLine.length).toBeGreaterThan(0)
  })

  it('renders the author select in the create form', async () => {
    render(<Posts />)
    await screen.findByText(/#1 Getting Started with Node/)
    // The create form contains a <select> populated with user names as options
    const select = screen.getByRole('combobox')
    expect(select).toBeTruthy()
    // The select should have options for each user
    const options = screen.getAllByRole('option')
    const optionTexts = options.map(o => o.textContent)
    expect(optionTexts).toContain('Alice Chen')
  })

  it('renders the Add Post submit button', async () => {
    render(<Posts />)
    await screen.findByText(/#1 Getting Started with Node/)
    expect(screen.getByRole('button', { name: /add post/i })).toBeTruthy()
  })

  it('renders the Title and body inputs in the create form', async () => {
    render(<Posts />)
    await screen.findByText(/#1 Getting Started with Node/)
    expect(screen.getByPlaceholderText('Title')).toBeTruthy()
    expect(screen.getByPlaceholderText('Post body…')).toBeTruthy()
  })
})
