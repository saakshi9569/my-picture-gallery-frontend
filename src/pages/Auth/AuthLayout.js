import { Outlet } from "react-router-dom";
import { Typography, Box,} from "@mui/material";
import { BG_IMAGES } from "../../assests/images/bg/images";

/* ─── Photography grid images ─── */
const PHOTOS = [
  { src: BG_IMAGES[0], label: "Portrait" },
  { src: BG_IMAGES[1], label: "Still Life" },
  { src: BG_IMAGES[2], label: "Landscape" },
  { src: BG_IMAGES[3], label: "Street" },
  { src: BG_IMAGES[4], label: "Macro" },
  { src: BG_IMAGES[5], label: "Night" },
];

/* ─── Left panel: mosaic grid ─── */
const PhotoGrid = () => (
  <Box
    sx={{
      height: "100%",
      display: "grid",
      gridTemplateColumns: "1fr 1fr 1fr",
      gridTemplateRows: "1fr 1fr 1fr",
      gap: "6px",
      p: "6px",
    }}
  >
    {/* col 1 – tall card spanning 2 rows */}
    <Box
      className="photo-card"
      sx={{
        gridColumn: "1 / 2",
        gridRow: "1 / 3",
        backgroundImage: `url(${PHOTOS[0].src})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
      }}
    >
      <LabelChip>{PHOTOS[0].label}</LabelChip>
    </Box>

    {/* col 2 row 1 */}
    <Box
      className="photo-card"
      sx={{
        gridColumn: "2 / 3",
        gridRow: "1 / 2",
        backgroundImage: `url(${PHOTOS[1].src})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
      }}
    >
      <LabelChip>{PHOTOS[1].label}</LabelChip>
    </Box>

    {/* col 3 row 1 */}
    <Box
      className="photo-card"
      sx={{
        gridColumn: "3 / 4",
        gridRow: "1 / 2",
        backgroundImage: `url(${PHOTOS[2].src})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
      }}
    >
      <LabelChip>{PHOTOS[2].label}</LabelChip>
    </Box>

    {/* col 2 row 2 */}
    <Box
      className="photo-card"
      sx={{
        gridColumn: "2 / 3",
        gridRow: "2 / 3",
        backgroundImage: `url(${PHOTOS[3].src})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
      }}
    >
      <LabelChip>{PHOTOS[3].label}</LabelChip>
    </Box>

    {/* col 3 row 2 */}
    <Box
      className="photo-card"
      sx={{
        gridColumn: "3 / 4",
        gridRow: "2 / 3",
        backgroundImage: `url(${PHOTOS[4].src})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
      }}
    >
      <LabelChip>{PHOTOS[4].label}</LabelChip>
    </Box>

    {/* bottom row – wide card spanning all 3 cols */}
    <Box
      className="photo-card"
      sx={{
        gridColumn: "1 / 4",
        gridRow: "3 / 4",
        backgroundImage: `url(${PHOTOS[5].src})`,
        backgroundSize: "cover",
        backgroundPosition: "center 30%",
        boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
      }}
    >
      <LabelChip>{PHOTOS[5].label}</LabelChip>
    </Box>

  </Box>
);

const LabelChip = ({ children }) => (
  <Box
    sx={{
      position: "absolute",
      bottom: 10,
      left: 10,
      zIndex: 3,
      backdropFilter: "blur(8px)",
      background: "rgba(0,0,0,0.5)",
      border: "1px solid rgba(255,255,255,0.15)",
      borderRadius: "4px",
      px: 1,
      py: 0.25,
    }}
  >
    <Typography
      sx={{
        fontFamily: "'DM Sans', sans-serif",
        fontSize: "10px",
        fontWeight: 500,
        color: "rgba(255,255,255,0.8)",
        letterSpacing: "1px",
        textTransform: "uppercase",
      }}
    >
      {children}
    </Typography>
  </Box>
);
 
const AuthLayout = () => {
    return (
        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                background: "#ffffff",
                fontFamily: "'DM Sans', sans-serif",
                overflow: "hidden",
            }}
        >
            {/* ── LEFT: Photo mosaic ── */}
            <Box
                sx={{
                    display: { xs: "none", md: "block" },
                    flex: "0 0 60%",
                    position: "relative",
                    overflow: "hidden",
                }}
            >
                {/* Dark vignette overlay on edges */}
                <Box
                    sx={{
                        position: "absolute",
                        inset: 0,
                        background:
                            "radial-gradient(ellipse at center, transparent 55%, rgba(255,255,255,0.6) 100%)",
                        zIndex: 5,
                        pointerEvents: "none",
                    }}
                />
                <PhotoGrid />
            </Box>

            {/* ── Vertical divider ── */}
            <Box
                sx={{
                    display: { xs: "none", md: "flex" },
                    width: "1px",
                    background: "linear-gradient(to bottom, transparent, rgba(10,71,94,0.3) 30%, rgba(10,71,94,0.3) 70%, transparent)",
                    flexShrink: 0,
                    alignSelf: "stretch",
                    my: 4,
                }}
            />

            {/* ── RIGHT: Auth card ── */}
            <Box
                sx={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    px: { xs: 3, sm: 5, md: 6 },
                    py: 6,
                    background: '#ffff',
                    position: "relative",
                }}
            >
                <Outlet />
            </Box>
        </Box>
    );
};

export default AuthLayout;

