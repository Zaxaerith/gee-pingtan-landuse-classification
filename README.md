# Pingtan Land Cover Classification

<p align="center"><img src="docs/media/banner.svg" alt="Pingtan Land Cover — Google Earth Engine RF and SVM" width="100%"></p>
<p align="center"><strong>Coastal land-cover classification with Sentinel-2, SRTM and machine learning.</strong></p>
<p align="center">
  <img alt="Platform: Google Earth Engine" src="https://img.shields.io/badge/platform-Google%20Earth%20Engine-287ca3?style=flat-square">
  <img alt="JavaScript" src="https://img.shields.io/badge/language-JavaScript-f7df1e?style=flat-square&amp;logo=javascript&amp;logoColor=black">
  <img alt="Models: RF and SVM" src="https://img.shields.io/badge/models-RF%20%2B%20SVM-526d85?style=flat-square">
  <img alt="Features: 17" src="https://img.shields.io/badge/features-17-40844f?style=flat-square">
  <img alt="Classes: 5" src="https://img.shields.io/badge/classes-5-40844f?style=flat-square">
</p>
<p align="center"><a href="GEE_JavaScript/geegthb.js"><strong>Source script</strong></a> · <a href="https://code.earthengine.google.com/">GEE Code Editor</a> · <a href="#getting-started--usage">Getting started</a></p>

## Workflow at a glance

<p align="center"><img src="docs/media/workflow.svg" alt="Schematic of Sentinel-2 and SRTM processing, feature engineering, classification, evaluation and exports" width="100%"></p>

The checked-in script uses imagery filtered from 2024-10-01 to 2025-03-31 (end date exclusive). Training geometries must be supplied by the user; no classified maps or accuracy results are included here.

---

A robust Google Earth Engine (GEE) JavaScript implementation for coastal land cover classification using Sentinel-2 MSI imagery, Shuttle Radar Topography Mission (SRTM) DEM, and machine learning classifiers (Random Forest and Support Vector Machine). 

This repository features advanced spectral-topographic feature engineering and repeated random holdout validation to compare model performance. Random pixel-level splits do not establish spatial independence; the script also contains a seed-789 geometry-level split.

## 📌 Study Area: Pingtan Island
Pingtan is a core coastal island in Fujian, China, characterized by complex coastal zones, sandy beaches, built-up wind-break environments, and rapidly changing impervious surfaces.

---

## 🚀 Key Features

- **17-Dimensional Feature Space**: Integrates 10 optical bands from Sentinel-2 with engineered indices and topographic data.
  - *Spectral Indices*: NDVI, NDWI, MNDWI, NDBI.
  - *Bare Soil/Sand Sensitivity*: Bare Soil Index (BSI) optimized for coastal beach discrimination.
  - *Topography*: Elevation and Slope derived from SRTM GL1 (30m).
- **Advanced Cloud Masking**: Implements bitwise QA60 cloud and cirrus removal optimized for dry-season (October to March) composite synthesis.
- **Rigorous Accuracy Assessment**: Evaluates models using **3 repeated random holdout splits (approximately 50% training / 50% validation)** with dynamic seeds (`123`, `456`, `789`).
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
2. Open the [GEE Code Editor](https://code.earthengine.google.com/).
3. **Important Note on Assets**: Before running the script, you need to import your own manually collected geometries or training samples (`FeatureCollection`) named as follows in the script's `Imports` section:
   - `forest`, `cropland`, `water`, `urban`, `beach`
4. Paste the script into the editor and click **Run**.

---

## 📈 Evaluation Pipeline

The script executes repeated random holdout evaluation across three seeds; it is not spatially blocked cross-validation. The console will cleanly display:
- **Overall Accuracy & Kappa** trend across 3 independent splits.
- **Producer's & User's Accuracy arrays**, where the elements sequentially align with `[Forest, Cropland, Water, Urban, Beach]`.
- **Confusion Matrix Flattened Arrays** for tracking specific misclassifications (e.g., Urban vs. Beach spectral confusion).

---

## 💾 Export and Outputs
The script automatically prepares 10m-resolution TIFF export tasks to your Google Drive via the `Tasks` panel:
- `Landcover_RF_Classification`: Final Random Forest classification map.
- `Landcover_SVM_Classification`: Final Support Vector Machine classification map.
- `Raw_Image_17Bands`: A 32-bit floating-point 17-band composited stack ready for deep learning applications.
- `DL_Training_Samples`: CSV of sampled features and land-cover labels.

---

## 📜 License
The previous README declared MIT licensing, but no LICENSE file is currently present in this repository. The maintainer should confirm the intended license and add its full text; this documentation update does not grant new permissions.
