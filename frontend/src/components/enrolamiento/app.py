"""
Servidor Flask para gestión de usuarios Hikvision
Permite subir fotos y crear usuarios en el dispositivo
"""

from flask import Flask, render_template, request, jsonify, url_for
from flask_cors import CORS
from werkzeug.utils import secure_filename
import os
import json
from datetime import datetime
from hikvision_api import HikvisionAccessControl

app = Flask(__name__)

# Habilitar CORS para permitir peticiones desde el frontend (localhost:3000)
CORS(app, resources={
    r"/api/*": {
        "origins": ["http://localhost:3000", "http://10.167.255.121:3000"],
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"],
        "supports_credentials": True
    }
})

# Configuración
app.config['UPLOAD_FOLDER'] = 'static/uploads'
app.config['MAX_CONTENT_LENGTH'] = 200 * 1024  # 200KB máximo
app.config['ALLOWED_EXTENSIONS'] = {'jpg', 'jpeg'}

# Crear directorio de uploads si no existe
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

# Configuración de Hikvision
HIKVISION_CONFIG = {
    'host': '10.167.255.186',  # IP del dispositivo Hikvision
    'username': 'admin',
    'password': 'Nav3gador',  # Digest Auth
    'use_https': False,  # HTTP (puerto 80) - más compatible
    'verify_ssl': False
}

# Cliente Hikvision global
hikvision_client = None

def get_hikvision_client():
    """Obtiene o crea el cliente de Hikvision"""
    global hikvision_client
    if hikvision_client is None:
        hikvision_client = HikvisionAccessControl(**HIKVISION_CONFIG)
    return hikvision_client


def allowed_file(filename):
    """Verifica si el archivo tiene una extensión permitida"""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in app.config['ALLOWED_EXTENSIONS']


def get_file_size(filepath):
    """Obtiene el tamaño de un archivo en KB"""
    return os.path.getsize(filepath) / 1024


@app.route('/')
def index():
    """Página principal"""
    return render_template('index.html')


