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
  Stack,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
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

  useEffect(() => {
    setActiveIndex(0);
  }, [property?.id]);

  if (!property) return null;

  const photos = property.photos?.length ? property.photos : [FALLBACK_PHOTO];
  const activePhoto = photos[activeIndex] || photos[0];
  const embedUrl = getGoogleMapsEmbedUrl(property);
  const waUrl = getWhatsAppUrl(property);
  const openMapUrl =
    property.gmapsUrl?.trim() ||
    `https://www.google.com/maps?q=${encodeURIComponent(property.location || '')}`;

  return (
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
            component="img"
            src={activePhoto}
            alt={property.title}
            sx={{
              width: '100%',
              height: { xs: 240, sm: 360 },
              objectFit: 'cover',
              borderRadius: 2,
              border: '1px solid #e2e8f0',
            }}
          />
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
  );
}
