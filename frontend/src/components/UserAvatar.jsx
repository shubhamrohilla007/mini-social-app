import { Avatar } from '@mui/material';
import { avatarColor } from '../utils.js';

// Round avatar showing the first letter of the username.
export default function UserAvatar({ username = '?', size = 44 }) {
  return (
    <Avatar sx={{ width: size, height: size, bgcolor: avatarColor(username), fontWeight: 700, fontSize: size * 0.42 }}>
      {username.charAt(0).toUpperCase()}
    </Avatar>
  );
}
