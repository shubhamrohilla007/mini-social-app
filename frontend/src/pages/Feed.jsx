import { useCallback, useEffect, useState } from "react";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Snackbar,
  Alert,
  Typography,
} from "@mui/material";
import api, { errorMessage } from "../api.js";
import Header from "../components/Header.jsx";
import CreatePost from "../components/CreatePost.jsx";
import PostCard from "../components/PostCard.jsx";

const PAGE_SIZE = 10;
const FILTERS = [
  { key: "latest", label: "All posts" },
  { key: "liked", label: "Most liked" },
  { key: "commented", label: "Most commented" },
];

export default function Feed() {
  const [sort, setSort] = useState("latest");
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  // Loads one page of posts. Page 1 replaces the list, later pages are appended.
  const load = useCallback(async (pageToLoad, sortKey) => {
    try {
      const { data } = await api.get("/posts", {
        params: { page: pageToLoad, limit: PAGE_SIZE, sort: sortKey },
      });
      setPosts((prev) => {
        if (pageToLoad === 1) return data.posts;
        const seen = new Set(prev.map((p) => p._id)); // skip posts already on screen
        return [...prev, ...data.posts.filter((p) => !seen.has(p._id))];
      });
      setPage(pageToLoad);
      setHasMore(data.hasMore);
      setError("");
    } catch (err) {
      if (pageToLoad === 1)
        setError(errorMessage(err, "Could not load the feed"));
      else setToast(errorMessage(err, "Could not load more posts"));
    }
  }, []);

  // Reload from page 1 whenever the filter changes.
  useEffect(() => {
    setLoading(true);
    load(1, sort).finally(() => setLoading(false));
  }, [sort, load]);

  const loadMore = async () => {
    setLoadingMore(true);
    await load(page + 1, sort);
    setLoadingMore(false);
  };

  // Applies a change to a single post without refetching the feed.
  const updatePost = (id, updater) =>
    setPosts((prev) => prev.map((p) => (p._id === id ? updater(p) : p)));

  return (
    <>
      <Header />
      <Box sx={{ maxWidth: 590, mx: "auto", px: 2, py: 2 }}>
        <CreatePost
          onCreated={(post) => setPosts((prev) => [post, ...prev])}
          notify={setToast}
        />

        <Box
          sx={{ display: "flex", gap: 1, mb: 2, overflowX: "auto", pb: 0.5 }}
          role="tablist"
          aria-label="Feed filter"
        >
          {FILTERS.map((f) => (
            <Chip
              key={f.key}
              label={f.label}
              role="tab"
              aria-selected={sort === f.key}
              onClick={() => setSort(f.key)}
              color={sort === f.key ? "primary" : "default"}
              variant={sort === f.key ? "filled" : "outlined"}
              sx={{
                fontWeight: 700,
                px: 0.5,
                height: 38,
                borderRadius: 5,
                bgcolor: sort === f.key ? undefined : "#fff",
              }}
            />
          ))}
        </Box>

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Box sx={{ textAlign: "center", py: 6 }}>
            <Typography sx={{ mb: 1.5 }}>{error}</Typography>
            <Button
              variant="outlined"
              onClick={() => {
                setLoading(true);
                load(1, sort).finally(() => setLoading(false));
              }}
            >
              Try again
            </Button>
          </Box>
        ) : posts.length === 0 ? (
          <Typography
            color="text.secondary"
            sx={{ textAlign: "center", py: 6 }}
          >
            No posts yet. Write the first one above.
          </Typography>
        ) : (
          <>
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onChange={(updater) => updatePost(post._id, updater)}
                onDelete={() =>
                  setPosts((prev) => prev.filter((p) => p._id !== post._id))
                }
                notify={setToast}
              />
            ))}
            {hasMore && (
              <Box sx={{ textAlign: "center", pb: 4 }}>
                <Button
                  variant="outlined"
                  onClick={loadMore}
                  disabled={loadingMore}
                  sx={{ borderRadius: 6, px: 4 }}
                >
                  {loadingMore ? <CircularProgress size={22} /> : "Load more"}
                </Button>
              </Box>
            )}
          </>
        )}
      </Box>

      <Snackbar
        open={!!toast}
        autoHideDuration={4000}
        onClose={() => setToast("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity="error" variant="filled" onClose={() => setToast("")}>
          {toast}
        </Alert>
      </Snackbar>
    </>
  );
}
