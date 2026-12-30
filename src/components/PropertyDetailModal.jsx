'use client';

import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  Link,
  Paper,
  Slider,
  Stack,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import CenterFocusStrongIcon from '@mui/icons-material/CenterFocusStrong';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import BedIcon from '@mui/icons-material/Bed';
import BathtubIcon from '@mui/icons-material/Bathtub';
import SquareFootIcon from '@mui/icons-material/SquareFoot';
import StraightenIcon from '@mui/icons-material/Straighten';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import PlaceIcon from '@mui/icons-material/Place';
import {
  formatRupiah,
  getGoogleMapsEmbedUrl,
  getStatusColor,
  getWhatsAppUrl,
} from '@/lib/format';

const FALLBACK_PHOTO =
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80';

export default function PropertyDetailModal({ property, open, onClose }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [baseSize, setBaseSize] = useState(null);

  useEffect(() => {
    setActiveIndex(0);
    setLightboxOpen(false);
    setZoom(1);
    setBaseSize(null);
  }, [property?.id]);

  if (!property) return null;

  const photos = property.photos?.length ? property.photos : [FALLBACK_PHOTO];
  const activePhoto = photos[activeIndex] || photos[0];

  const handlePrevPhoto = (e) => {
    e?.stopPropagation();
    setZoom(1);
    setBaseSize(null);
    setActiveIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
  };

  const handleNextPhoto = (e) => {
    e?.stopPropagation();
    setZoom(1);
    setBaseSize(null);
    setActiveIndex((prev) => (prev === photos.length - 1 ? 0 : prev + 1));
  };

  const handleZoomIn = () => setZoom((z) => Math.min(4, Number((z + 0.25).toFixed(2))));
  const handleZoomOut = () => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))));
  const handleResetZoom = () => setZoom(1);
  const embedUrl = getGoogleMapsEmbedUrl(property);
  const waUrl = getWhatsAppUrl(property);
  const openMapUrl =
    property.gmapsUrl?.trim() ||
    `https://www.google.com/maps?q=${encodeURIComponent(property.location || '')}`;

  return (
    <>
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth scroll="paper">
      <DialogTitle sx={{ pr: 6 }}>
        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ mb: 0.5 }}>
          <Chip
            label={property.status}
            color={getStatusColor(property.status)}
            size="small"
            sx={{ fontWeight: 700 }}
          />
          <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
            <LocationOnIcon sx={{ fontSize: 15 }} color="primary" />
            {property.location}
          </Typography>
        </Stack>
        <Typography variant="h6" fontWeight={700}>
          {property.title}
        </Typography>
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{ position: 'absolute', right: 12, top: 12 }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {/* Photo Gallery */}
        <Box sx={{ mb: 2.5 }}>
          <Box
            onClick={() => {
              setZoom(1);
              setBaseSize(null);
              setLightboxOpen(true);
            }}
            sx={{
              position: 'relative',
              width: '100%',
              height: { xs: 260, sm: 380 },
              bgcolor: '#f1f5f9',
              borderRadius: 2,
              border: '1px solid #e2e8f0',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'zoom-in',
            }}
          >
            {/* Blurred ambient backdrop */}
            <Box
              component="img"
              src={activePhoto}
              alt=""
              aria-hidden="true"
              sx={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                filter: 'blur(22px) brightness(0.85)',
                transform: 'scale(1.15)',
              }}
            />
            <Box
              component="img"
              src={activePhoto}
              alt={property.title}
              sx={{
                position: 'relative',
                zIndex: 1,
                maxWidth: '100%',
                maxHeight: '100%',
                objectFit: 'contain',
                boxShadow: '0 8px 28px rgba(0, 0, 0, 0.25)',
              }}
            />

            {photos.length > 1 && (
              <>
                <IconButton
                  aria-label="Foto sebelumnya"
                  onClick={handlePrevPhoto}
                  sx={{
                    position: 'absolute',
                    left: 8,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    zIndex: 2,
                    bgcolor: 'rgba(15, 23, 42, 0.65)',
                    color: '#ffffff',
                    '&:hover': { bgcolor: 'rgba(15, 23, 42, 0.88)' },
                  }}
                >
                  <ChevronLeftIcon />
                </IconButton>
                <IconButton
                  aria-label="Foto berikutnya"
                  onClick={handleNextPhoto}
                  sx={{
                    position: 'absolute',
                    right: 8,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    zIndex: 2,
                    bgcolor: 'rgba(15, 23, 42, 0.65)',
                    color: '#ffffff',
                    '&:hover': { bgcolor: 'rgba(15, 23, 42, 0.88)' },
                  }}
                >
                  <ChevronRightIcon />
                </IconButton>
              </>
            )}

            <Chip
              icon={<ZoomInIcon sx={{ color: '#ffffff !important', fontSize: 16 }} />}
              label={photos.length > 1 ? `Klik perbesar • ${activeIndex + 1}/${photos.length}` : 'Klik perbesar'}
              size="small"
              sx={{
                position: 'absolute',
                bottom: 10,
                right: 10,
                zIndex: 2,
                bgcolor: 'rgba(15, 23, 42, 0.72)',
                color: '#ffffff',
                fontWeight: 600,
              }}
            />
          </Box>
          {photos.length > 1 && (
            <Stack direction="row" spacing={1} sx={{ mt: 1, overflowX: 'auto', pb: 0.5 }}>
              {photos.map((photo, idx) => (
                <Box
                  key={`${property.id}-thumb-${idx}`}
                  component="img"
                  src={photo}
                  alt={`Foto ${idx + 1}`}
                  onClick={() => setActiveIndex(idx)}
                  sx={{
                    width: 84,
                    height: 60,
                    objectFit: 'cover',
                    borderRadius: 1.5,
                    cursor: 'pointer',
                    flexShrink: 0,
                    border: idx === activeIndex ? '2px solid #0f766e' : '1px solid #cbd5e1',
                    opacity: idx === activeIndex ? 1 : 0.72,
                    transition: 'all 0.15s ease',
                  }}
                />
              ))}
            </Stack>
          )}
        </Box>

        {/* Prices */}
        <Paper variant="outlined" sx={{ p: 2, mb: 2.5, bgcolor: '#f0fdfa', borderColor: '#99f6e4' }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
            {(property.status === 'Dijual' || property.status === 'Dijual & Disewa') && (
              <Box>
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  HARGA JUAL
                </Typography>
                <Typography variant="h6" color="primary.dark" fontWeight={700}>
                  {formatRupiah(property.priceSale)}
                </Typography>
              </Box>
            )}
            {(property.status === 'Disewa' || property.status === 'Dijual & Disewa') && (
              <Box>
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  HARGA SEWA
                </Typography>
                <Typography variant="h6" color="info.dark" fontWeight={700}>
                  {formatRupiah(property.priceRent)} / tahun
                </Typography>
              </Box>
            )}
          </Stack>
        </Paper>

        {/* Specifications */}
        <Typography variant="subtitle1" fontWeight={700} gutterBottom>
          Spesifikasi Properti
        </Typography>
        <Grid container spacing={1.5} sx={{ mb: 2.5 }}>
          <Grid size={{ xs: 6, sm: 2.4 }}>
            <Paper variant="outlined" sx={{ p: 1.25, textAlign: 'center' }}>
              <BedIcon color="primary" fontSize="small" />
              <Typography variant="body2" fontWeight={700}>{property.bedrooms} KT</Typography>
              <Typography variant="caption" color="text.secondary">Kamar Tidur</Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 6, sm: 2.4 }}>
            <Paper variant="outlined" sx={{ p: 1.25, textAlign: 'center' }}>
              <BathtubIcon color="primary" fontSize="small" />
              <Typography variant="body2" fontWeight={700}>{property.bathrooms} KM</Typography>
              <Typography variant="caption" color="text.secondary">Kamar Mandi</Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 6, sm: 2.4 }}>
            <Paper variant="outlined" sx={{ p: 1.25, textAlign: 'center' }}>
              <SquareFootIcon color="primary" fontSize="small" />
              <Typography variant="body2" fontWeight={700}>{property.landArea} m²</Typography>
              <Typography variant="caption" color="text.secondary">Luas Tanah</Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 6, sm: 2.4 }}>
            <Paper variant="outlined" sx={{ p: 1.25, textAlign: 'center' }}>
              <SquareFootIcon color="primary" fontSize="small" />
              <Typography variant="body2" fontWeight={700}>{property.buildingArea} m²</Typography>
              <Typography variant="caption" color="text.secondary">Luas Bangunan</Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 12, sm: 2.4 }}>
            <Paper variant="outlined" sx={{ p: 1.25, textAlign: 'center' }}>
              <StraightenIcon color="primary" fontSize="small" />
              <Typography variant="body2" fontWeight={700}>{property.dimensions || '-'}</Typography>
              <Typography variant="caption" color="text.secondary">Dimensi</Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* Description */}
        <Typography variant="subtitle1" fontWeight={700} gutterBottom>
          Deskripsi
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5, whiteSpace: 'pre-line', lineHeight: 1.65 }}>
          {property.description || 'Tidak ada deskripsi tambahan.'}
        </Typography>

        {/* Nearby Places */}
        {property.nearbyPlaces?.length > 0 && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle1" fontWeight={700} gutterBottom>
              Fasilitas & Lokasi Terdekat
            </Typography>
            <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mb: 2.5 }}>
              {property.nearbyPlaces.map((place, idx) =>
                place.mapUrl ? (
                  <Chip
                    key={`${property.id}-nearby-${idx}`}
                    icon={<PlaceIcon />}
                    label={place.name}
                    component={Link}
                    href={place.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    clickable
                    color="primary"
                    variant="outlined"
                    sx={{ textDecoration: 'none' }}
                  />
                ) : (
                  <Chip
                    key={`${property.id}-nearby-${idx}`}
                    icon={<PlaceIcon />}
                    label={place.name}
                    variant="outlined"
                  />
                )
              )}
            </Stack>
          </>
        )}

        {/* Google Maps Embed */}
        <Divider sx={{ my: 2 }} />
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.25 }}>
          <Typography variant="subtitle1" fontWeight={700}>
            Peta Lokasi
          </Typography>
          <Button
            size="small"
            variant="outlined"
            endIcon={<OpenInNewIcon />}
            href={openMapUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Buka di Google Maps
          </Button>
        </Stack>
        <Box
          component="iframe"
          src={embedUrl}
          title={`Peta ${property.title}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          sx={{
            width: '100%',
            height: 260,
            border: '1px solid #cbd5e1',
            borderRadius: 2,
          }}
        />
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, justifyContent: 'space-between' }}>
        <Button onClick={onClose} color="inherit">
          Tutup
        </Button>
        <Button
          variant="contained"
          color="success"
          startIcon={<WhatsAppIcon />}
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          sx={{ px: 3 }}
        >
          Send a Message
        </Button>
      </DialogActions>
    </Dialog>

    {/* Fullscreen Lightbox Viewer */}
    <Dialog
      open={lightboxOpen}
      onClose={() => setLightboxOpen(false)}
      fullScreen
      PaperProps={{ sx: { bgcolor: 'rgba(2, 6, 23, 0.96)', color: '#ffffff' } }}
    >
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Top Toolbar */}
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ px: 2, py: 1.5, borderBottom: '1px solid rgba(255,255,255,0.12)', zIndex: 2 }}
        >
          <Typography variant="body2" fontWeight={600}>
            {activeIndex + 1} / {photos.length} • {Math.round(zoom * 100)}%
          </Typography>

          <Stack direction="row" spacing={1.5} alignItems="center">
            <Slider
              aria-label="Persentase zoom"
              value={Math.round(zoom * 100)}
              min={100}
              max={400}
              step={10}
              onChange={(_, val) => setZoom(Number(val) / 100)}
              valueLabelDisplay="auto"
              valueLabelFormat={(v) => `${v}%`}
              sx={{
                width: { xs: 110, sm: 180 },
                color: '#14b8a6',
              }}
            />
            <IconButton
              aria-label="Tutup foto"
              onClick={() => setLightboxOpen(false)}
              sx={{ color: '#ffffff', ml: 0.5 }}
            >
              <CloseIcon />
            </IconButton>
          </Stack>
        </Stack>

        {/* Image Stage */}
        <Box
          sx={{
            position: 'relative',
            flexGrow: 1,
            overflow: 'auto',
            display: 'flex',
            p: 2,
          }}
        >
          <Box
            component="img"
            src={activePhoto}
            alt={`${property.title} - Foto ${activeIndex + 1}`}
            onLoad={(e) => {
              if (zoom === 1) {
                const rect = e.currentTarget.getBoundingClientRect();
                if (rect.width > 0 && rect.height > 0) {
                  setBaseSize({ width: rect.width, height: rect.height });
                }
              }
            }}
            onClick={() => (zoom === 1 ? handleZoomIn() : handleResetZoom())}
            sx={{
              margin: 'auto',
              maxWidth: zoom === 1 ? '100%' : 'none',
              maxHeight: zoom === 1 ? '100%' : 'none',
              width: zoom > 1 && baseSize ? `${Math.round(baseSize.width * zoom)}px` : 'auto',
              height: zoom > 1 && baseSize ? `${Math.round(baseSize.height * zoom)}px` : 'auto',
              objectFit: 'contain',
              cursor: zoom === 1 ? 'zoom-in' : 'zoom-out',
              transition: 'width 0.18s ease, height 0.18s ease',
              userSelect: 'none',
              flexShrink: 0,
            }}
          />

          {photos.length > 1 && (
            <>
              <IconButton
                aria-label="Foto sebelumnya"
                onClick={handlePrevPhoto}
                sx={{
                  position: 'fixed',
                  left: 16,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  bgcolor: 'rgba(15, 23, 42, 0.72)',
                  color: '#ffffff',
                  '&:hover': { bgcolor: 'rgba(15, 23, 42, 0.92)' },
                }}
              >
                <ChevronLeftIcon fontSize="large" />
              </IconButton>
              <IconButton
                aria-label="Foto berikutnya"
                onClick={handleNextPhoto}
                sx={{
                  position: 'fixed',
                  right: 16,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  bgcolor: 'rgba(15, 23, 42, 0.72)',
                  color: '#ffffff',
                  '&:hover': { bgcolor: 'rgba(15, 23, 42, 0.92)' },
                }}
              >
                <ChevronRightIcon fontSize="large" />
              </IconButton>
            </>
          )}

          {/* Floating Zoom Controls on Image (Percentage + Pill + Reset) */}
          <Stack
            spacing={1}
            alignItems="center"
            sx={{
              position: 'fixed',
              right: 20,
              bottom: 24,
              zIndex: 3,
            }}
          >
            <Chip
              label={`${Math.round(zoom * 100)}%`}
              size="small"
              sx={{
                bgcolor: 'rgba(15, 23, 42, 0.85)',
                color: '#ffffff',
                fontWeight: 700,
                border: '1px solid rgba(255,255,255,0.2)',
              }}
            />
            <Paper
              elevation={4}
              sx={{
                display: 'flex',
                flexDirection: 'column',
                borderRadius: '999px',
                bgcolor: 'rgba(255, 255, 255, 0.95)',
                border: '1px solid #cbd5e1',
                overflow: 'hidden',
              }}
            >
              <IconButton
                aria-label="Zoom in"
                onClick={handleZoomIn}
                disabled={zoom >= 4}
                sx={{
                  color: '#334155',
                  borderRadius: 0,
                  p: 1.1,
                  '&.Mui-disabled': { color: '#94a3b8' },
                }}
              >
                <ZoomInIcon />
              </IconButton>
              <Divider />
              <IconButton
                aria-label="Zoom out"
                onClick={handleZoomOut}
                disabled={zoom <= 1}
                sx={{
                  color: '#334155',
                  borderRadius: 0,
                  p: 1.1,
                  '&.Mui-disabled': { color: '#94a3b8' },
                }}
              >
                <ZoomOutIcon />
              </IconButton>
            </Paper>

            <Paper
              elevation={4}
              sx={{
                borderRadius: 2.5,
                bgcolor: 'rgba(255, 255, 255, 0.95)',
                border: '1px solid #cbd5e1',
                overflow: 'hidden',
              }}
            >
              <IconButton
                aria-label="Reset zoom"
                onClick={handleResetZoom}
                disabled={zoom === 1}
                sx={{
                  color: '#334155',
                  borderRadius: 0,
                  p: 1.1,
                  '&.Mui-disabled': { color: '#94a3b8' },
                }}
              >
                <CenterFocusStrongIcon />
              </IconButton>
            </Paper>
          </Stack>
        </Box>
      </Box>
    </Dialog>
  </>
  );
}
