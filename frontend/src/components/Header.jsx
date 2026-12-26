import { useState } from 'react';
import { Box, Typography, Button, IconButton, Menu, MenuItem, Divider } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import UserAvatar from './UserAvatar.jsx';

// Sticky top bar: page title on the left, account menu on the right.
export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [anchor, setAnchor] = useState(null);

  return (
    <Box sx={{ position: 'sticky', top: 0, zIndex: 10, bgcolor: '#fff', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
      <Box sx={{ maxWidth: 590, mx: 'auto', px: 2, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h6" sx={{ fontWeight: 900 }}>Social</Typography>

        {user ? (
          <>
            <IconButton onClick={(e) => setAnchor(e.currentTarget)} aria-label="Account menu" size="small">
              <UserAvatar username={user.username} size={38} />
            </IconButton>
            <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
              <MenuItem disabled sx={{ opacity: '1 !important', fontWeight: 700 }}>@{user.username}</MenuItem>
              <Divider />
              <MenuItem onClick={() => { setAnchor(null); logout(); }}>Log out</MenuItem>
            </Menu>
          </>
        ) : (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button onClick={() => navigate('/login')}>Log in</Button>
            <Button variant="contained" onClick={() => navigate('/signup')}>Sign up</Button>
          </Box>
        )}
      </Box>
    </Box>
  );
}
