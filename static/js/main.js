document.addEventListener('DOMContentLoaded', () => {
    // 1. Initial Data Fetch & setup
    fetchHistoricalData();
    setupScrollAnimation();
    initMap();

    // 2. Simulator setup
    document.getElementById('sim-form').addEventListener('submit', handleSimulation);
    
    // Initial prediction chart render
    handleSimulation(new Event('submit'));
});

// Chart instances
let charts = {};

async function fetchHistoricalData() {
    try {
        const response = await fetch('/api/poblacion');
        const data = await response.json();
        
        renderHistoricalChart(data);
        renderExponentialConceptChart();
        populatePeopleIcons();
    } catch (error) {
        console.error('Error fetching historical data:', error);
    }
}

// Chart.js Default Config
Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.color = '#94a3b8'; // text-light
Chart.defaults.scale.grid.color = 'rgba(255, 255, 255, 0.1)';

function renderHistoricalChart(data) {
    const ctx = document.getElementById('historicalChart').getContext('2d');
    
    charts.historical = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.map(d => d.year),
            datasets: [{
                label: 'Población de Puebla',
                data: data.map(d => d.population),
                backgroundColor: 'rgba(255, 51, 102, 0.6)', // Neon pink
                borderColor: '#ff3366',
                borderWidth: 2,
                borderRadius: 5
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'top' },
                title: { display: true, text: 'Crecimiento Histórico por Décadas' }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    ticks: {
                        callback: function(value) {
                            return (value / 1000000).toFixed(1) + 'M';
                        }
                    }
                }
            }
        }
    });
}

function renderExponentialConceptChart() {
    const ctx = document.getElementById('exponentialChart').getContext('2d');
    
    // Generate sample exponential curve
    let labels = [];
    let data = [];
    let p0 = 100;
    let r = 0.05;
    for(let i=0; i<=20; i++) {
        labels.push(i);
        data.push(p0 * Math.exp(r * i));
    }

    charts.exponential = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Curva Exponencial Teórica',
                data: data,
                borderColor: '#00f0ff', // Neon cyan
                backgroundColor: 'rgba(0, 240, 255, 0.15)',
                fill: true,
                tension: 0.4,
                borderWidth: 3,
                pointRadius: 0
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false },
                title: { display: true, text: 'Forma de la Curva: P(t) = P₀·e^(rt)' }
            },
            scales: {
                x: { title: { display: true, text: 'Tiempo (t)' } },
                y: { title: { display: true, text: 'Población (P)' }, display: false }
            }
        }
    });
}

async function handleSimulation(e) {
    if(e) e.preventDefault();
    
    const p0 = parseFloat(document.getElementById('p0').value);
    const r = parseFloat(document.getElementById('r').value);
    const t = parseInt(document.getElementById('t').value);

    try {
        const response = await fetch('/api/prediccion', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ p0, r, t })
        });
        
        const data = await response.json();
        
        if (data.success) {
            updateSimResults(data.predictions, data.final_population, p0);
            if(e.type === 'submit') { // Only scroll if triggered by user click
                document.getElementById('sim-result-value').scrollIntoView({behavior: 'smooth', block: 'center'});
            } else {
                // Initial load: set top KPI
                const currentYear = new Date().getFullYear();
                const diffYears = currentYear - 2020;
                const pNow = p0 * Math.exp(r * diffYears);
                const p2030 = p0 * Math.exp(r * 10);
                
                document.getElementById('kpi-pred').innerText = p2030.toLocaleString('es-MX', {maximumFractionDigits:0});
            }
        }
    } catch (error) {
        console.error('Error calculating prediction:', error);
    }
}

function updateSimResults(predictions, finalPop, p0) {
    // Update Number Display
    const resultEl = document.getElementById('sim-result-value');
    resultEl.innerText = finalPop.toLocaleString('es-MX');

    // Update Chart
    const ctx1 = document.getElementById('simChart');
    const ctx2 = document.getElementById('predictionChart'); // Also update story chart
    
    const labels = predictions.map(p => `Año ${p.t}`);
    const dataVals = predictions.map(p => p.population);

    const chartConfig = {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Proyección de Población',
                data: dataVals,
                borderColor: '#ff3366', // Neon pink
                backgroundColor: 'rgba(255, 51, 102, 0.15)',
                borderWidth: 3,
                fill: true,
                pointBackgroundColor: '#00f0ff',
                pointBorderColor: '#fff',
                pointRadius: 4,
                pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales: {
                y: {
                    min: p0 * 0.95, // Dynamic min to show curve better
                    ticks: { callback: v => (v/1000000).toFixed(2) + 'M' }
                }
            }
        }
    };

    if(charts.sim) {
        charts.sim.destroy();
        charts.storyPred.destroy();
    }
    
    if(ctx1) charts.sim = new Chart(ctx1.getContext('2d'), chartConfig);
    if(ctx2) charts.storyPred = new Chart(ctx2.getContext('2d'), chartConfig);
}

// Leaflet Map Init
function initMap() {
    // Coordinates for Puebla, MX
    const map = L.map('map').setView([19.0414, -98.2063], 10);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Marker for Puebla City
    const marker = L.marker([19.0414, -98.2063]).addTo(map);
    marker.bindPopup("<b>Ciudad de Puebla</b><br>Concentra la mayor densidad poblacional.").openPopup();

    // Example population density circles (simulated)
    L.circle([19.0414, -98.2063], {
        color: 'red',
        fillColor: '#f03',
        fillOpacity: 0.2,
        radius: 15000
    }).addTo(map).bindPopup("Área Metropolitana");
    
    L.circle([18.4633, -97.3927], { // Tehuacán
        color: 'orange',
        fillColor: '#ff7800',
        fillOpacity: 0.2,
        radius: 8000
    }).addTo(map).bindPopup("Tehuacán");
}

// Scroll Animation for Storytelling
function setupScrollAnimation() {
    const chapters = document.querySelectorAll('.story-chapter');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.2 });

    chapters.forEach(chapter => {
        observer.observe(chapter);
    });
}

// Populate people icons for visual impact
function populatePeopleIcons() {
    const container = document.getElementById('people-container');
    if(!container) return;
    
    let count = 0;
    const maxIcons = 80;
    
    function addIcon() {
        if(count >= maxIcons) return;
        const icon = document.createElement('div');
        icon.className = 'person-icon';
        // Randomize animation delay a bit
        icon.style.animationDelay = `${Math.random() * 0.5}s`;
        container.appendChild(icon);
        count++;
        setTimeout(addIcon, 50);
    }
    
    // Intersection observer just to start the animation when visible
    const observer = new IntersectionObserver((entries) => {
        if(entries[0].isIntersecting) {
            addIcon();
            observer.disconnect();
        }
    });
    
    observer.observe(container);
}
