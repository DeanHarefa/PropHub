'use client';

import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import CloseIcon from '@mui/icons-material/Close';

const SAMPLE_PHOTO_URLS = [
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80',
];

const EMPTY_FORM = {
  title: '',
  status: 'Dijual',
  priceSale: '',
  priceRent: '',
  waNumber: '',
  location: '',
  gmapsUrl: '',
  bedrooms: 3,
  bathrooms: 2,
  landArea: '',
  buildingArea: '',
  dimensions: '',
  description: '',
  nearbyPlaces: [{ name: '', mapUrl: '' }],
  photos: [],
  availabilityStatus: 'Available',
  rentedUntil: '',
};

export default function PropertyFormDialog({ open, initialData, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [photoInput, setPhotoInput] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      if (initialData) {
        setForm({
          title: initialData.title || '',
          status: initialData.status || 'Dijual',
          priceSale: initialData.priceSale ?? '',
          priceRent: initialData.priceRent ?? '',
          waNumber: initialData.waNumber || '',
          location: initialData.location || '',
          gmapsUrl: initialData.gmapsUrl || '',
          bedrooms: initialData.bedrooms ?? 0,
          bathrooms: initialData.bathrooms ?? 0,
          landArea: initialData.landArea ?? '',
          buildingArea: initialData.buildingArea ?? '',
          dimensions: initialData.dimensions || '',
          description: initialData.description || '',
          nearbyPlaces:
            initialData.nearbyPlaces?.length > 0
              ? initialData.nearbyPlaces.map((p) => ({ name: p.name || '', mapUrl: p.mapUrl || '' }))
              : [{ name: '', mapUrl: '' }],
          photos: Array.isArray(initialData.photos) ? [...initialData.photos] : [],
          availabilityStatus: initialData.availabilityStatus || 'Available',
          rentedUntil: initialData.rentedUntil ? String(initialData.rentedUntil).slice(0, 10) : '',
        });
      } else {
        setForm(EMPTY_FORM);
      }
      setPhotoInput('');
      setError('');
    }
  }, [open, initialData]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleNearbyChange = (index, field, value) => {
    setForm((prev) => {
      const next = [...prev.nearbyPlaces];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, nearbyPlaces: next };
    });
  };

  const addNearbyRow = () => {
    setForm((prev) => ({
      ...prev,
      nearbyPlaces: [...prev.nearbyPlaces, { name: '', mapUrl: '' }],
    }));
  };

  const removeNearbyRow = (index) => {
    setForm((prev) => ({
      ...prev,
      nearbyPlaces: prev.nearbyPlaces.filter((_, idx) => idx !== index),
    }));
  };

  const addPhotoUrl = () => {
    const trimmed = photoInput.trim();
    if (!trimmed) return;
    setForm((prev) => ({ ...prev, photos: [...prev.photos, trimmed] }));
    setPhotoInput('');
  };

  const addSamplePhotos = () => {
    setForm((prev) => ({
      ...prev,
      photos: Array.from(new Set([...prev.photos, ...SAMPLE_PHOTO_URLS])),
    }));
  };

  const compressImageFile = (file) =>
    new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        if (!result) {
          resolve('');
          return;
        }
        const img = new Image();
        img.onload = () => {
          const maxDim = 1280;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width >= height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(result);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.78));
        };
        img.onerror = () => resolve(result);
        img.src = result;
      };
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    const compressed = await Promise.all(files.map(compressImageFile));
    const valid = compressed.filter(Boolean);
    if (valid.length) {
      setForm((prev) => ({ ...prev, photos: [...prev.photos, ...valid] }));
    }
  };

  const removePhoto = (index) => {
    setForm((prev) => ({
      ...prev,
      photos: prev.photos.filter((_, idx) => idx !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.title.trim() || !form.location.trim() || !form.waNumber.trim()) {
      setError('Judul, lokasi singkat, dan nomor WhatsApp PIC wajib diisi.');
      return;
    }

    if (form.availabilityStatus === 'Rented' && !form.rentedUntil) {
      setError('Tanggal berakhir sewa wajib diisi untuk status Rented.');
      return;
    }

    const payload = {
      ...form,
      availabilityStatus: form.availabilityStatus || 'Available',
      rentedUntil: form.availabilityStatus === 'Rented' ? form.rentedUntil : '',
      priceSale:
        form.status === 'Dijual' || form.status === 'Dijual & Disewa'
          ? Number(form.priceSale || 0)
          : 0,
      priceRent:
        form.status === 'Disewa' || form.status === 'Dijual & Disewa'
          ? Number(form.priceRent || 0)
          : 0,
      bedrooms: Number(form.bedrooms || 0),
      bathrooms: Number(form.bathrooms || 0),
      landArea: Number(form.landArea || 0),
      buildingArea: Number(form.buildingArea || 0),
      nearbyPlaces: form.nearbyPlaces
        .filter((p) => p.name.trim())
        .map((p) => ({ name: p.name.trim(), mapUrl: p.mapUrl.trim() })),
      photos: form.photos.length ? form.photos : [SAMPLE_PHOTO_URLS[0]],
    };

    try {
      setSaving(true);
      await onSave(payload);
    } catch (err) {
      if (err?.response?.status === 413) {
        setError('Ukuran foto terlalu besar. Kurangi jumlah foto atau gunakan foto berukuran lebih kecil.');
      } else {
        const msg = err?.response?.data?.error || err?.message || 'Gagal menyimpan properti.';
        const details = err?.response?.data?.details;
        setError(details ? `${msg} (${details})` : msg);
      }
    } finally {
      setSaving(false);
    }
  };

  const showSale = form.status === 'Dijual' || form.status === 'Dijual & Disewa';
  const showRent = form.status === 'Disewa' || form.status === 'Dijual & Disewa';

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth scroll="paper">
      <Box component="form" onSubmit={handleSubmit}>
        <DialogTitle sx={{ pr: 6 }}>
          {initialData ? 'Edit Properti' : 'Tambah Properti Baru'}
          <IconButton
            aria-label="close"
            onClick={onClose}
            sx={{ position: 'absolute', right: 12, top: 12 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 8 }}>
              <TextField
                label="Judul Properti"
                value={form.title}
                onChange={handleChange('title')}
                fullWidth
                required
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                select
                label="Tipe Listing"
                value={form.status}
                onChange={handleChange('status')}
                fullWidth
                required
              >
                <MenuItem value="Dijual">Dijual</MenuItem>
                <MenuItem value="Disewa">Disewa</MenuItem>
                <MenuItem value="Dijual & Disewa">Dijual & Disewa</MenuItem>
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, sm: form.availabilityStatus === 'Rented' ? 6 : 12 }}>
              <TextField
                select
                label="Status Ketersediaan"
                value={form.availabilityStatus}
                onChange={handleChange('availabilityStatus')}
                fullWidth
                required
              >
                <MenuItem value="Available">Available (Tersedia)</MenuItem>
                <MenuItem value="Rented">Rented (Sedang Disewa)</MenuItem>
                <MenuItem value="Sold">Sold (Terjual)</MenuItem>
              </TextField>
            </Grid>

            {form.availabilityStatus === 'Rented' && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Disewa Sampai Tanggal"
                  type="date"
                  value={form.rentedUntil}
                  onChange={handleChange('rentedUntil')}
                  fullWidth
                  required
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              </Grid>
            )}

            {showSale && (
              <Grid size={{ xs: 12, sm: showRent ? 6 : 12 }}>
                <TextField
                  label="Harga Jual (Rp)"
                  type="number"
                  value={form.priceSale}
                  onChange={handleChange('priceSale')}
                  fullWidth
                  required
                />
              </Grid>
            )}
            {showRent && (
              <Grid size={{ xs: 12, sm: showSale ? 6 : 12 }}>
                <TextField
                  label="Harga Sewa / Tahun (Rp)"
                  type="number"
                  value={form.priceRent}
                  onChange={handleChange('priceRent')}
                  fullWidth
                  required
                />
              </Grid>
            )}

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="No. yang Dihubungi (WhatsApp)"
                value={form.waNumber}
                onChange={handleChange('waNumber')}
                placeholder="081288990011 atau 6281288990011"
                helperText="Otomatis diarahkan ke WA saat konsumen klik Send a Message"
                fullWidth
                required
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Lokasi Singkat"
                value={form.location}
                onChange={handleChange('location')}
                placeholder="BSD City, Tangerang Selatan"
                fullWidth
                required
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Link Google Maps (Gratis)"
                value={form.gmapsUrl}
                onChange={handleChange('gmapsUrl')}
                placeholder="https://www.google.com/maps?q=BSD+City+Tangerang+Selatan"
                fullWidth
              />
            </Grid>

            <Grid size={{ xs: 6, sm: 2.4 }}>
              <TextField
                label="KT"
                type="number"
                value={form.bedrooms}
                onChange={handleChange('bedrooms')}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 2.4 }}>
              <TextField
                label="KM"
                type="number"
                value={form.bathrooms}
                onChange={handleChange('bathrooms')}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 2.4 }}>
              <TextField
                label="LT (m²)"
                type="number"
                value={form.landArea}
                onChange={handleChange('landArea')}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 2.4 }}>
              <TextField
                label="LB (m²)"
                type="number"
                value={form.buildingArea}
                onChange={handleChange('buildingArea')}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 2.4 }}>
              <TextField
                label="Dimensi"
                value={form.dimensions}
                onChange={handleChange('dimensions')}
                placeholder="8 × 16 m"
                fullWidth
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                label="Deskripsi Lengkap"
                value={form.description}
                onChange={handleChange('description')}
                multiline
                rows={3}
                fullWidth
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: 2.5 }} />

          {/* Nearby Places */}
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
            <Typography variant="subtitle1" fontWeight={700}>
              Nearby Places (Fasilitas Terdekat)
            </Typography>
            <Button size="small" startIcon={<AddIcon />} onClick={addNearbyRow}>
              Tambah Lokasi
            </Button>
          </Stack>
          <Stack spacing={1.25} sx={{ mb: 2 }}>
            {form.nearbyPlaces.map((place, idx) => (
              <Stack key={`nearby-row-${idx}`} direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="center">
                <TextField
                  size="small"
                  label="Nama Tempat"
                  value={place.name}
                  onChange={(e) => handleNearbyChange(idx, 'name', e.target.value)}
                  fullWidth
                />
                <TextField
                  size="small"
                  label="Link Google Maps (Opsional)"
                  value={place.mapUrl}
                  onChange={(e) => handleNearbyChange(idx, 'mapUrl', e.target.value)}
                  fullWidth
                />
                <IconButton
                  color="error"
                  onClick={() => removeNearbyRow(idx)}
                  disabled={form.nearbyPlaces.length === 1}
                >
                  <DeleteIcon />
                </IconButton>
              </Stack>
            ))}
          </Stack>

          <Divider sx={{ my: 2.5 }} />

          {/* Photos */}
          <Typography variant="subtitle1" fontWeight={700} gutterBottom>
            Foto Properti
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mb: 1.5 }}>
            <TextField
              size="small"
              label="Paste URL Foto"
              value={photoInput}
              onChange={(e) => setPhotoInput(e.target.value)}
              fullWidth
            />
            <Button variant="outlined" onClick={addPhotoUrl} sx={{ flexShrink: 0 }}>
              Tambah URL
            </Button>
            <Button
              variant="outlined"
              component="label"
              startIcon={<UploadFileIcon />}
              sx={{ flexShrink: 0 }}
            >
              Upload
              <input type="file" accept="image/*" multiple hidden onChange={handleFileUpload} />
            </Button>
            <Button variant="text" onClick={addSamplePhotos} sx={{ flexShrink: 0 }}>
              Contoh Foto
            </Button>
          </Stack>

          {form.photos.length > 0 && (
            <Stack direction="row" spacing={1.5} sx={{ overflowX: 'auto', pb: 1 }}>
              {form.photos.map((photo, idx) => (
                <Box key={`form-photo-${idx}`} sx={{ position: 'relative', flexShrink: 0 }}>
                  <Box
                    component="img"
                    src={photo}
                    alt={`Preview ${idx + 1}`}
                    sx={{
                      width: 110,
                      height: 80,
                      objectFit: 'cover',
                      borderRadius: 1.5,
                      border: '1px solid #cbd5e1',
                    }}
                  />
                  <IconButton
                    size="small"
                    onClick={() => removePhoto(idx)}
                    sx={{
                      position: 'absolute',
                      top: 2,
                      right: 2,
                      bgcolor: 'rgba(15, 23, 42, 0.72)',
                      color: '#fff',
                      '&:hover': { bgcolor: 'rgba(220, 38, 38, 0.9)' },
                    }}
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </Box>
              ))}
            </Stack>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} color="inherit" disabled={saving}>
            Batal
          </Button>
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? 'Menyimpan...' : initialData ? 'Simpan Perubahan' : 'Simpan Properti'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
