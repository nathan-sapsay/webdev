

const express = require('express');           
const path = require('path');                    // Node path helper 
const app = express();

const PORT = process.env.PORT || 3000;      

// --------------------------
// In-memory storage (model)
// --------------------------

const posts = [];
let nextId = 1;

//find index by id (string-safe)
function findIndexById(id) {
  return posts.findIndex(p => String(p.id) === String(id));
}

// --------------------------
// App configuration
// --------------------------
app.set('view engine', 'ejs');                   // use EJS templates
app.set('views', path.join(__dirname, 'views')); 
app.use(express.urlencoded({ extended: false })); 
app.use(express.static(path.join(__dirname, 'public'))); 


//redirect to posts listing
app.get('/', (req, res) => {
  return res.redirect('/posts');
});

// show all posts
app.get('/posts', (req, res) => {
  const list = posts.slice().reverse();
  res.render('index', { posts: list });
});

// create new post
app.get('/posts/new', (req, res) => {
  res.render('new');
});

// CREATE: create a post from form data
app.post('/posts', (req, res) => {
  const { title, description, author } = req.body;
  
  if (!title || String(title).trim() === '') {
    return res.status(400).send('Title required');
  }
  const post = {
    id: nextId++,                          
    title: String(title).trim(),
    description: String(description || '').trim(),
    author: String(author || '').trim()
  };
  posts.push(post);
  res.redirect('/posts');
});

// EDIT form
app.get('/posts/:id/edit', (req, res) => {
  const id = req.params.id;
  const idx = findIndexById(id);
  if (idx === -1) return res.status(404).send('Not found');
  const post = posts[idx];
  res.render('edit', { post });
});

// update post
app.post('/posts/:id', (req, res) => {
  const id = req.params.id;
  const idx = findIndexById(id);
  if (idx === -1) return res.status(404).send('Not found');

  const { title, description, author } = req.body;
  if (!title || String(title).trim() === '') {
    return res.status(400).send('Title required');
  }

  // update fields
  posts[idx] = {
    ...posts[idx],
    title: String(title).trim(),
    description: String(description || '').trim(),
    author: String(author || '').trim()
  };

  res.redirect('/posts');
});

// remove post
app.post('/posts/:id/delete', (req, res) => {
  const id = req.params.id;
  const idx = findIndexById(id);
  if (idx !== -1) posts.splice(idx, 1);
  res.redirect('/posts');
});

// --------------------------
// Start server
// --------------------------
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('Using in-memory storage (posts array)');
});