@app.route('/api/upload-photo', methods=['POST'])
def upload_photo():
    """
    Endpoint para subir una foto al servidor local
    """
    try:
        # Verificar que se envió un archivo
        if 'photo' not in request.files:
            return jsonify({
                'success': False,
                'error': 'No se envió ningún archivo'
            }), 400
        
        file = request.files['photo']
        
        # Verificar que se seleccionó un archivo
        if file.filename == '':
            return jsonify({
                'success': False,
                'error': 'No se seleccionó ningún archivo'
            }), 400
        
        # Verificar extensión
        if not allowed_file(file.filename):
            return jsonify({
                'success': False,
                'error': 'Solo se permiten archivos JPG/JPEG'
            }), 400
        
        # Guardar archivo con nombre seguro
        filename = secure_filename(file.filename)
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        filename = f"{timestamp}_{filename}"
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        
        file.save(filepath)
        
        # Verificar tamaño
        file_size = get_file_size(filepath)
        if file_size > 200:
            os.remove(filepath)
            return jsonify({
                'success': False,
                'error': f'El archivo es muy grande ({file_size:.1f} KB). Máximo 200 KB'
            }), 400
        
        # URL pública del archivo - usar IP de red en lugar de localhost
        # Obtener la IP del servidor desde el request
        host_ip = request.host.split(':')[0]
        if host_ip == 'localhost' or host_ip == '127.0.0.1':
            # Si es localhost, usar la IP real de la red
            import socket
            host_ip = socket.gethostbyname(socket.gethostname())
        
        file_url = f"http://{host_ip}:5000/static/uploads/{filename}"
        
        return jsonify({
            'success': True,
            'filename': filename,
            'url': file_url,
            'size': f"{file_size:.1f} KB"
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/create-user', methods=['POST'])
def create_user():
    """
    Endpoint para crear un usuario en Hikvision con su foto
    """
    try:
        data = request.get_json()
        
        # Validar datos requeridos
        required_fields = ['employeeNo', 'name', 'gender', 'photoUrl']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({
                    'success': False,
                    'error': f'Campo requerido: {field}'
                }), 400
        
        employee_no = data['employeeNo']
        name = data['name']
        gender = data['gender']
        photo_url = data['photoUrl']
        
        # Fechas de validez
        begin_time = data.get('beginTime', '2025-02-22T00:00:00')
        end_time = data.get('endTime', '2035-12-31T23:59:59')
        
        # Paso 1: Crear usuario en Hikvision
        client = get_hikvision_client()
        user_response = client.create_user(
            employee_no=employee_no,
            name=name,
            gender=gender,
            user_type='normal',
            begin_time=begin_time,
            end_time=end_time
        )
        
        if not user_response['success']:
            return jsonify({
                'success': False,
                'error': f"Error al crear usuario: {user_response.get('error', 'Error desconocido')}",
                'details': user_response
            }), 500
        
        # Paso 2: Agregar foto facial
        face_response = client.add_face_photo(
            employee_no=employee_no,
            face_url=photo_url,
            face_lib_type='blackFD',
            fd_id='1'
        )
        
        if not face_response['success']:
            # Si falla la foto, intentar eliminar el usuario creado
            client.delete_user(employee_no)
            return jsonify({
                'success': False,
                'error': f"Error al agregar foto: {face_response.get('error', 'Error desconocido')}",
                'details': face_response
            }), 500
        
        return jsonify({
            'success': True,
            'message': f'Usuario {name} creado exitosamente con ID {employee_no}',
            'employeeNo': employee_no,
            'user_response': user_response,
            'face_response': face_response
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/get-user/<employee_no>', methods=['GET'])
def get_user(employee_no):
    """
    Endpoint para consultar un usuario
    """
    try:
        client = get_hikvision_client()
        response = client.get_user(employee_no)
        return jsonify(response)
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/get-user-photo/<employee_no>', methods=['GET'])
def get_user_photo(employee_no):
    """
    Endpoint para obtener la foto de un usuario desde Hikvision
    """
    try:
        client = get_hikvision_client()
        response = client.get_face_photo_url(employee_no)
        return jsonify(response)
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/delete-user/<employee_no>', methods=['DELETE'])
def delete_user(employee_no):
    """
    Endpoint para eliminar un usuario
    """
    try:
        client = get_hikvision_client()
        # Eliminar foto primero
        face_response = client.delete_face_photo(employee_no)
        
        # Eliminar usuario
        user_response = client.delete_user(employee_no)
        
        return jsonify({
            'success': user_response['success'],
            'message': f'Usuario {employee_no} eliminado',
            'face_response': face_response,
            'user_response': user_response
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/test-connection', methods=['GET'])
def test_connection():
    """
    Endpoint para probar la conexión con Hikvision
    """
    try:
        client = get_hikvision_client()
        # Intentar una consulta simple
        response = client._make_request('GET', '/ISAPI/System/deviceInfo?format=json')
        return jsonify({
            'success': response['success'],
            'message': 'Conexión exitosa' if response['success'] else 'Error de conexión',
            'status_code': response['status_code'],
            'data': response.get('data', {})
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/config', methods=['GET'])
def get_config():
    """
    Devuelve la configuración actual (sin contraseña)
    """
    safe_config = {
        'host': HIKVISION_CONFIG['host'],
        'username': HIKVISION_CONFIG['username'],
        'use_https': HIKVISION_CONFIG['use_https']
    }
    return jsonify(safe_config)


@app.route('/api/config', methods=['POST'])
def update_config():
    """
    Actualiza la configuración del dispositivo Hikvision
    """
    global hikvision_client
    try:
        data = request.get_json()
        
        if 'host' in data:
            HIKVISION_CONFIG['host'] = data['host']
        if 'username' in data:
            HIKVISION_CONFIG['username'] = data['username']
        if 'password' in data:
            HIKVISION_CONFIG['password'] = data['password']
        
        # Recrear el cliente con la nueva configuración
        hikvision_client = None
        
        return jsonify({
            'success': True,
            'message': 'Configuración actualizada',
            'config': {
                'host': HIKVISION_CONFIG['host'],
                'username': HIKVISION_CONFIG['username']
            }
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/photos', methods=['GET'])
def get_photos():
    """
    Endpoint para obtener todos los usuarios con fotos desde Hikvision
    """
    try:
        client = get_hikvision_client()
        
        # Obtener lista de usuarios desde Hikvision
        # Nota: Este endpoint depende de la API de Hikvision
        # Puede que necesites ajustar según tu modelo de dispositivo
        response = client._make_request('GET', '/ISAPI/AccessControl/UserInfo/SearchMatch/capabilities?format=json')
        
        if not response['success']:
            return jsonify({
                'success': False,
                'error': 'No se pudo conectar con el dispositivo'
            }), 500
        
        # Simular respuesta con usuarios de ejemplo
        # En producción, deberías obtener esto desde el dispositivo
        users = []
        
        return jsonify({
            'success': True,
            'users': users,
            'total': len(users)
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


if __name__ == '__main__':
    print("=" * 60)
    print("SERVIDOR WEB - GESTION HIKVISION")
    print("=" * 60)
    print(f"Dispositivo: {HIKVISION_CONFIG['host']}")
    print(f"Usuario: {HIKVISION_CONFIG['username']}")
    print(f"Servidor iniciando en: http://localhost:5000")
    print("=" * 60)
    print("\nPresiona Ctrl+C para detener el servidor\n")
    
    app.run(debug=True, host='0.0.0.0', port=5000)

