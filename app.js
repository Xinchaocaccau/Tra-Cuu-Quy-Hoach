// Initialize Map
const map = L.map('map', {
    center: [21.028511, 105.804817], // Hanoi Center
    zoom: 11,
    zoomControl: false // We can position it later or keep default
});

// Add Zoom Control to Top Right
L.control.zoom({
    position: 'topright'
}).addTo(map);

// Add Base Map (Google Maps equivalent or OpenStreetMap)
const osmLayer = L.tileLayer('https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', {
    attribution: '&copy; Google Maps',
    maxZoom: 22
}).addTo(map);

// Define Raster Tile Layers for actual planning map (roads, colors)
// Use local proxy to bypass hotlink protection
const rasterQhpk = L.tileLayer('/proxy-qhpk/{z}/{x}/{y}.png', { maxNativeZoom: 17, maxZoom: 22, opacity: 0.85 });
const rasterQhc = L.tileLayer('/proxy-qhc/{z}/{x}/{y}.png', { maxNativeZoom: 18, maxZoom: 22, opacity: 0.85 });
const rasterDtvt = L.tileLayer('/proxy-dtvt/{z}/{x}/{y}.png', { maxNativeZoom: 17, maxZoom: 22, opacity: 0.85 });
const rasterQhv = L.tileLayer('/proxy-qhv/{z}/{x}/{y}.png', { maxNativeZoom: 16, maxZoom: 22, opacity: 0.85 });

// Define Vector Layer Styles (just boundaries, mostly transparent to show raster underneath)
const styles = {
    qhpk: { color: '#3b82f6', weight: 2, fillColor: '#3b82f6', fillOpacity: 0.0 },
    qhc:  { color: '#f59e0b', weight: 2, fillColor: '#f59e0b', fillOpacity: 0.0 },
    dtvt: { color: '#10b981', weight: 2, fillColor: '#10b981', fillOpacity: 0.0 },
    dautu:{ color: '#ef4444', weight: 2, fillColor: '#ef4444', fillOpacity: 0.15 },
    highlight: { weight: 4, color: '#ff0000', fillOpacity: 0.1 }
};

// Layer Groups (combine Raster + Vector)
const layers = {
    qhpk: L.layerGroup([rasterQhpk]).addTo(map),
    qhc: L.layerGroup([rasterQhc]).addTo(map),
    dtvt: L.layerGroup([rasterDtvt]).addTo(map),
    qhv: L.layerGroup([rasterQhv]).addTo(map), // Quy Hoạch Vùng (bao gồm Văn Giang, Hưng Yên)
    dautu: L.layerGroup() // Default hidden
};

let activeFeature = null;

// Function to handle clicking on a feature
function onFeatureClick(e, feature, layerType) {
    const props = feature.properties;
    
    // Update Sidebar
    document.getElementById('info-placeholder').style.display = 'none';
    document.getElementById('info-content').style.display = 'block';
    
    document.getElementById('info-name').textContent = props.name || 'Không có tên';
    document.getElementById('info-area').textContent = (props.dientich ? props.dientich + ' ha' : 'Đang cập nhật');
    document.getElementById('info-pop').textContent = (props.danso ? props.danso + ' người' : 'Đang cập nhật');
    document.getElementById('info-note').textContent = props.ghichu || 'Không có ghi chú';

    // Highlight
    if (activeFeature) {
        // Reset previous highlight
        activeFeature.layer.setStyle(styles[activeFeature.type]);
    }
    
    e.target.setStyle(styles.highlight);
    activeFeature = { layer: e.target, type: layerType };
}

// Function to bind popup and events
function onEachFeature(feature, layer, layerType) {
    layer.on({
        click: (e) => onFeatureClick(e, feature, layerType)
    });
}

// Load Data
if (typeof qhpkData !== 'undefined') {
    const vectorQhpk = L.geoJSON(qhpkData, {
        style: styles.qhpk,
        onEachFeature: (f, l) => onEachFeature(f, l, 'qhpk')
    });
    layers.qhpk.addLayer(vectorQhpk);
}

if (typeof qhcData !== 'undefined') {
    const vectorQhc = L.geoJSON(qhcData, {
        style: styles.qhc,
        onEachFeature: (f, l) => onEachFeature(f, l, 'qhc')
    });
    layers.qhc.addLayer(vectorQhc);
}

if (typeof dtvtData !== 'undefined') {
    const vectorDtvt = L.geoJSON(dtvtData, {
        style: styles.dtvt,
        onEachFeature: (f, l) => onEachFeature(f, l, 'dtvt')
    });
    layers.dtvt.addLayer(vectorDtvt);
}

if (typeof dautuData !== 'undefined') {
    const vectorDautu = L.geoJSON(dautuData, {
        style: styles.dautu,
        onEachFeature: (f, l) => onEachFeature(f, l, 'dautu')
    });
    layers.dautu.addLayer(vectorDautu);
}

// Checkbox Toggles
document.getElementById('layer-qhpk').addEventListener('change', function(e) {
    if (e.target.checked) map.addLayer(layers.qhpk);
    else map.removeLayer(layers.qhpk);
});

document.getElementById('layer-qhc').addEventListener('change', function(e) {
    if (e.target.checked) map.addLayer(layers.qhc);
    else map.removeLayer(layers.qhc);
});

document.getElementById('layer-dtvt').addEventListener('change', function(e) {
    if (e.target.checked) map.addLayer(layers.dtvt);
    else map.removeLayer(layers.dtvt);
});

document.getElementById('layer-qhv').addEventListener('change', function(e) {
    if (e.target.checked) map.addLayer(layers.qhv);
    else map.removeLayer(layers.qhv);
});

document.getElementById('layer-dautu').addEventListener('change', function(e) {
    if (e.target.checked) map.addLayer(layers.dautu);
    else map.removeLayer(layers.dautu);
});
