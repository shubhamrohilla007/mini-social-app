import { useEffect, useRef, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import api, { errorMessage } from "../api.js";

const MAX_IMAGES = 4;
const MAX_SIZE_MB = 5;

// Edit the text and images of your own post. Mounted only while open, so it always starts from the current post.
export default function EditPostDialog({ post, onClose, onSaved, notify }) {
  const [text, setText] = useState(post.text || "");
  const [removed, setRemoved] = useState([]); // URLs of old images to delete
  const [added, setAdded] = useState([]); // [{ file, preview }]
  const [saving, setSaving] = useState(false);

  const kept = post.images.filter((url) => !removed.includes(url));
  const total = kept.length + added.length;

  // Free the preview URLs when the dialog closes.
  const previews = useRef([]);
  useEffect(
    () => () => previews.current.forEach((url) => URL.revokeObjectURL(url)),
    [],
  );

  const pickFiles = (e) => {
    const picked = Array.from(e.target.files || []);
    e.target.value = "";
    const valid = picked.filter(
      (f) => f.type.startsWith("image/") && f.size <= MAX_SIZE_MB * 1024 * 1024,
    );
    if (valid.length < picked.length)
      notify(`Only images up to ${MAX_SIZE_MB} MB are allowed`);
    if (valid.length > MAX_IMAGES - total)
      notify(`You can add up to ${MAX_IMAGES} images`);
    const next = valid
      .slice(0, MAX_IMAGES - total)
      .map((file) => ({ file, preview: URL.createObjectURL(file) }));
    previews.current.push(...next.map((a) => a.preview));
    setAdded((prev) => [...prev, ...next]);
  };

  const save = async () => {
    setSaving(true);
    try {
      const form = new FormData();
      form.append("text", text.trim());
      removed.forEach((url) => form.append("removeImages", url));
      added.forEach((a) => form.append("images", a.file));
      const { data } = await api.put(`/posts/${post._id}`, form);
      onSaved(data);
      onClose();
    } catch (err) {
      notify(errorMessage(err, "Could not update your post"));
      setSaving(false);
    }
  };

  const thumb = (src, onRemove) => (
    <Box key={src} sx={{ position: "relative" }}>
      <Box
        component="img"
        src={src}
        alt=""
        sx={{
          width: 96,
          height: 96,
          objectFit: "cover",
          borderRadius: 2,
          display: "block",
        }}
      />
      <IconButton
        size="small"
        aria-label="Remove image"
        onClick={onRemove}
        disabled={saving}
        sx={{
          position: "absolute",
          top: 2,
          right: 2,
          p: 0.25,
          color: "#fff",
          bgcolor: "rgba(0,0,0,0.65)",
          "&:hover": { bgcolor: "rgba(0,0,0,0.85)" },
        }}
      >
        <CloseIcon sx={{ fontSize: 16 }} />
      </IconButton>
    </Box>
  );

  return (
    <Dialog open onClose={saving ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 700 }}>Edit post</DialogTitle>
      <DialogContent>
        <TextField
          fullWidth
          multiline
          minRows={3}
          maxRows={8}
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          inputProps={{ maxLength: 1000, "aria-label": "Post text" }}
        />
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 2 }}>
          {kept.map((url) => thumb(url, () => setRemoved((r) => [...r, url])))}
          {added.map((a) =>
            thumb(a.preview, () =>
              setAdded((prev) => prev.filter((x) => x !== a)),
            ),
          )}
        </Box>
        <Button
          component="label"
          disabled={saving || total >= MAX_IMAGES}
          sx={{ mt: 1.5 }}
        >
          Add images
          <input
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={pickFiles}
          />
        </Button>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={saving}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={save}
          disabled={saving || (!text.trim() && total === 0)}
        >
          {saving ? <CircularProgress size={22} color="inherit" /> : "Save"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
