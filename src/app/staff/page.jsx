'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import {
  Alert,
  AppBar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Grid,
  InputAdornment,
  Paper,
  Stack,
  Tab,
  Tabs,
  TextField,
  Toolbar,
  Typography,
} from '@mui/material';
import LockIcon from '@mui/icons-material/Lock';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import AddIcon from '@mui/icons-material/Add';
import LogoutIcon from '@mui/icons-material/Logout';
import SearchIcon from '@mui/icons-material/Search';
import PropertyCard from '@/components/PropertyCard';
import PropertyFormDialog from '@/components/PropertyFormDialog';

const STATUS_OPTIONS = ['Semua', 'Dijual', 'Disewa', 'Dijual & Disewa'];

export default function StaffPortalPage() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [gateUnlocked, setGateUnlocked] = useState(false);
  const [user, setUser] = useState(null);

  // Stage 1: Security Gate
  const [gatePassword, setGatePassword] = useState('');
  const [gateError, setGateError] = useState('');

  // Stage 2: Login / Register
  const [authTab, setAuthTab] = useState(0);
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Stage 3: Dashboard CRUD
  const [properties, setProperties] = useState([]);
  const [loadingProps, setLoadingProps] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [formOpen, setFormOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [notice, setNotice] = useState('');

  const checkSession = useCallback(async () => {
    try {
      setCheckingAuth(true);
      const { data } = await axios.get('/api/staff/auth/me');
      setGateUnlocked(Boolean(data.gateUnlocked));
      setUser(data.user || null);
    } catch {
      setGateUnlocked(false);
      setUser(null);
    } finally {
      setCheckingAuth(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const fetchProperties = useCallback(async () => {
    try {
      setLoadingProps(true);
      const { data } = await axios.get('/api/properties');
      setProperties(data.properties || []);
    } catch (err) {
      console.error('Gagal memuat data staff:', err);
    } finally {
      setLoadingProps(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchProperties();
    }
  }, [user, fetchProperties]);

  const handleUnlockGate = async (e) => {
    e.preventDefault();
    setGateError('');
    try {
      await axios.post('/api/staff/gate', { password: gatePassword });
      setGateUnlocked(true);
      setGatePassword('');
    } catch (err) {
      setGateError(err?.response?.data?.error || 'Password gerbang salah.');
    }
  };

  const handleLockGate = async () => {
    await axios.delete('/api/staff/gate');
    setGateUnlocked(false);
    setAuthError('');
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      setAuthBusy(true);
      const endpoint = authTab === 0 ? '/api/staff/auth/login' : '/api/staff/auth/register';
      const payload =
        authTab === 0
          ? { email: authForm.email, password: authForm.password }
          : authForm;
      const { data } = await axios.post(endpoint, payload);
      setUser(data.user);
      setAuthForm({ name: '', email: '', password: '' });
    } catch (err) {
      setAuthError(err?.response?.data?.error || 'Autentikasi gagal.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleDemoFill = () => {
    setAuthTab(0);
    setAuthForm({ name: '', email: 'staff@huniankita.id', password: 'staff123' });
  };

  const handleLogout = async () => {
    await axios.post('/api/staff/auth/logout');
    setUser(null);
    setGateUnlocked(false);
    setProperties([]);
  };

  const handleSaveProperty = async (payload) => {
    if (editingProperty) {
      await axios.put(`/api/properties/${editingProperty.id}`, payload);
      setNotice('Properti berhasil diperbarui.');
    } else {
      await axios.post('/api/properties', payload);
      setNotice('Properti baru berhasil ditambahkan.');
    }
    setFormOpen(false);
    setEditingProperty(null);
    await fetchProperties();
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await axios.delete(`/api/properties/${deleteTarget.id}`);
    setDeleteTarget(null);
    setNotice('Properti berhasil dihapus.');
    await fetchProperties();
  };

  const stats = useMemo(() => {
    const total = properties.length;
    const jual = properties.filter((p) => p.status === 'Dijual').length;
    const sewa = properties.filter((p) => p.status === 'Disewa').length;
    const both = properties.filter((p) => p.status === 'Dijual & Disewa').length;
    return { total, jual, sewa, both };
  }, [properties]);

  const filteredProperties = useMemo(() => {
    const q = search.trim().toLowerCase();
    return properties.filter((p) => {
      const matchStatus = statusFilter === 'Semua' || p.status === statusFilter;
      const matchQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [properties, search, statusFilter]);

  if (checkingAuth) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  // Stage 1: Security Gate
  if (!gateUnlocked) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: '#0f172a',
          p: 2,
        }}
      >
        <Card sx={{ maxWidth: 420, width: '100%', p: 1.5 }}>
          <CardContent>
            <Stack alignItems="center" spacing={1} sx={{ mb: 3 }}>
              <Box sx={{ p: 1.5, borderRadius: '50%', bgcolor: '#f0fdfa', color: 'primary.main' }}>
                <LockIcon fontSize="large" />
              </Box>
              <Typography variant="h5" textAlign="center">
                Security Gate
              </Typography>
              <Typography variant="body2" color="text.secondary" textAlign="center">
                Portal Internal Staff HunianKita. Masukkan password akses perusahaan untuk melanjutkan.
              </Typography>
            </Stack>

            {gateError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {gateError}
              </Alert>
            )}

            <Box component="form" onSubmit={handleUnlockGate}>
              <TextField
                fullWidth
                type="password"
                label="Password Gerbang"
                value={gatePassword}
                onChange={(e) => setGatePassword(e.target.value)}
                required
                sx={{ mb: 2 }}
              />
              <Button fullWidth type="submit" variant="contained" size="large" startIcon={<LockOpenIcon />}>
                Buka Gerbang
              </Button>
            </Box>

            <Typography variant="caption" color="text.secondary" display="block" textAlign="center" sx={{ mt: 2 }}>
              Default demo: <strong>ADMIN2026</strong>
            </Typography>
          </CardContent>
        </Card>
      </Box>
    );
  }

  // Stage 2: Staff Login / Register
  if (!user) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: '#f1f5f9',
          p: 2,
        }}
      >
        <Card sx={{ maxWidth: 440, width: '100%', p: 1.5 }}>
          <CardContent>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <AdminPanelSettingsIcon color="primary" />
                <Typography variant="h6">Portal Staff</Typography>
              </Stack>
              <Button size="small" color="inherit" startIcon={<LockIcon />} onClick={handleLockGate}>
                Kunci Gerbang
              </Button>
            </Stack>

            <Tabs
              value={authTab}
              onChange={(_, v) => {
                setAuthTab(v);
                setAuthError('');
              }}
              variant="fullWidth"
              sx={{ mb: 2.5 }}
            >
              <Tab label="Login" />
              <Tab label="Register" />
            </Tabs>

            {authError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {authError}
              </Alert>
            )}

            <Box component="form" onSubmit={handleAuthSubmit}>
              <Stack spacing={2}>
                {authTab === 1 && (
                  <TextField
                    label="Nama Lengkap"
                    value={authForm.name}
                    onChange={(e) => setAuthForm((p) => ({ ...p, name: e.target.value }))}
                    required
                    fullWidth
                  />
                )}
                <TextField
                  label="Email Staff"
                  type="email"
                  value={authForm.email}
                  onChange={(e) => setAuthForm((p) => ({ ...p, email: e.target.value }))}
                  required
                  fullWidth
                />
                <TextField
                  label="Password"
                  type="password"
                  value={authForm.password}
                  onChange={(e) => setAuthForm((p) => ({ ...p, password: e.target.value }))}
                  required
                  fullWidth
                />
                <Button type="submit" variant="contained" size="large" disabled={authBusy}>
                  {authBusy ? 'Memproses...' : authTab === 0 ? 'Masuk ke Dashboard' : 'Daftar Akun Staff'}
                </Button>
              </Stack>
            </Box>

            <Box sx={{ mt: 2.5, pt: 2, borderTop: '1px solid #e2e8f0', textAlign: 'center' }}>
              <Button size="small" variant="text" onClick={handleDemoFill}>
                Isi Akun Demo (staff@huniankita.id / staff123)
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Box>
    );
  }

  // Stage 3: Staff Dashboard & CRUD
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="sticky" color="secondary" elevation={1}>
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ justifyContent: 'space-between', gap: 2 }}>
            <Stack direction="row" spacing={1.25} alignItems="center">
              <AdminPanelSettingsIcon sx={{ color: 'primary.light' }} />
              <Box>
                <Typography variant="h6" sx={{ lineHeight: 1.1 }}>
                  HunianKita Staff
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.8 }}>
                  {user.name} ({user.email})
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" spacing={1.5}>
              <Button
                variant="contained"
                color="primary"
                startIcon={<AddIcon />}
                onClick={() => {
                  setEditingProperty(null);
                  setFormOpen(true);
                }}
              >
                Tambah Properti
              </Button>
              <Button
                variant="outlined"
                color="inherit"
                startIcon={<LogoutIcon />}
                onClick={handleLogout}
              >
                Logout
              </Button>
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        {notice && (
          <Alert severity="success" onClose={() => setNotice('')} sx={{ mb: 3 }}>
            {notice}
          </Alert>
        )}

        {/* Stats */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid size={{ xs: 6, md: 3 }}>
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="caption" color="text.secondary" fontWeight={600}>
                TOTAL PROPERTI
              </Typography>
              <Typography variant="h4" color="secondary.main">
                {stats.total}
              </Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="caption" color="text.secondary" fontWeight={600}>
                DIJUAL
              </Typography>
              <Typography variant="h4" color="success.main">
                {stats.jual}
              </Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="caption" color="text.secondary" fontWeight={600}>
                DISEWA
              </Typography>
              <Typography variant="h4" color="info.main">
                {stats.sewa}
              </Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="caption" color="text.secondary" fontWeight={600}>
                DIJUAL &amp; DISEWA
              </Typography>
              <Typography variant="h4" color="warning.main">
                {stats.both}
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* Search & Filter */}
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'stretch', md: 'center' }}
          spacing={2}
          sx={{ mb: 3 }}
        >
          <TextField
            size="small"
            placeholder="Cari properti..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ minWidth: { md: 320 }, bgcolor: '#ffffff' }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}
          />
          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
            {STATUS_OPTIONS.map((opt) => (
              <Chip
                key={opt}
                label={opt}
                color={statusFilter === opt ? 'primary' : 'default'}
                variant={statusFilter === opt ? 'filled' : 'outlined'}
                onClick={() => setStatusFilter(opt)}
                sx={{ fontWeight: 600 }}
              />
            ))}
          </Stack>
        </Stack>

        {/* List */}
        {loadingProps ? (
          <Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
            <CircularProgress />
          </Box>
        ) : filteredProperties.length === 0 ? (
          <Paper variant="outlined" sx={{ py: 8, textAlign: 'center', color: 'text.secondary' }}>
            <Typography variant="h6">Tidak ada properti ditemukan</Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              Tambahkan properti baru untuk mulai mengelola katalog.
            </Typography>
          </Paper>
        ) : (
          <Grid container spacing={3}>
            {filteredProperties.map((property) => (
              <Grid key={property.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <PropertyCard
                  property={property}
                  onEdit={(prop) => {
                    setEditingProperty(prop);
                    setFormOpen(true);
                  }}
                  onDelete={setDeleteTarget}
                />
              </Grid>
            ))}
          </Grid>
        )}
      </Container>

      {/* Add/Edit Dialog */}
      <PropertyFormDialog
        open={formOpen}
        initialData={editingProperty}
        onClose={() => {
          setFormOpen(false);
          setEditingProperty(null);
        }}
        onSave={handleSaveProperty}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)}>
        <DialogTitle>Hapus Properti?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Apakah Anda yakin ingin menghapus <strong>{deleteTarget?.title}</strong>? Tindakan ini tidak dapat dibatalkan.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)} color="inherit">
            Batal
          </Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained">
            Hapus
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
