import math
from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

# Datos históricos base de Puebla (INEGI)
# Año 2010: ~5,779,829
# Año 2020: ~6,583,278
# Calcularemos la tasa r implícita para los datos por defecto

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/poblacion', methods=['GET'])
def get_historical_data():
    # Retornamos datos reales aproximados por décadas
    data = [
        {"year": 1990, "population": 4126156},
        {"year": 2000, "population": 5076686},
        {"year": 2010, "population": 5779829},
        {"year": 2020, "population": 6583278}
    ]
    return jsonify(data)

@app.route('/api/prediccion', methods=['POST'])
def calculate_prediction():
    data = request.json
    try:
        p0 = float(data.get('p0', 6583278)) # Población inicial (por defecto 2020)
        r = float(data.get('r', 0.013))     # Tasa de crecimiento (por defecto ~1.3% anual)
        years = int(data.get('t', 10))      # Tiempo en años
        
        # Generar predicción paso a paso para gráfica
        predictions = []
        for t in range(years + 1):
            pt = p0 * math.exp(r * t)
            predictions.append({
                "t": t,
                "population": round(pt)
            })
            
        return jsonify({
            "success": True,
            "predictions": predictions,
            "final_population": predictions[-1]["population"]
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 400

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
