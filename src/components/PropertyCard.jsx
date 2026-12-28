'use client';

import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  CardMedia,
  Chip,
  Stack,
  Typography,
  Button,
  CardActions,
} from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import BedIcon from '@mui/icons-material/Bed';
import BathtubIcon from '@mui/icons-material/Bathtub';
import SquareFootIcon from '@mui/icons-material/SquareFoot';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { formatRupiah, getStatusColor } from '@/lib/format';

const FALLBACK_PHOTO =
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80';

export default function PropertyCard({ property, onSelect, onEdit, onDelete }) {
  const coverPhoto = property.photos?.[0] || FALLBACK_PHOTO;

  const content = (
    <>
      <Box sx={{ position: 'relative' }}>
        <CardMedia
          component="img"
          height="210"
          image={coverPhoto}
          alt={property.title}
          sx={{ objectFit: 'cover' }}
        />
        <Chip
          label={property.status}
          color={getStatusColor(property.status)}
          size="small"
          sx={{
            position: 'absolute',
            top: 12,
            left: 12,
            fontWeight: 700,
            boxShadow: 1,
          }}
        />
      </Box>
      <CardContent sx={{ flexGrow: 1, pb: 1.5 }}>
        <Typography variant="h6" gutterBottom sx={{ fontSize: '1.02rem', lineHeight: 1.35 }}>
          {property.title}
        </Typography>

        <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mb: 1.5, color: 'text.secondary' }}>
          <LocationOnIcon fontSize="small" color="primary" />
          <Typography variant="body2" noWrap>
            {property.location}
          </Typography>
        </Stack>

        <Stack spacing={0.5} sx={{ mb: 1.5 }}>
          {(property.status === 'Dijual' || property.status === 'Dijual & Disewa') && (
            <Typography variant="subtitle1" color="primary.dark" fontWeight={700}>
              {formatRupiah(property.priceSale)}
              <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 0.75 }}>
                (Jual)
              </Typography>
            </Typography>
          )}
          {(property.status === 'Disewa' || property.status === 'Dijual & Disewa') && (
            <Typography variant="subtitle2" color="info.dark" fontWeight={700}>
              {formatRupiah(property.priceRent)}
              <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 0.75 }}>
                / tahun (Sewa)
              </Typography>
            </Typography>
          )}
        </Stack>

        <Stack
          direction="row"
          spacing={2}
          sx={{
            pt: 1.25,
            borderTop: '1px solid #e2e8f0',
            color: 'text.secondary',
          }}
        >
          <Stack direction="row" spacing={0.5} alignItems="center">
            <BedIcon fontSize="small" />
            <Typography variant="caption" fontWeight={600}>
              {property.bedrooms} KT
            </Typography>
          </Stack>
          <Stack direction="row" spacing={0.5} alignItems="center">
            <BathtubIcon fontSize="small" />
            <Typography variant="caption" fontWeight={600}>
              {property.bathrooms} KM
            </Typography>
          </Stack>
          <Stack direction="row" spacing={0.5} alignItems="center">
            <SquareFootIcon fontSize="small" />
            <Typography variant="caption" fontWeight={600}>
              LT {property.landArea} / LB {property.buildingArea} m²
            </Typography>
          </Stack>
        </Stack>
      </CardContent>
    </>
  );

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {onSelect ? (
        <CardActionArea onClick={() => onSelect(property)} sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>
          {content}
        </CardActionArea>
      ) : (
        <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>{content}</Box>
      )}

      {(onEdit || onDelete) && (
        <CardActions sx={{ px: 2, pb: 2, pt: 0, justifyContent: 'space-between' }}>
          {onEdit && (
            <Button
              size="small"
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={() => onEdit(property)}
            >
              Edit
            </Button>
          )}
          {onDelete && (
            <Button
              size="small"
              variant="outlined"
              color="error"
              startIcon={<DeleteIcon />}
              onClick={() => onDelete(property)}
            >
              Hapus
            </Button>
          )}
        </CardActions>
      )}
    </Card>
  );
}
