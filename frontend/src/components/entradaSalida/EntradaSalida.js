import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../Layout';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
  Snackbar,
  Skeleton,
  TablePagination,
  alpha,
  useTheme,
  useMediaQuery,
  Button,
  Stack
} from '@mui/material';
import {
  Login as LoginIcon,
  Logout as LogoutIcon,
  Person as PersonIcon,
  CalendarToday as CalendarIcon,
  People as PeopleIcon,
  Assessment as AssessmentIcon
} from '@mui/icons-material';
import api from '../../utils/api';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const EntradaSalida = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Estados
  const [registros, setRegistros] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  
  // Estados de paginación y filtros
  const [page, setPage] = useState(0);
  const [limit, setLimit] = useState(10);
  const [totalRegistros, setTotalRegistros] = useState(0);
  const [searchRut, setSearchRut] = useState('');
  const [filterTipo, setFilterTipo] = useState('');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');

  // Estadísticas
  const [estadisticas, setEstadisticas] = useState({
    totales: {
      registros: 0,
      entradas: 0,
      salidas: 0,
      personasUnicas: 0
    },
    hoy: {
      registros: 0,
      entradas: 0,
      salidas: 0
    }
  });

  // Función para cargar registros
  const fetchRegistros = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = new URLSearchParams({
        page: (page + 1).toString(),
        limit: limit.toString()
      });

      if (searchRut) params.append('rut', searchRut);
      if (filterTipo) params.append('tipo', filterTipo);
      if (fechaInicio) params.append('fechaInicio', fechaInicio);
      if (fechaFin) params.append('fechaFin', fechaFin);

      const response = await api.get(`/api/entrada-salida?${params}`);
      
      if (response.data.success) {
        setRegistros(response.data.data || []);
        setTotalRegistros(response.data.pagination?.total || 0);
      }
    } catch (err) {
      console.error('Error cargando registros:', err);
      setError(err.response?.data?.message || 'Error al cargar los registros');
    } finally {
      setLoading(false);
    }
  }, [page, limit, searchRut, filterTipo, fechaInicio, fechaFin]);

  // Cargar datos iniciales
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetchRegistros();
      fetchEstadisticas();
    } else {
      setError('Usuario no autenticado');
    }
  }, [fetchRegistros]);

  // Función para cargar estadísticas
  const fetchEstadisticas = async () => {
    try {
      const response = await api.get('/api/entrada-salida/stats?dias=7');
      
      if (response.data.success) {
        setEstadisticas(response.data.data);
      }
    } catch (err) {
      console.error('Error cargando estadísticas:', err);
    }
  };

  // Manejadores de eventos
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setLimit(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSearch = () => {
    setPage(0);
    fetchRegistros();
  };

  const handleClearFilters = () => {
    setSearchRut('');
    setFilterTipo('');
    setFechaInicio('');
    setFechaFin('');
    setPage(0);
  };

  const formatFecha = (fecha) => {
    if (!fecha) return '-';
    try {
      return format(new Date(fecha), "dd/MM/yyyy HH:mm:ss", { locale: es });
    } catch {
      return fecha;
    }
  };

  const getNombreCompleto = (registro) => {
    if (registro.residente && registro.residente.nombre) {
      const apellido = registro.residente.apellido_paterno || registro.residente.apellido || '';
      return `${registro.residente.nombre} ${apellido}`.trim();
    }
    return 'Desconocido';
  };

  const getChipColor = (tipo) => {
    return tipo === 'ENTRADA' ? 'success' : 'warning';
  };

  const getChipIcon = (tipo) => {
    return tipo === 'ENTRADA' ? <LoginIcon fontSize="small" /> : <LogoutIcon fontSize="small" />;
  };

  return (
    <Layout>
      <Box sx={{ p: isMobile ? 2 : 3 }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" gutterBottom fontWeight="bold">
            Control de Entrada y Salida
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Registro de entradas y salidas del personal
          </Typography>
        </Box>

        {/* Tarjetas de Estadísticas */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ height: '100%', background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(theme.palette.primary.main, 0.2)} 100%)` }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <AssessmentIcon sx={{ mr: 1, color: 'primary.main' }} />
                  <Typography variant="body2" color="text.secondary">
                    Total Registros (7d)
                  </Typography>
                </Box>
                <Typography variant="h4" fontWeight="bold">
                  {estadisticas.totales?.registros || 0}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ height: '100%', background: `linear-gradient(135deg, ${alpha(theme.palette.success.main, 0.1)} 0%, ${alpha(theme.palette.success.main, 0.2)} 100%)` }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <LoginIcon sx={{ mr: 1, color: 'success.main' }} />
                  <Typography variant="body2" color="text.secondary">
                    Entradas Hoy
                  </Typography>
                </Box>
                <Typography variant="h4" fontWeight="bold" color="success.main">
                  {estadisticas.hoy?.entradas || 0}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ height: '100%', background: `linear-gradient(135deg, ${alpha(theme.palette.warning.main, 0.1)} 0%, ${alpha(theme.palette.warning.main, 0.2)} 100%)` }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <LogoutIcon sx={{ mr: 1, color: 'warning.main' }} />
                  <Typography variant="body2" color="text.secondary">
                    Salidas Hoy
                  </Typography>
                </Box>
                <Typography variant="h4" fontWeight="bold" color="warning.main">
                  {estadisticas.hoy?.salidas || 0}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ height: '100%', background: `linear-gradient(135deg, ${alpha(theme.palette.info.main, 0.1)} 0%, ${alpha(theme.palette.info.main, 0.2)} 100%)` }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <PeopleIcon sx={{ mr: 1, color: 'info.main' }} />
                  <Typography variant="body2" color="text.secondary">
                    Personas Únicas (7d)
                  </Typography>
                </Box>
                <Typography variant="h4" fontWeight="bold" color="info.main">
                  {estadisticas.totales?.personasUnicas || 0}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Filtros */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Filtros de Búsqueda
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  fullWidth
                  size="small"
                  label="Buscar por RUT"
                  value={searchRut}
                  onChange={(e) => setSearchRut(e.target.value)}
                  placeholder="Ej: 12345678-9"
                />
              </Grid>
              
              <Grid item xs={12} sm={6} md={2}>
                <FormControl fullWidth size="small">
                  <InputLabel>Tipo</InputLabel>
                  <Select
                    value={filterTipo}
                    label="Tipo"
                    onChange={(e) => setFilterTipo(e.target.value)}
                  >
                    <MenuItem value="">Todos</MenuItem>
                    <MenuItem value="ENTRADA">Entrada</MenuItem>
                    <MenuItem value="SALIDA">Salida</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6} md={2}>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  label="Desde"
                  value={fechaInicio}
                  onChange={(e) => setFechaInicio(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

              <Grid item xs={12} sm={6} md={2}>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  label="Hasta"
                  value={fechaFin}
                  onChange={(e) => setFechaFin(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

              <Grid item xs={12} sm={12} md={3}>
                <Stack direction="row" spacing={1}>
                  <Button 
                    variant="contained" 
                    onClick={handleSearch}
                    fullWidth
                  >
                    Buscar
                  </Button>
                  <Button 
                    variant="outlined" 
                    onClick={handleClearFilters}
                    fullWidth
                  >
                    Limpiar
                  </Button>
                </Stack>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Tabla de Registros */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Registros de Entrada/Salida
            </Typography>
            
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            <TableContainer component={Paper} variant="outlined">
              <Table size={isMobile ? 'small' : 'medium'}>
                <TableHead>
                  <TableRow sx={{ backgroundColor: alpha(theme.palette.primary.main, 0.1) }}>
                    <TableCell><strong>Nombre</strong></TableCell>
                    <TableCell><strong>Apellido</strong></TableCell>
                    <TableCell><strong>Tipo</strong></TableCell>
                    <TableCell><strong>Fecha y Hora</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    [...Array(limit)].map((_, index) => (
                      <TableRow key={index}>
                        <TableCell><Skeleton /></TableCell>
                        <TableCell><Skeleton /></TableCell>
                        <TableCell><Skeleton /></TableCell>
                        <TableCell><Skeleton /></TableCell>
                      </TableRow>
                    ))
                  ) : registros.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} align="center">
                        <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                          No se encontraron registros
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    registros.map((registro) => (
                      <TableRow key={registro.id} hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <PersonIcon sx={{ mr: 1, fontSize: 20, color: 'text.secondary' }} />
                            {registro.residente?.nombre || 'Desconocido'}
                          </Box>
                        </TableCell>
                        <TableCell>
                          {registro.residente?.apellido_paterno || registro.residente?.apellido || '-'}
                        </TableCell>
                        <TableCell>
                          <Chip
                            icon={getChipIcon(registro.i_o)}
                            label={registro.i_o}
                            color={getChipColor(registro.i_o)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <CalendarIcon sx={{ mr: 1, fontSize: 20, color: 'text.secondary' }} />
                            {formatFecha(registro.fecha)}
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <TablePagination
              component="div"
              count={totalRegistros}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={limit}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[10, 25, 50, 100]}
              labelRowsPerPage="Filas por página:"
              labelDisplayedRows={({ from, to, count }) => 
                `${from}-${to} de ${count !== -1 ? count : `más de ${to}`}`
              }
            />
          </CardContent>
        </Card>

        {/* Snackbar para notificaciones */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert
            onClose={() => setSnackbar({ ...snackbar, open: false })}
            severity={snackbar.severity}
            sx={{ width: '100%' }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </Layout>
  );
};

export default EntradaSalida;

