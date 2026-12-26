import { useState } from "react";
import { Box, Dialog, IconButton, Typography } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

// Shows 1-4 images in a grid; clicking one opens a full-size viewer.
export default function ImageGrid({ images }) {
  const [openAt, setOpenAt] = useState(null);
  if (!images?.length) return null;

  const single = images.length === 1;
  const go = (step) =>
    setOpenAt((i) => (i + step + images.length) % images.length);

  return (
    <>
      <Box
        sx={{
          display: "grid",
          gap: 0.5,
          gridTemplateColumns: single ? "1fr" : "1fr 1fr",
          borderRadius: 2,
          overflow: "hidden",
          mt: 1.5,
        }}
      >
        {images.map((src, i) => (
          <Box
            key={src + i}
            component="img"
            src={src}
            alt={`Post image ${i + 1}`}
            loading="lazy"
            onClick={() => setOpenAt(i)}
            sx={{
              width: "100%",
              height: single ? "auto" : 170,
              maxHeight: single ? 520 : 170,
              objectFit: "cover",
              objectPosition: single ? "top" : "center",
              cursor: "zoom-in",
              // With 3 images, let the first one span both columns.
              gridColumn: images.length === 3 && i === 0 ? "1 / -1" : "auto",
            }}
          />
        ))}
      </Box>

      <Dialog
        open={openAt !== null}
        onClose={() => setOpenAt(null)}
        maxWidth="md"
        PaperProps={{ sx: { bgcolor: "#000", borderRadius: 2 } }}
      >
        {openAt !== null && (
          <Box
            sx={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              minWidth: { sm: 360 },
            }}
          >
            <Box
              component="img"
              src={images[openAt]}
              alt=""
              sx={{ maxWidth: "100%", maxHeight: "85vh", display: "block" }}
            />
            <IconButton
              aria-label="Close"
              onClick={() => setOpenAt(null)}
              sx={{
                position: "absolute",
                top: 8,
                right: 8,
                color: "#fff",
                bgcolor: "rgba(0,0,0,0.5)",
              }}
            >
              <CloseIcon />
            </IconButton>
            {images.length > 1 && (
              <>
                <IconButton
                  aria-label="Previous image"
                  onClick={() => go(-1)}
                  sx={{
                    position: "absolute",
                    left: 8,
                    color: "#fff",
                    bgcolor: "rgba(0,0,0,0.5)",
                  }}
                >
                  <ChevronLeftIcon />
                </IconButton>
                <IconButton
                  aria-label="Next image"
                  onClick={() => go(1)}
                  sx={{
                    position: "absolute",
                    right: 8,
                    color: "#fff",
                    bgcolor: "rgba(0,0,0,0.5)",
                  }}
                >
                  <ChevronRightIcon />
                </IconButton>
                <Typography
                  variant="caption"
                  sx={{
                    position: "absolute",
                    bottom: 8,
                    color: "#fff",
                    bgcolor: "rgba(0,0,0,0.5)",
                    px: 1.5,
                    py: 0.25,
                    borderRadius: 4,
                  }}
                >
                  {openAt + 1} / {images.length}
                </Typography>
              </>
            )}
          </Box>
        )}
      </Dialog>
    </>
  );
}
