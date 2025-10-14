-- =====================================================
-- MIGRACIÓN: Aumentar tamaño de campo foto_url
-- Fecha: 2025-10-12
-- Razón: VARCHAR(500) es insuficiente para almacenar fotos en Base64
-- =====================================================

-- Cambiar tipo de columna foto_url a TEXT para soportar Base64
ALTER TABLE residentes 
ALTER COLUMN foto_url TYPE TEXT;

-- Comentario descriptivo
COMMENT ON COLUMN residentes.foto_url IS 'URL de la foto o imagen en formato Base64';

