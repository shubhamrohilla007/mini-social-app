import { useState } from 'react';
import { Box, Typography, TextField, Button } from '@mui/material';
import UserAvatar from './UserAvatar.jsx';
import { formatDate } from '../utils.js';

// Comment list plus the "Write a comment..." input for one post.
export default function CommentSection({ comments, canComment, onSubmit, onLoginRequired }) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  const submit = async () => {
    if (!canComment) return onLoginRequired();
    const value = text.trim();
    if (!value || sending) return;

    setSending(true);
    setText(''); // clear straight away; the comment already shows in the list
    const ok = await onSubmit(value);
    if (!ok) setText(value); // restore the text if posting failed
    setSending(false);
  };

  return (
    <Box sx={{ mt: 1.5, pt: 1.5, borderTop: '1px solid #eef0f3' }}>
      {comments.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          No comments yet. Start the conversation.
        </Typography>
      ) : (
        <Box sx={{ maxHeight: 300, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 1.5, mb: 1.5, pr: 0.5 }}>
          {comments.map((c) => (
            <Box key={c._id} sx={{ display: 'flex', gap: 1.25, opacity: c.pending ? 0.6 : 1 }}>
              <UserAvatar username={c.username} size={34} />
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  @{c.username}
                  <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 1, fontWeight: 400 }}>
                    {c.pending ? 'Sending…' : formatDate(c.createdAt)}
                  </Typography>
                </Typography>
                <Typography variant="body2" sx={{ wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>{c.text}</Typography>
              </Box>
            </Box>
          ))}
        </Box>
      )}

      <Box sx={{ display: 'flex', gap: 1 }}>
        <TextField
          fullWidth
          size="small"
          placeholder={canComment ? 'Write a comment...' : 'Log in to comment'}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          onFocus={() => !canComment && onLoginRequired()}
          inputProps={{ maxLength: 500, 'aria-label': 'Write a comment' }}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: 6, bgcolor: '#f1f3f5', '& fieldset': { border: 'none' } } }}
        />
        <Button variant="contained" onClick={submit} disabled={canComment && !text.trim()} sx={{ borderRadius: 6, px: 3 }}>
          Send
        </Button>
      </Box>
    </Box>
  );
}
