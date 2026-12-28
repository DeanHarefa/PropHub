'use client';

import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import {
  AppBar,
  Box,
  Chip,
  CircularProgress,
  Container,
  Grid,
  InputAdornment,
  Stack,
  TextField,
  Toolbar,
  Typography,
} from '@mui/material';
import HomeWorkIcon from '@mui/icons-material/HomeWork';
import SearchIcon from '@mui/icons-material/Search';
import PropertyCard from '@/components/PropertyCard';
import PropertyDetailModal from '@/components/PropertyDetailModal';

const STATUS_OPTIONS = ['Semua', 'Dijual', 'Disewa', 'Dijual & Disewa'];

export default function ConsumerPortalPage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('Semua');
  const [selectedProperty, setSelectedProperty] = useState(null);

  const fetchProperties = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await axios.get('/api/properties', {
        params: { search, status },
      });
      setProperties(data.properties || []);
    } catch (err) {
      console.error('Gagal memuat katalog:', err);
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProperties();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchProperties]);

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      {/* Public Header — intentionally NO link/button to /staff */}
      <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: '1px solid #e2e8f0' }}>
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ gap: 1.5 }}>
            <HomeWorkIcon color="primary" sx={{ fontSize: 30 }} />
            <Box>
              <Typography variant="h6" color="secondary.main" sx={{ lineHeight: 1.1 }}>
                HunianKita
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Katalog Jual Beli &amp; Sewa Rumah
              </Typography>
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Hero Section */}
      <Box
        sx={{
          bgcolor: 'primary.dark',
          color: '#ffffff',
          py: { xs: 5, md: 7 },
          mb: 4,
          backgroundImage: 'linear-gradient(135deg, #0f766e 0%, #115e59 60%, #0f172a 100%)',
        }}
      >
        <Container maxWidth="lg">
          <Typography variant="h4" gutterBottom sx={{ maxWidth: 680 }}>
            Temukan Rumah Impian untuk Keluarga Anda
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.9, maxWidth: 620, mb: 3 }}>
            Jelajahi pilihan hunian terbaik untuk dibeli maupun disewa. Lihat lokasi di Google Maps dan hubungi PIC langsung via WhatsApp tanpa perlu registrasi.
          </Typography>

          <TextField
            fullWidth
            placeholder="Cari berdasarkan judul atau lokasi (contoh: BSD City, Cipete, Ubud)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{
              maxWidth: 680,
              bgcolor: '#ffffff',
              borderRadius: 2,
              '& .MuiOutlinedInput-root': { borderRadius: 2 },
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="primary" />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Container>
      </Box>

      {/* Catalog */}
      <Container maxWidth="lg" sx={{ flexGrow: 1, pb: 8 }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={2}
          sx={{ mb: 3 }}
        >
          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
            {STATUS_OPTIONS.map((opt) => (
              <Chip
                key={opt}
                label={opt}
                color={status === opt ? 'primary' : 'default'}
                variant={status === opt ? 'filled' : 'outlined'}
                onClick={() => setStatus(opt)}
                sx={{ fontWeight: 600 }}
              />
            ))}
          </Stack>
          <Typography variant="body2" color="text.secondary">
            Menampilkan <strong>{properties.length}</strong> properti
          </Typography>
        </Stack>

        {loading ? (
          <Box sx={{ py: 10, display: 'flex', justifyContent: 'center' }}>
            <CircularProgress />
          </Box>
        ) : properties.length === 0 ? (
          <Box sx={{ py: 10, textAlign: 'center', color: 'text.secondary' }}>
            <HomeWorkIcon sx={{ fontSize: 56, opacity: 0.35, mb: 1 }} />
            <Typography variant="h6" gutterBottom>
              Belum ada properti yang cocok
            </Typography>
            <Typography variant="body2">
              Coba ubah kata kunci pencarian atau pilih filter status lain.
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {properties.map((property) => (
              <Grid key={property.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <PropertyCard property={property} onSelect={setSelectedProperty} />
              </Grid>
            ))}
          </Grid>
        )}
      </Container>

      {/* Footer */}
      <Box component="footer" sx={{ py: 3, borderTop: '1px solid #e2e8f0', bgcolor: '#ffffff' }}>
        <Container maxWidth="lg">
          <Typography variant="body2" color="text.secondary" textAlign="center">
            © {new Date().getFullYear()} HunianKita. Semua hak dilindungi.
          </Typography>
        </Container>
      </Box>

      {/* Property Detail Modal */}
      <PropertyDetailModal
        property={selectedProperty}
        open={Boolean(selectedProperty)}
        onClose={() => setSelectedProperty(null)}
      />
    </Box>
  );
}
