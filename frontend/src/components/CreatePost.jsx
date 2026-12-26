import { useRef, useState } from 'react';
import { Box, Paper, Typography, TextField, Button, IconButton, CircularProgress } from '@mui/material';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import CloseIcon from '@mui/icons-material/Close';
import { useNavigate } from 'react-router-dom';
import api, { errorMessage } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const MAX_IMAGES = 4;
const MAX_SIZE_MB = 5;

// Post composer: text, up to 4 images, or both.
export default function CreatePost({ onCreated, notify }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileInput = useRef(null);
  const [text, setText] = useState('');
  const [files, setFiles] = useState([]); // [{ file, preview }]
  const [posting, setPosting] = useState(false);

  if (!user) {
    return (
      <Paper elevation={0} sx={{ p: 2.5, mb: 2, borderRadius: 4, boxShadow: '0 2px 12px rgba(0,0,0,0.08)', textAlign: 'center' }}>
        <Typography sx={{ fontWeight: 700 }}>Join the conversation</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>Log in to post, like and comment.</Typography>
        <Button variant="contained" onClick={() => navigate('/login')}>Log in</Button>
      </Paper>
    );
  }

  const pickFiles = (e) => {
    const picked = Array.from(e.target.files || []);
    e.target.value = ''; // allow choosing the same file again

    const valid = picked.filter((f) => {
      if (!f.type.startsWith('image/')) { notify(`${f.name} is not an image`); return false; }
      if (f.size > MAX_SIZE_MB * 1024 * 1024) { notify(`${f.name} is larger than ${MAX_SIZE_MB} MB`); return false; }
      return true;
    });

    const room = MAX_IMAGES - files.length;
    if (valid.length > room) notify(`You can add up to ${MAX_IMAGES} images`);
    setFiles((prev) => [...prev, ...valid.slice(0, room).map((file) => ({ file, preview: URL.createObjectURL(file) }))]);
  };

  const removeFile = (index) => {
    setFiles((prev) => {
      URL.revokeObjectURL(prev[index].preview);
      return prev.filter((_, i) => i !== index);
    });
  };

  const removeAll = () => {
    files.forEach((f) => URL.revokeObjectURL(f.preview));
    setFiles([]);
  };

  const canPost = (text.trim() || files.length > 0) && !posting;

  const submit = async () => {
    if (!canPost) return;
    setPosting(true);
    try {
      // The backend receives the files and uploads them to Cloudinary.
      const form = new FormData();
      form.append('text', text.trim());
      files.forEach((f) => form.append('images', f.file));
      const { data } = await api.post('/posts', form);
      onCreated(data);
      files.forEach((f) => URL.revokeObjectURL(f.preview));
      setText('');
      setFiles([]);
    } catch (err) {
      notify(errorMessage(err, 'Could not publish your post'));
    } finally {
      setPosting(false);
    }
  };

  return (
    <Paper elevation={0} sx={{ p: 2.5, mb: 2, borderRadius: 4, boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
      <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>Create post</Typography>

      <TextField
        fullWidth
        multiline
        minRows={2}
        maxRows={8}
        variant="standard"
        placeholder="What's on your mind?"
        value={text}
        onChange={(e) => setText(e.target.value)}
        inputProps={{ maxLength: 1000, 'aria-label': 'Post text' }}
        InputProps={{ disableUnderline: false }}
      />

      {files.length > 0 && (
        <Box sx={{ mt: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body2" color="text.secondary">Selected images ({files.length}/{MAX_IMAGES})</Typography>
            <Button size="small" color="error" onClick={removeAll} sx={{ minWidth: 0, p: 0 }}>
              Remove all
            </Button>
          </Box>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {files.map((f, i) => (
              <Box key={f.preview} sx={{ position: 'relative' }}>
                <Box component="img" src={f.preview} alt="" sx={{ width: 96, height: 96, objectFit: 'cover', borderRadius: 2, display: 'block' }} />
                <IconButton
                  size="small"
                  aria-label="Remove image"
                  onClick={() => removeFile(i)}
                  sx={{ position: 'absolute', top: 2, right: 2, p: 0.25, color: '#fff', bgcolor: 'rgba(0,0,0,0.65)', '&:hover': { bgcolor: 'rgba(0,0,0,0.85)' } }}
                >
                  <CloseIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Box>
            ))}
          </Box>
        </Box>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
        <input ref={fileInput} type="file" accept="image/*" multiple hidden onChange={pickFiles} />
        <IconButton color="primary" aria-label="Add images" onClick={() => fileInput.current.click()} disabled={files.length >= MAX_IMAGES || posting}>
          <ImageOutlinedIcon />
        </IconButton>
        <Button variant="contained" onClick={submit} disabled={!canPost} sx={{ borderRadius: 6, px: 4, py: 1 }}>
          {posting ? <CircularProgress size={22} color="inherit" /> : 'Post'}
        </Button>
      </Box>
    </Paper>
  );
}
