# Análisis del Crecimiento Poblacional del Estado de Puebla

Aplicación web desarrollada como proyecto universitario para analizar y visualizar el crecimiento demográfico del Estado de Puebla mediante modelos matemáticos.

## Tecnologías Utilizadas

*   **Backend:** Python 3, Flask.
*   **Frontend:** HTML5, CSS3 (Grid, Flexbox, Glassmorphism), JavaScript Vanilla.
*   **Visualización:** Chart.js (gráficas), Leaflet (mapa con OpenStreetMap), MathJax (fórmulas matemáticas).

## Estructura del Proyecto

```
/Poblacion
├── app.py                 # Servidor Flask y lógica del backend (API)
├── requirements.txt       # Dependencias de Python
├── README.md              # Documentación
├── templates/
│   └── index.html         # Interfaz de usuario HTML principal
└── static/
    ├── css/
    │   └── style.css      # Estilos CSS
    └── js/
        └── main.js        # Lógica JavaScript frontend
```

## Instalación y Ejecución

1.  **Requisitos:** Asegúrate de tener Python 3 instalado.
2.  **(Opcional pero recomendado) Crear entorno virtual:**
    ```bash
    python -m venv venv
    venv\Scripts\activate
    ```
3.  **Instalar dependencias:**
    ```bash
    pip install -r requirements.txt
    ```
4.  **Ejecutar la aplicación:**
    ```bash
    python app.py
    ```
5.  **Visualizar:** Abre tu navegador y navega a `http://localhost:5000`.

## Características

*   **Storytelling con Datos:** Narrativa visual en 4 capítulos sobre la historia demográfica de Puebla.
*   **Mapas interactivos:** Mapa Leaflet que muestra áreas de densidad poblacional.
*   **Modelo Matemático Detallado:** Explicación paso a paso de la fórmula de crecimiento exponencial continuo $P(t) = P_0 \cdot e^{rt}$.
*   **Simulador:** Herramienta interactiva para calcular proyecciones ajustando población inicial, tasa y años.
