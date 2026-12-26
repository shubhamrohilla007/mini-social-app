import { useRef, useState } from "react";
import {
  Box,
  Paper,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import { useNavigate } from "react-router-dom";
import api, { errorMessage } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import UserAvatar from "./UserAvatar.jsx";
import ImageGrid from "./ImageGrid.jsx";
import CommentSection from "./CommentSection.jsx";
import EditPostDialog from "./EditPostDialog.jsx";
import { formatDate } from "../utils.js";

// One post in the feed. Likes and comments update the UI first, then sync with the server.
export default function PostCard({ post, onChange, onDelete, notify }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showComments, setShowComments] = useState(false);
  const likeInFlight = useRef(false);
  const [menuAt, setMenuAt] = useState(null);
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const isOwner = !!user && post.author.userId === user.id;

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/posts/${post._id}`);
      onDelete();
    } catch (err) {
      notify(errorMessage(err, "Could not delete your post"));
      setDeleting(false);
      setConfirming(false);
    }
  };

  const liked = !!user && post.likes.includes(user.username);
  const goLogin = () => navigate("/login");

  // Adds or removes the current user's name from the likes list.
  const toggleLocal = (p) => {
    const has = p.likes.includes(user.username);
    const likes = has
      ? p.likes.filter((n) => n !== user.username)
      : [...p.likes, user.username];
    return { ...p, likes, likesCount: likes.length };
  };

  const handleLike = async () => {
    if (!user) return goLogin();
    if (likeInFlight.current) return; // ignore double taps while a request is running
    likeInFlight.current = true;

    onChange(toggleLocal); // optimistic update
    try {
      const { data } = await api.put(`/posts/${post._id}/like`);
      onChange((p) => ({
        ...p,
        likes: data.likes,
        likesCount: data.likesCount,
      })); // sync with the server
    } catch (err) {
      onChange(toggleLocal); // roll back
      notify(errorMessage(err, "Could not update your like"));
    } finally {
      likeInFlight.current = false;
    }
  };

  // Returns true when the comment was saved.
  const handleComment = async (text) => {
    const tempId = `tmp-${Date.now()}`;
    const temp = {
      _id: tempId,
      username: user.username,
      text,
      createdAt: new Date().toISOString(),
      pending: true,
    };

    onChange((p) => ({
      ...p,
      comments: [...p.comments, temp],
      commentsCount: p.commentsCount + 1,
    }));
    try {
      const { data } = await api.post(`/posts/${post._id}/comment`, { text });
      onChange((p) => ({
        ...p,
        comments: p.comments.map((c) => (c._id === tempId ? data.comment : c)),
      }));
      return true;
    } catch (err) {
      onChange((p) => ({
        ...p,
        comments: p.comments.filter((c) => c._id !== tempId),
        commentsCount: p.commentsCount - 1,
      }));
      notify(errorMessage(err, "Could not post your comment"));
      return false;
    }
  };

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        mb: 2,
        borderRadius: 4,
        boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
      }}
    >
      <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
        <UserAvatar username={post.author.username} />
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography sx={{ fontWeight: 700, lineHeight: 1.2 }}>
            @{post.author.username}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {formatDate(post.createdAt)}
            {post.editedAt && " · edited"}
          </Typography>
        </Box>
        {isOwner && (
          <>
            <IconButton
              aria-label="Post options"
              onClick={(e) => setMenuAt(e.currentTarget)}
              size="small"
            >
              <MoreVertIcon />
            </IconButton>
            <Menu
              anchorEl={menuAt}
              open={Boolean(menuAt)}
              onClose={() => setMenuAt(null)}
            >
              <MenuItem
                onClick={() => {
                  setMenuAt(null);
                  setEditing(true);
                }}
              >
                Edit
              </MenuItem>
              <MenuItem
                onClick={() => {
                  setMenuAt(null);
                  setConfirming(true);
                }}
                sx={{ color: "error.main" }}
              >
                Delete
              </MenuItem>
            </Menu>
          </>
        )}
      </Box>

      {post.text && (
        <Typography
          sx={{ mt: 1.5, whiteSpace: "pre-wrap", wordBreak: "break-word" }}
        >
          {post.text}
        </Typography>
      )}
      <ImageGrid images={post.images} />

      <Box
        sx={{
          display: "flex",
          gap: 3,
          mt: 1.5,
          pt: 1,
          borderTop: "1px solid #eef0f3",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <IconButton
            onClick={handleLike}
            aria-label={liked ? "Unlike" : "Like"}
            aria-pressed={liked}
            size="small"
          >
            {liked ? (
              <FavoriteIcon sx={{ color: "#e53935" }} />
            ) : (
              <FavoriteBorderIcon />
            )}
          </IconButton>
          <Typography
            variant="body2"
            sx={{ ml: 0.5, minWidth: 16 }}
            title={post.likes.join(", ")}
          >
            {post.likesCount}
          </Typography>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <IconButton
            onClick={() => setShowComments((s) => !s)}
            aria-label="Show comments"
            aria-expanded={showComments}
            size="small"
          >
            <ChatBubbleOutlineIcon
              color={showComments ? "primary" : "inherit"}
            />
          </IconButton>
          <Typography variant="body2" sx={{ ml: 0.5 }}>
            {post.commentsCount}
          </Typography>
        </Box>
      </Box>

      {showComments && (
        <CommentSection
          comments={post.comments}
          canComment={!!user}
          onSubmit={handleComment}
          onLoginRequired={goLogin}
        />
      )}

      {editing && (
        <EditPostDialog
          post={post}
          onClose={() => setEditing(false)}
          // Take only the edited fields, so likes and comments on screen stay as they are.
          onSaved={({ text, images, editedAt }) =>
            onChange((p) => ({ ...p, text, images, editedAt }))
          }
          notify={notify}
        />
      )}

      <Dialog
        open={confirming}
        onClose={deleting ? undefined : () => setConfirming(false)}
      >
        <DialogTitle>Delete this post?</DialogTitle>
        <DialogContent>This cannot be undone.</DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirming(false)} disabled={deleting}>
            Cancel
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={handleDelete}
            disabled={deleting}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}
