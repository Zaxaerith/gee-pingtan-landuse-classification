# gee-pingtan-landuse-classification
Google Earth Engine (GEE) pipeline for coastal land cover classification (5 classes) using Sentinel-2, SRTM topography, and machine learning (RF &amp; SVM) with multi-seed cross-validation.
# GEE Land Cover Classification Framework: Random Forest & SVM

A robust Google Earth Engine (GEE) JavaScript implementation for coastal land cover classification using Sentinel-2 MSI imagery, Shuttle Radar Topography Mission (SRTM) DEM, and machine learning classifiers (Random Forest and Support Vector Machine). 

This repository features advanced spectral-topographic feature engineering and rigorous multi-seed cross-validation to evaluate model performance without spatial autocorrelation deadlock.

## 📌 Study Area: Pingtan Island
Pingtan is a core coastal island in Fujian, China, characterized by complex coastal zones, sandy beaches, built-up wind-break environments, and rapidly changing impervious surfaces.

---

## 🚀 Key Features

- **17-Dimensional Feature Space**: Integrates 10 optical bands from Sentinel-2 with engineered indices and topographic data.
  - *Spectral Indices*: NDVI, NDWI, MNDWI, NDBI.
  - *Bare Soil/Sand Sensitivity*: Bare Soil Index (BSI) optimized for coastal beach discrimination.
  - *Topography*: Elevation and Slope derived from SRTM GL1 (30m).
- **Advanced Cloud Masking**: Implements bitwise QA60 cloud and cirrus removal optimized for dry-season (October to March) composite synthesis.
- **Rigorous Accuracy Assessment**: Evaluates models using **3 independent random splits (50% training / 50% validation)** with dynamic seeds (`123`, `456`, `789`).
- **Comprehensive Metrics Output**: Directly extracts Confusion Matrix, Overall Accuracy (OA), Kappa Coefficient, Producer's Accuracy (PA), and User's Accuracy (UA) for all 3 iterations.

---

## 📊 Classification Scheme

The framework classifies the region into 5 standardized coastal land cover types:
1. **Forest (1)**: Coastal wind-breaks and general woodland (Visualized as Dark Green).
2. **Cropland (2)**: Agricultural fields and vegetation patches (Visualized as Light Green).
3. **Water (3)**: Ocean, inland rivers, and aquaculture zones (Visualized as Blue).
4. **Urban/Built-up (4)**: Impervious surfaces, roads, and buildings (Visualized as Red).
5. **Beach/Bare Sand (5)**: Coastal beaches, sand dunes, and barren land (Visualized as Yellow).

---

## 🛠️ Getting Started & Usage

### Prerequisites
- A registered [Google Earth Engine](https://earthengine.google.com/) account.

### Installation & Execution
1. Clone this repository or copy the code from the script file.
2. Open the [GEE Code Editor](https://code.google.com/).
3. **Important Note on Assets**: Before running the script, you need to import your own manually collected geometries or training samples (`FeatureCollection`) named as follows in the script's `Imports` section:
   - `forest`, `cropland`, `water`, `urban`, `beach`
4. Paste the script into the editor and click **Run**.

---

## 📈 Evaluation Pipeline

Unlike basic scripts that output a single locked accuracy, this framework executes a map-loop across 3 distinct seeds to partition data. The console will cleanly display:
- **Overall Accuracy & Kappa** trend across 3 independent splits.
- **Producer's & User's Accuracy arrays**, where the elements sequentially align with `[Forest, Cropland, Water, Urban, Beach]`.
- **Confusion Matrix Flattened Arrays** for tracking specific misclassifications (e.g., Urban vs. Beach spectral confusion).

---

## 💾 Export and Outputs
The script automatically prepares 10m-resolution TIFF export tasks to your Google Drive via the `Tasks` panel:
- `Pingtan_Landcover_RF_2026`: Final Random Forest classification map.
- `Pingtan_Landcover_SVM_2026`: Final Support Vector Machine classification map.
- `Pingtan_DL_Raw_Image_17Bands_V2`: A clean 32-bit floating-point 17-band composited stack ready for deep learning applications.

---

## 📜 License
This project is licensed under the MIT License - see the LICENSE file for details.
