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
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { formatRupiah, getRentalCountdown, getStatusColor } from '@/lib/format';

const FALLBACK_PHOTO =
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80';

export default function PropertyCard({ property, onSelect, onEdit, onDelete }) {
  const coverPhoto = property.photos?.[0] || FALLBACK_PHOTO;
  const availability = property.availabilityStatus || 'Available';
  const isUnavailable = availability === 'Rented' || availability === 'Sold';
  const isStaffView = Boolean(onEdit || onDelete);
  const isConsumerDisabled = !isStaffView && isUnavailable;
  const countdown = availability === 'Rented' ? getRentalCountdown(property.rentedUntil) : null;

  const availabilityColor =
    availability === 'Sold' ? 'error' : availability === 'Rented' ? 'warning' : 'success';

  const content = (
    <>
      <Box
        sx={{
          position: 'relative',
          height: 220,
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: '#f1f5f9',
        }}
      >
        {/* Blurred ambient backdrop so portrait/landscape photos never show awkward empty bars */}
        <Box
          component="img"
          src={coverPhoto}
          alt=""
          aria-hidden="true"
          sx={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: isConsumerDisabled
              ? 'blur(18px) grayscale(45%) brightness(0.65)'
              : 'blur(18px) brightness(0.88)',
            transform: 'scale(1.15)',
          }}
        />
        <CardMedia
          component="img"
          image={coverPhoto}
          alt={property.title}
          sx={{
            position: 'relative',
            zIndex: 1,
            maxWidth: '100%',
            maxHeight: '100%',
            width: 'auto',
            height: 'auto',
            objectFit: 'contain',
            filter: isConsumerDisabled ? 'grayscale(45%) brightness(0.7)' : 'none',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)',
          }}
        />
        <Chip
          label={property.status}
          color={getStatusColor(property.status)}
          size="small"
          sx={{
            position: 'absolute',
            top: 12,
            left: 12,
            zIndex: 2,
            fontWeight: 700,
            boxShadow: 1,
          }}
        />
        {isStaffView && (
          <Chip
            label={availability}
            color={availabilityColor}
            size="small"
            sx={{
              position: 'absolute',
              top: 12,
              right: 12,
              zIndex: 2,
              fontWeight: 700,
              boxShadow: 1,
            }}
          />
        )}
        {isConsumerDisabled && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              zIndex: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: 'rgba(15, 23, 42, 0.42)',
            }}
          >
            <Chip
              label={availability.toUpperCase()}
              color={availability === 'Sold' ? 'error' : 'warning'}
              sx={{
                fontWeight: 800,
                fontSize: '0.9rem',
                letterSpacing: 1.5,
                px: 1.5,
                height: 34,
                boxShadow: 3,
              }}
            />
          </Box>
        )}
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

        {isStaffView && countdown && (
          <Box
            sx={{
              mt: 1.5,
              px: 1.25,
              py: 0.75,
              borderRadius: 1.5,
              bgcolor: countdown.expired ? '#fef2f2' : '#fffbeb',
              border: '1px solid',
              borderColor: countdown.expired ? '#fecaca' : '#fde68a',
              display: 'flex',
              alignItems: 'center',
              gap: 0.75,
            }}
          >
            <AccessTimeIcon
              sx={{ fontSize: 16, color: countdown.expired ? 'error.main' : 'warning.dark' }}
            />
            <Typography
              variant="caption"
              fontWeight={700}
              sx={{ color: countdown.expired ? 'error.dark' : 'warning.dark' }}
            >
              {countdown.text} (s/d {countdown.dateText})
            </Typography>
          </Box>
        )}
      </CardContent>
    </>
  );

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        opacity: isConsumerDisabled ? 0.85 : 1,
      }}
    >
      {onSelect ? (
        <CardActionArea
          onClick={() => !isConsumerDisabled && onSelect(property)}
          disabled={isConsumerDisabled}
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'stretch',
            cursor: isConsumerDisabled ? 'not-allowed' : 'pointer',
          }}
        >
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
