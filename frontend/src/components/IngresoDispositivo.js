import React, { useState, useEffect, useRef } from 'react';
import Layout from './Layout';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Avatar,
  Alert,
  Snackbar,
  Paper,
  useTheme,
  alpha,
  TablePagination,
  CircularProgress,
  InputAdornment,
  Chip,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  PhotoCamera,
  Search,
  Refresh as RefreshIcon,
  Face,
  Person,
  CheckCircle as CheckCircleIcon,
  PersonOff,
  Block,
  FilterList,
  RadioButtonChecked,
} from '@mui/icons-material';
import api from '../utils/api';

const IngresoDispositivo = () => {
  const theme = useTheme();
  const [personas, setPersonas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPerson, setEditingPerson] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [errorMessage, setErrorMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTipoDocumento, setFilterTipoDocumento] = useState('');
  const [filterEstado, setFilterEstado] = useState('');
  const [pagination, setPagination] = useState({
    page: 0,
    rowsPerPage: 10,
    total: 0
  });

  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    tipoDocumento: 'RUN',
    numeroDocumento: '',
    foto: null,
    fotoPreview: null,
    debugValue: '',
  });

  const [modalMode, setModalMode] = useState('search');
  const lectorInputRef = useRef(null);

  const tiposDocumento = [
    { value: 'RUN', label: 'RUN' },
    { value: 'PASAPORTE', label: 'Pasaporte' },
    { value: 'DNI', label: 'DNI' },
  ];

  const [estadisticas, setEstadisticas] = useState({
    total_personas: 0,
    personas_activas: 0,
    personas_inactivas: 0,
    personas_suspendidas: 0
  });

  useEffect(() => {
    cargarPersonas();
    fetchEstadisticas();
  }, []);

  useEffect(() => {
    console.log('🔍 errorMessage cambió:', errorMessage);
  }, [errorMessage]);

  const fetchEstadisticas = async () => {
    try {
      console.log('📊 Iniciando fetch de estadísticas de personas...');
      const response = await api.get('/api/enrolamiento/personas/estadisticas');
      console.log('📊 Respuesta de estadísticas de personas:', response.data);
      
      if (response.data && response.data.success) {
        const data = response.data.data || {};
        console.log('📊 Datos recibidos del backend:', data);
        setEstadisticas({
          total_personas: data.total_personas || 0,
          personas_activas: data.personas_activas || 0,
          personas_inactivas: data.personas_inactivas || 0,
          personas_suspendidas: data.personas_pendientes || 0
        });
        console.log('✅ Estadísticas de personas actualizadas:', data);
      } else {
        console.warn('⚠️ Estadísticas de personas sin éxito:', response.data);
        setEstadisticas({
          total_personas: 0,
          personas_activas: 0,
          personas_inactivas: 0,
          personas_suspendidas: 0
        });
      }
    } catch (error) {
      console.error('❌ Error obteniendo estadísticas de personas:', error);
      setEstadisticas({
        total_personas: 0,
        personas_activas: 0,
        personas_inactivas: 0,
        personas_suspendidas: 0
      });
    }
  };

  useEffect(() => {
    if (dialogOpen && lectorInputRef.current) {
      setTimeout(() => {
        lectorInputRef.current.focus();
      }, 100);
    }
  }, [dialogOpen]);

  useEffect(() => {
    if (dialogOpen && modalMode === 'search') {
      const focusInput = () => {
        if (lectorInputRef.current) {
          lectorInputRef.current.focus();
          console.log('🎯 Foco establecido en input del lector');
        }
      };

      focusInput();
      setTimeout(focusInput, 100);
      setTimeout(focusInput, 300);
      setTimeout(focusInput, 500);

      const interval = setInterval(() => {
        if (lectorInputRef.current && document.activeElement !== lectorInputRef.current) {
          lectorInputRef.current.focus();
          console.log('🎯 Foco recuperado en input del lector');
        }
      }, 50);

      const handleFocusChange = () => {
        if (lectorInputRef.current && document.activeElement !== lectorInputRef.current) {
          setTimeout(() => {
            if (lectorInputRef.current) {
              lectorInputRef.current.focus();
              console.log('🎯 Foco restaurado después de cambio global');
            }
          }, 10);
        }
      };

      const handleClick = () => {
        setTimeout(() => {
          if (lectorInputRef.current && document.activeElement !== lectorInputRef.current) {
            lectorInputRef.current.focus();
            console.log('🎯 Foco restaurado después de clic');
          }
        }, 10);
      };

      document.addEventListener('focusin', handleFocusChange);
      document.addEventListener('click', handleClick);
      document.addEventListener('mousedown', handleClick);
      document.addEventListener('keydown', handleFocusChange);

      return () => {
        clearInterval(interval);
        document.removeEventListener('focusin', handleFocusChange);
        document.removeEventListener('click', handleClick);
        document.removeEventListener('mousedown', handleClick);
        document.removeEventListener('keydown', handleFocusChange);
      };
    }
  }, [dialogOpen, modalMode]);

  const asegurarFoco = () => {
    console.log('🎯 Asegurando foco en input del lector...');
    
    const focusAttempts = [10, 50, 100, 200, 500];
    
    focusAttempts.forEach(delay => {
      setTimeout(() => {
        if (lectorInputRef.current) {
          lectorInputRef.current.focus();
          console.log(`🎯 Intento de foco con delay ${delay}ms`);
        }
      }, delay);
    });
  };

  const cargarPersonas = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/enrolamiento/personas', {
        params: {
          page: pagination.page + 1,
          limit: pagination.rowsPerPage,
          search: searchTerm,
          tipoDocumento: filterTipoDocumento,
          estado: filterEstado
        }
      });

      if (response.data.success) {
        const personasData = response.data.data?.personas || response.data.data || [];
        setPersonas(Array.isArray(personasData) ? personasData : []);
        if (response.data.pagination) {
          setPagination(prev => ({
            ...prev,
            total: response.data.pagination.total
          }));
        }
      }
    } catch (error) {
      console.error('Error al cargar personas:', error);
      const errorMessage = error.response?.data?.message || 'Error al cargar personas';
      mostrarSnackbar(errorMessage, 'error');
      
      cargarDatosEjemplo();
    } finally {
      setLoading(false);
    }
  };

  const cargarDatosEjemplo = () => {
    const personasEjemplo = [
      {
        id: 1,
        nombre: 'Juan',
        apellido: 'Pérez',
        tipoDocumento: 'RUN',
        numeroDocumento: '12345678-9',
        fotoUrl: 'https://via.placeholder.com/150',
        estado: 'activo'
      },
      {
        id: 2,
        nombre: 'María',
        apellido: 'González',
        tipoDocumento: 'PASAPORTE',
        numeroDocumento: 'AB123456',
        fotoUrl: 'https://via.placeholder.com/150',
        estado: 'activo'
      },
    ];
    setPersonas(personasEjemplo);
    setPagination(prev => ({ ...prev, total: personasEjemplo.length }));
    
    const stats = {
      total_personas: personasEjemplo.length,
      personas_activas: personasEjemplo.filter(p => p.estado === 'activo').length,
      personas_inactivas: personasEjemplo.filter(p => p.estado === 'inactivo').length,
      personas_suspendidas: personasEjemplo.filter(p => p.estado === 'suspendido').length
    };
    setEstadisticas(stats);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'numeroDocumento') {
      const valorFormateado = value.replace(/'/g, '-');
      setFormData(prev => ({
        ...prev,
        [name]: valorFormateado
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const procesarValorLector = (valor) => {
    // Similar implementation as in Enrolamiento
    console.log('🔍 Procesando valor del lector:', valor);
    // ... rest of implementation
  };

  const handleFotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setFormData(prev => ({
          ...prev,
          foto: event.target.result,
          fotoPreview: URL.createObjectURL(file)
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    const errors = [];
    
    if (!formData.nombre || !formData.nombre.trim()) {
      errors.push('El nombre es requerido');
    }
    
    if (!formData.apellido || !formData.apellido.trim()) {
      errors.push('El apellido es requerido');
    }
    
    if (!formData.numeroDocumento || !formData.numeroDocumento.trim()) {
      errors.push('El número de documento es requerido');
    }
    
    if (errors.length > 0) {
      mostrarSnackbar(errors.join(', '), 'error');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setSubmitting(true);
    
    try {
      const datosParaBackend = {
        nombre: formData.nombre?.trim(),
        apellido: formData.apellido?.trim(),
        tipoDocumento: formData.tipoDocumento,
        numeroDocumento: formData.numeroDocumento?.trim(),
        foto: formData.foto || null,
        estado: 'activo',
        observaciones: null
      };

      if (editingPerson) {
        const response = await api.put(`/api/enrolamiento/personas/${editingPerson.id}`, datosParaBackend);
        if (response.data.success) {
          const personasActualizadas = personas.map(p => 
            p.id === editingPerson.id ? response.data.data : p
          );
          setPersonas(personasActualizadas);
          mostrarSnackbar('Persona actualizada exitosamente', 'success');
          cerrarDialog();
          cargarPersonas();
          fetchEstadisticas();
        }
      } else {
        const response = await api.post('/api/enrolamiento/personas', datosParaBackend);
        if (response.data.success) {
          setPersonas(prev => [response.data.data, ...prev]);
          mostrarSnackbar('Persona registrada exitosamente', 'success');
          cerrarDialog();
          cargarPersonas();
          fetchEstadisticas();
        }
      }
    } catch (error) {
      console.error('Error al guardar persona:', error);
      let message = error.response?.data?.message || 'Error al guardar persona';
      mostrarSnackbar(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (persona) => {
    setEditingPerson(persona);
    setFormData({
      nombre: persona.nombre,
      apellido: persona.apellido,
      tipoDocumento: persona.tipoDocumento,
      numeroDocumento: persona.numeroDocumento,
      foto: null,
      fotoPreview: persona.fotoUrl || persona.foto,
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Está seguro de que desea eliminar esta persona?')) {
      try {
        const response = await api.delete(`/api/enrolamiento/personas/${id}`);
        if (response.data.success) {
          setPersonas(prev => prev.filter(p => p.id !== id));
          mostrarSnackbar('Persona eliminada exitosamente', 'success');
          fetchEstadisticas();
        }
      } catch (error) {
        console.error('Error al eliminar persona:', error);
        const message = error.response?.data?.message || 'Error al eliminar persona';
        mostrarSnackbar(message, 'error');
      }
    }
  };

  const abrirDialog = () => {
    setEditingPerson(null);
    setModalMode('search');
    setFormData({
      nombre: '',
      apellido: '',
      tipoDocumento: 'RUN',
      numeroDocumento: '',
      foto: null,
      fotoPreview: null,
    });
    setDialogOpen(true);
  };

  const cerrarDialog = () => {
    setDialogOpen(false);
    setEditingPerson(null);
    setModalMode('search');
    setErrorMessage('');
    setFormData({
      nombre: '',
      apellido: '',
      tipoDocumento: 'RUN',
      numeroDocumento: '',
      foto: null,
      fotoPreview: null,
    });
  };

  const mostrarSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
    
    if (severity === 'error') {
      setErrorMessage(message);
    } else {
      setErrorMessage('');
    }
  };

  const personasFiltradas = personas.filter(persona =>
    `${persona.nombre} ${persona.apellido} ${persona.numeroDocumento}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleChangePage = (event, newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const handleChangeRowsPerPage = (event) => {
    setPagination(prev => ({
      page: 0,
      rowsPerPage: parseInt(event.target.value, 10),
    }));
  };

  if (loading && personas.length === 0) {
    return (
      <Layout>
        <Box sx={{ p: 3, width: '100%' }}>
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
            <CircularProgress />
          </Box>
        </Box>
      </Layout>
    );
  }

  return (
    <Layout>
      <Box sx={{ p: 4, width: '100%' }}>
        {/* Título de la página */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 5 }}>
          <Face sx={{ fontSize: '2rem', mr: 2, color: theme.palette.primary.main }} />
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: theme.palette.text.primary }}>
            Ingreso Dispositivo Hikvision
          </Typography>
        </Box>

        {/* Estadísticas */}
        <Grid container spacing={3} sx={{ mb: -2 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ 
              p: 2, 
              height: '70%',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              '&:hover': {
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                transform: 'translateY(-2px)',
              },
              transition: 'all 0.3s ease'
            }}>
              <CardContent sx={{ p: 0 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 0.5, color: theme.palette.primary.main }}>
                      {estadisticas.total_personas || 0}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'grey.600', fontSize: '0.875rem' }}>
                      Total de Personas
                    </Typography>
                  </Box>
                  <Box sx={{ 
                    p: 1, 
                    borderRadius: 2, 
                    bgcolor: alpha(theme.palette.primary.main, 0.1) 
                  }}>
                    <Person sx={{ color: theme.palette.primary.main, fontSize: '1.75rem' }} />
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ 
              p: 2, 
              height: '70%',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              '&:hover': {
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                transform: 'translateY(-2px)',
              },
              transition: 'all 0.3s ease'
            }}>
              <CardContent sx={{ p: 0 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 0.5, color: theme.palette.success.main }}>
                      {estadisticas.personas_activas || 0}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'grey.600', fontSize: '0.875rem' }}>
                      Personas Activas
                    </Typography>
                  </Box>
                  <Box sx={{ 
                    p: 1, 
                    borderRadius: 2, 
                    bgcolor: alpha(theme.palette.success.main, 0.1) 
                  }}>
                    <CheckCircleIcon sx={{ color: theme.palette.success.main, fontSize: '1.75rem' }} />
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ 
              p: 2, 
              height: '70%',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              '&:hover': {
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                transform: 'translateY(-2px)',
              },
              transition: 'all 0.3s ease'
            }}>
              <CardContent sx={{ p: 0 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 0.5, color: theme.palette.warning.main }}>
                      {estadisticas.personas_inactivas || 0}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'grey.600', fontSize: '0.875rem' }}>
                      Personas Inactivas
                    </Typography>
                  </Box>
                  <Box sx={{ 
                    p: 1, 
                    borderRadius: 2, 
                    bgcolor: alpha(theme.palette.warning.main, 0.1) 
                  }}>
                    <PersonOff sx={{ color: theme.palette.warning.main, fontSize: '1.75rem' }} />
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ 
              p: 2, 
              height: '70%',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              '&:hover': {
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                transform: 'translateY(-2px)',
              },
              transition: 'all 0.3s ease'
            }}>
              <CardContent sx={{ p: 0 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 0.5, color: theme.palette.error.main }}>
                      {estadisticas.personas_suspendidas || 0}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'grey.600', fontSize: '0.875rem' }}>
                      Personas Suspendidas
                    </Typography>
                  </Box>
                  <Box sx={{ 
                    p: 1, 
                    borderRadius: 2, 
                    bgcolor: alpha(theme.palette.error.main, 0.1) 
                  }}>
                    <Block sx={{ color: theme.palette.error.main, fontSize: '1.75rem' }} />
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Resto del contenido similar al Enrolamiento ... */}
        <Typography variant="body1" sx={{ mt: 4 }}>
          Componente Ingreso Dispositivo - En desarrollo...
        </Typography>

        {/* Snackbar para notificaciones */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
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

export default IngresoDispositivo;

