"""
Módulo para interactuar con la API ISAPI de Hikvision
para gestión de usuarios y reconocimiento facial
"""

import requests
import json
from typing import Optional, Dict, Any
from requests.auth import HTTPDigestAuth
import warnings

# Suprimir advertencias de SSL si se usa verify=False
warnings.filterwarnings('ignore', message='Unverified HTTPS request')


class HikvisionAccessControl:
    """Cliente para la API de Control de Acceso de Hikvision"""
    
    def __init__(self, host: str, username: str, password: str, use_https: bool = True, verify_ssl: bool = False):
        """
        Inicializa el cliente de la API
        
        Args:
            host: Dirección IP o hostname del dispositivo (sin http://)
            username: Usuario para autenticación
            password: Contraseña para autenticación
            use_https: Si usar HTTPS (True) o HTTP (False)
            verify_ssl: Si verificar certificados SSL
        """
        protocol = "https" if use_https else "http"
        self.base_url = f"{protocol}://{host}"
        self.auth = HTTPDigestAuth(username, password)
        self.verify_ssl = verify_ssl
        self.headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        }
    
    def _make_request(self, method: str, endpoint: str, data: Optional[Dict] = None) -> Dict[str, Any]:
        """
        Realiza una petición HTTP a la API
        
        Args:
            method: Método HTTP (GET, POST, PUT, DELETE)
            endpoint: Endpoint de la API
            data: Datos a enviar (para POST/PUT)
            
        Returns:
            Respuesta de la API como diccionario
        """
        url = f"{self.base_url}{endpoint}"
        
        try:
            if method.upper() == "GET":
                response = requests.get(url, auth=self.auth, headers=self.headers, verify=self.verify_ssl)
            elif method.upper() == "POST":
                response = requests.post(url, auth=self.auth, headers=self.headers, 
                                       json=data, verify=self.verify_ssl)
            elif method.upper() == "PUT":
                response = requests.put(url, auth=self.auth, headers=self.headers, 
                                      json=data, verify=self.verify_ssl)
            elif method.upper() == "DELETE":
                response = requests.delete(url, auth=self.auth, headers=self.headers, verify=self.verify_ssl)
            else:
                raise ValueError(f"Método HTTP no soportado: {method}")
            
            # Verificar si la respuesta fue exitosa
            response.raise_for_status()
            
            # Intentar parsear JSON
            try:
                return {
                    "status_code": response.status_code,
                    "success": True,
                    "data": response.json() if response.text else {}
                }
            except json.JSONDecodeError:
                return {
                    "status_code": response.status_code,
                    "success": True,
                    "data": {"message": response.text}
                }
                
        except requests.exceptions.RequestException as e:
            return {
                "status_code": getattr(e.response, 'status_code', None) if hasattr(e, 'response') else None,
                "success": False,
                "error": str(e),
                "data": {}
            }
    
    def create_user(self, 
                   employee_no: str, 
                   name: str,
                   user_type: str = "normal",
                   door_right: str = "1",
                   right_plan: Optional[list] = None,
                   gender: str = "male",
                   local_ui_right: bool = False,
                   max_open_door_time: int = 0,
                   user_verify_mode: str = "",
                   valid_enable: bool = True,
                   begin_time: str = "2025-02-22T00:00:00",
                   end_time: str = "2035-02-22T23:59:59",
                   time_type: str = "local") -> Dict[str, Any]:
        """
        Crea un nuevo usuario en el sistema de control de acceso
        
        Args:
            employee_no: Número de empleado único (identificador principal)
            name: Nombre completo del usuario
            user_type: Tipo de usuario (normal, administrator, etc.)
            door_right: Derechos de puerta
            right_plan: Lista de planes de acceso para puertas
            gender: Género (male, female)
            local_ui_right: Permisos de interfaz local
            max_open_door_time: Tiempo máximo de apertura de puerta
            user_verify_mode: Modo de verificación del usuario
            valid_enable: Si el usuario está habilitado
            begin_time: Fecha/hora de inicio de validez
            end_time: Fecha/hora de fin de validez
            time_type: Tipo de tiempo (local, UTC)
            
        Returns:
            Respuesta de la API
        """
        if right_plan is None:
            right_plan = [{"doorNo": 1, "planTemplateNo": "1"}]
        
        user_data = {
            "UserInfo": {
                "employeeNo": employee_no,
                "name": name,
                "userType": user_type,
                "doorRight": door_right,
                "RightPlan": right_plan,
                "gender": gender,
                "localUIRight": local_ui_right,
                "maxOpenDoorTime": max_open_door_time,
                "userVerifyMode": user_verify_mode,
                "Valid": {
                    "enable": valid_enable,
                    "beginTime": begin_time,
                    "endTime": end_time,
                    "timeType": time_type
                }
            }
        }
        
        endpoint = "/ISAPI/AccessControl/UserInfo/Record?format=json"
        return self._make_request("POST", endpoint, user_data)
    
    def add_face_photo(self,
                      employee_no: str,
                      face_url: str,
                      face_lib_type: str = "blackFD",
                      fd_id: str = "1") -> Dict[str, Any]:
        """
        Agrega una foto facial a un usuario existente
        
        Args:
            employee_no: Número de empleado (debe coincidir con el FPID)
            face_url: URL o ruta de la imagen facial
            face_lib_type: Tipo de librería facial (blackFD, normalFD, etc.)
            fd_id: ID de la Base de Datos Facial (normalmente "1")
            
        Returns:
            Respuesta de la API
        """
        # Intentar endpoint alternativo primero (UserPicture)
        # Algunos dispositivos usan este endpoint en lugar de FaceDataRecord
        try:
            picture_data = {
                "UserPicture": {
                    "id": employee_no,
                    "imageURL": face_url
                }
            }
            endpoint_alt = f"/ISAPI/AccessControl/UserPicture/Upload?format=json"
            response = self._make_request("PUT", endpoint_alt, picture_data)
            if response['success']:
                return response
        except:
            pass
        
        # Si falla, intentar el formato original
        face_data = {
            "faceLibType": face_lib_type,
            "FDID": fd_id,
            "FPID": employee_no,
            "faceURL": face_url
        }
        
        endpoint = "/ISAPI/Intelligent/FDLib/FaceDataRecord?format=json"
        return self._make_request("POST", endpoint, face_data)
    
    def get_user(self, employee_no: str) -> Dict[str, Any]:
        """
        Obtiene información de un usuario específico
        
        Args:
            employee_no: Número de empleado a consultar
            
        Returns:
            Información del usuario
        """
        endpoint = f"/ISAPI/AccessControl/UserInfo/Record?format=json&employeeNo={employee_no}"
        return self._make_request("GET", endpoint)
    
    def delete_user(self, employee_no: str) -> Dict[str, Any]:
        """
        Elimina un usuario del sistema
        
        Args:
            employee_no: Número de empleado a eliminar
            
        Returns:
            Respuesta de la API
        """
        endpoint = f"/ISAPI/AccessControl/UserInfo/Delete?format=json"
        data = {"UserInfoDelCond": {"EmployeeNoList": [{"employeeNo": employee_no}]}}
        return self._make_request("PUT", endpoint, data)
    
    def delete_face_photo(self, employee_no: str, fd_id: str = "1") -> Dict[str, Any]:
        """
        Elimina la foto facial de un usuario
        
        Args:
            employee_no: Número de empleado
            fd_id: ID de la Base de Datos Facial
            
        Returns:
            Respuesta de la API
        """
        endpoint = f"/ISAPI/Intelligent/FDLib/FDSearch/Delete?format=json&FDID={fd_id}&FPID={employee_no}"
        return self._make_request("DELETE", endpoint)
    
    def get_face_photo_url(self, employee_no: str, fd_id: str = "1") -> Dict[str, Any]:
        """
        Obtiene la URL de la foto facial de un usuario desde el dispositivo
        Usa el endpoint correcto: /ISAPI/AccessControl/UserInfo/Search
        
        Args:
            employee_no: Número de empleado
            fd_id: ID de la Base de Datos Facial
            
        Returns:
            Dict con success y photoUrl si existe la foto
        """
        try:
            print(f"[DEBUG] Buscando foto para employeeNo: {employee_no}")
            
            # Usar el endpoint correcto para buscar información del usuario
            endpoint = f"/ISAPI/AccessControl/UserInfo/Search?format=json"
            
            search_data = {
                "UserInfoSearchCond": {
                    "searchID": "1",
                    "searchResultPosition": 0,
                    "maxResults": 1,
                    "EmployeeNoList": [{
                        "employeeNo": employee_no
                    }]
                }
            }
            
            print(f"[DEBUG] Endpoint: {self.base_url}{endpoint}")
            print(f"[DEBUG] Datos enviados: {json.dumps(search_data, indent=2)}")
            
            response = self._make_request("POST", endpoint, data=search_data)
            
            print(f"[DEBUG] Respuesta recibida:")
            print(f"   - Success: {response['success']}")
            print(f"   - Status Code: {response.get('status_code')}")
            if response.get('data'):
                print(f"   - Data keys: {list(response['data'].keys()) if isinstance(response['data'], dict) else 'Not a dict'}")
            
            if response['success'] and response.get('data'):
                data = response['data']
                
                # Buscar la información del usuario
                user_info = None
                
                # Formato 1: UserInfoSearch.UserInfo (array)
                if 'UserInfoSearch' in data and 'UserInfo' in data['UserInfoSearch']:
                    user_list = data['UserInfoSearch']['UserInfo']
                    if isinstance(user_list, list) and len(user_list) > 0:
                        user_info = user_list[0]
                        print(f"[OK] Usuario encontrado en UserInfoSearch.UserInfo (array)")
                    elif isinstance(user_list, dict):
                        user_info = user_list
                        print(f"[OK] Usuario encontrado en UserInfoSearch.UserInfo (dict)")
                
                # Formato 2: UserInfo directo
                elif 'UserInfo' in data:
                    user_info = data['UserInfo']
                    print(f"[OK] Usuario encontrado en UserInfo directo")
                
                if user_info:
                    print(f"[DEBUG] Datos del usuario: {json.dumps(user_info, indent=2)}")
                    
                    # Buscar la URL de la foto en diferentes campos
                    photo_url = None
                    
                    if 'faceURL' in user_info:
                        photo_url = user_info['faceURL']
                        print(f"[OK] faceURL encontrado: {photo_url}")
                    elif 'photoURL' in user_info:
                        photo_url = user_info['photoURL']
                        print(f"[OK] photoURL encontrado: {photo_url}")
                    
                    if photo_url:
                        # Verificar si la URL ya es completa o es relativa
                        if photo_url.startswith('http://') or photo_url.startswith('https://'):
                            # La URL ya es completa, usarla tal cual
                            full_url = photo_url
                            print(f"[SUCCESS] URL completa (absoluta): {full_url}")
                        else:
                            # Es una URL relativa, agregar el base_url
                            full_url = f"{self.base_url}{photo_url}"
                            print(f"[SUCCESS] URL completa (relativa): {full_url}")
                        
                        return {
                            'success': True,
                            'photoUrl': full_url,
                            'employeeNo': employee_no
                        }
                    else:
                        print(f"[WARN] No se encontro campo de foto en user_info")
                        print(f"[DEBUG] Campos disponibles: {list(user_info.keys())}")
                else:
                    print(f"[WARN] No se encontro informacion del usuario")
            else:
                print(f"[ERROR] Respuesta no exitosa o sin datos")
                if not response['success']:
                    print(f"   Error: {response.get('error')}")
            
            return {
                'success': False,
                'error': f'No se encontro foto para el empleado {employee_no}'
            }
            
        except Exception as e:
            print(f"[ERROR] Excepcion al obtener foto: {str(e)}")
            import traceback
            traceback.print_exc()
            return {
                'success': False,
                'error': f'Error al obtener foto: {str(e)}'
            }


def print_response(response: Dict[str, Any], operation: str):
    """Imprime la respuesta de la API de forma legible"""
    print(f"\n{'='*60}")
    print(f"Operacion: {operation}")
    print(f"{'='*60}")
    print(f"Estado: {'[OK] Exitosa' if response['success'] else '[ERROR] Fallida'}")
    print(f"Codigo HTTP: {response['status_code']}")
    if response['success']:
        print(f"Datos: {json.dumps(response['data'], indent=2, ensure_ascii=False)}")
    else:
        print(f"Error: {response.get('error', 'Error desconocido')}")
    print(f"{'='*60}\n")

