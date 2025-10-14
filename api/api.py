import psycopg2
import os
from flask import Flask, jsonify, request
import json
from datetime import datetime



app = Flask(__name__)
# Configuración
port = int(os.environ.get('PORT', 5000))
DB_HOST = os.environ.get('DB_HOST', '127.0.0.1')
DB_USER = os.environ.get('DB_USER', 'postgres')
DB_PASSWORD = os.environ.get('DB_PASSWORD', 'password123')
DB_NAME = os.environ.get('DB_NAME', 'control_acc_DB')
DB_PORT = int(os.environ.get('DB_PORT', 5434))

@app.route('/entrada', methods=['POST'])
def index():
    try:
        payload = request.form.get('event_log')
        if not payload:
            return jsonify({"error": "Falta el campo 'event_log'"}), 400

        datos_diccionario = json.loads(payload)
        event = datos_diccionario.get("AccessControllerEvent", {})
        majorEventType = event.get("majorEventType")
        subEventType = event.get("subEventType")
        print(f"🔍 Event: majorType={majorEventType}, subType={subEventType}")

        if majorEventType == 5 and subEventType == 75:
            rut = event.get("employeeNoString", "Desconocido")
            fecha = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
            try:
                 miConexion = psycopg2.connect(
                    host=DB_HOST,
                    user=DB_USER,
                    password=DB_PASSWORD,
                    database=DB_NAME,
                    port=DB_PORT
                )
                 with miConexion:
                    with miConexion.cursor() as cur:
                        sql = "INSERT INTO entradasalida (rut,  I_O) VALUES (%s, %s)"
                        val = (rut,  'ENTRADA')
                        cur.execute(sql, val)
                    miConexion.commit()
            except psycopg2.Error as e:
                return jsonify({"error": f"Error en la base de datos: {str(e)}"}), 500
            return "ArmySistem", 200

        return jsonify({"message": "Evento recibido"}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 400

if __name__ == "__main__":
     app.run(host= '0.0.0.0',debug=True)
