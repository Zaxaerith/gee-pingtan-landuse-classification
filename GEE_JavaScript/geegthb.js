var roi = ee.Geometry.Rectangle([119.65, 25.40, 119.88, 25.68]);
Map.centerObject(roi, 12);

function maskS2clouds(image) {
  var qa = image.select('QA60');
  var cloudBitMask = 1 << 10;
  var cirrusBitMask = 1 << 11;
  var mask = qa.bitwiseAnd(cloudBitMask).eq(0).and(qa.bitwiseAnd(cirrusBitMask).eq(0));
  return image.updateMask(mask).divide(10000); 
}

function addFeatures(image) {
  var ndvi = image.normalizedDifference(['B8', 'B4']).rename('NDVI');
  var ndwi = image.normalizedDifference(['B3', 'B8']).rename('NDWI');
  var mndwi = image.normalizedDifference(['B3', 'B11']).rename('MNDWI');
  var ndbi = image.normalizedDifference(['B11', 'B8']).rename('NDBI');
  
  var bsi = image.expression(
    '((B11 + B4) - (B8 + B2)) / ((B11 + B4) + (B8 + B2))', {
      'B2': image.select('B2'), 'B4': image.select('B4'),
      'B8': image.select('B8'), 'B11': image.select('B11')
  }).rename('BSI');
  
  var srtm = ee.Image('USGS/SRTMGL1_003');
  var elevation = srtm.select('elevation').rename('Elevation');
  var slope = ee.Terrain.slope(elevation).rename('Slope');
  
  return image.addBands([ndvi, ndwi, mndwi, ndbi, bsi, elevation, slope]);
}

var s2Col = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
              .filterBounds(roi)
              .filterDate('2024-10-01', '2025-03-31')
              .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 10))
              .map(maskS2clouds)
              .map(addFeatures);

var composite = s2Col.median().clip(roi);
Map.addLayer(composite, {bands: ['B4', 'B3', 'B2'], min: 0, max: 0.3}, '1. True color composite');

var bands = ['B2','B3','B4','B5','B6','B7','B8','B8A','B11','B12',
             'NDVI','NDWI','MNDWI','NDBI','BSI','Elevation','Slope'];

var forest_fixed   = ee.FeatureCollection(forest).map(function(f) { return f.set('landcover', 1); });
var cropland_fixed = ee.FeatureCollection(cropland).map(function(f) { return f.set('landcover', 2); });
var water_fixed    = ee.FeatureCollection(water).map(function(f) { return f.set('landcover', 3); });
var urban_fixed    = ee.FeatureCollection(urban).map(function(f) { return f.set('landcover', 4); });
var beach_fixed    = ee.FeatureCollection(beach).map(function(f) { return f.set('landcover', 5); });

var mySamples = forest_fixed.merge(cropland_fixed).merge(water_fixed).merge(urban_fixed).merge(beach_fixed);

var allFeatures = composite.select(bands).sampleRegions({
  collection: mySamples, 
  properties: ['landcover'], 
  scale: 10, 
  tileScale: 16
});

var seeds = ee.List([123, 456, 789]);

var runThreeTimes = seeds.map(function(seed) {
  seed = ee.Number(seed);
  var dataWithRandom = allFeatures.randomColumn('random', seed);
  
  var trainSet = dataWithRandom.filter(ee.Filter.lt('random', 0.5));
  var testSet = dataWithRandom.filter(ee.Filter.gte('random', 0.5));
  
  var classifierRF = ee.Classifier.smileRandomForest(100).train(trainSet, 'landcover', bands);
  var matrixRF = testSet.classify(classifierRF).errorMatrix('landcover', 'classification');
  
  var classifierSVM = ee.Classifier.libsvm().train(trainSet, 'landcover', bands);
  var matrixSVM = testSet.classify(classifierSVM).errorMatrix('landcover', 'classification');
  
  return ee.Feature(null, {
    'Seed': seed,
    'RF_OA': matrixRF.accuracy(),
    'RF_Kappa': matrixRF.kappa(),
    'RF_PA': matrixRF.producersAccuracy(),
    'RF_UA': matrixRF.consumersAccuracy(),
    'RF_Matrix': matrixRF.array(),
    'SVM_OA': matrixSVM.accuracy(),
    'SVM_Kappa': matrixSVM.kappa(),
    'SVM_PA': matrixSVM.producersAccuracy(),
    'SVM_UA': matrixSVM.consumersAccuracy(),
    'SVM_Matrix': matrixSVM.array()
  });
});

var resultsList = runThreeTimes.getInfo(); 

print('====================================================');
print('Random Forest (RF) 3x Independent Validation Results');
print('====================================================');
for (var i = 0; i < 3; i++) {
  print('The ' + (i+1) + ' th seed ' + resultsList[i].properties.Seed + ')');
  print('OA:', resultsList[i].properties.RF_OA);
  print('Kappa:', resultsList[i].properties.RF_Kappa);
  print('PA:', resultsList[i].properties.RF_PA);
  print('UA:', resultsList[i].properties.RF_UA);
  print('-------------');
}

print('====================================================');
print('Support Vector Machine (SVM) 3x Independent Validation Results');
print('====================================================');
for (var i = 0; i < 3; i++) {
  print('Run ' + (i+1) + ' (Seed: ' + resultsList[i].properties.Seed + ')');
  print('OA:', resultsList[i].properties.SVM_OA);
  print('Kappa:', resultsList[i].properties.SVM_Kappa);
  print('PA:', resultsList[i].properties.SVM_PA);
  print('UA:', resultsList[i].properties.SVM_UA);
  print('-------------');
}
print('====================================================');
print('Note: PA and UA arrays represent [Forest, Cropland, Water, Urban, Beach]');

print('====================================================');
print('Results');
print('====================================================');
print('Mean accuracy and standard deviation:');
print('====================================================');

var visPalette = ['008000', 'ADFF2F', '0000FF', 'FF0000', 'FFFF00'];

var finalRF = composite.classify(ee.Classifier.smileRandomForest(100).train(allFeatures, 'landcover', bands));
var finalSVM = composite.classify(ee.Classifier.libsvm().train(allFeatures, 'landcover', bands));

Map.addLayer(finalRF, {min: 1, max: 5, palette: visPalette}, '2. RF Classification');
Map.addLayer(finalSVM, {min: 1, max: 5, palette: visPalette}, '3. SVM Classification', false); 

var myRealSeed = 789;

var mySamplesWithRandom = mySamples.randomColumn('random_zone', myRealSeed);

var trainPoints = mySamplesWithRandom.filter(ee.Filter.lt('random_zone', 0.5));
var testPoints = mySamplesWithRandom.filter(ee.Filter.gte('random_zone', 0.5));

var trainFeatures = composite.select(bands).sampleRegions({
  collection: trainPoints, properties: ['landcover'], scale: 10, tileScale: 16
});
var testFeatures = composite.select(bands).sampleRegions({
  collection: testPoints, properties: ['landcover'], scale: 10, tileScale: 16
});

var realRF = ee.Classifier.smileRandomForest(100).train(trainFeatures, 'landcover', bands);
var realSVM = ee.Classifier.libsvm().train(trainFeatures, 'landcover', bands);

var finalAccuracyRF = testFeatures.classify(realRF).errorMatrix('landcover', 'classification').accuracy();
var finalAccuracySVM = testFeatures.classify(realSVM).errorMatrix('landcover', 'classification').accuracy();

print('====================================================');
print('Active Seed: ' + myRealSeed);
print('Random Forest (RF) Validation Accuracy:', finalAccuracyRF);
print('Support Vector Machine (SVM) Validation Accuracy:', finalAccuracySVM);
print('====================================================');

var exportRoi = composite.geometry();

Export.image.toDrive({
  image: finalRF,
  description: 'Landcover_RF_Classification',
  folder: 'GEE_Classification_Project',
  scale: 10,
  region: exportRoi,
  maxPixels: 1e13,
  fileFormat: 'GeoTIFF'
});

Export.image.toDrive({
  image: finalSVM,
  description: 'Landcover_SVM_Classification',
  folder: 'GEE_Classification_Project',
  scale: 10,
  region: exportRoi,
  maxPixels: 1e13,
  fileFormat: 'GeoTIFF'
});

print('Export tasks submitted! Click the Tasks tab to activate downloads.');
var dlFeatures = composite.select(bands).sampleRegions({
  collection: mySamples,
  properties: ['landcover'], 
  scale: 10, 
  tileScale: 16
});

Export.table.toDrive({
  collection: dlFeatures,
  description: 'DL_Training_Samples',
  folder: 'GEE_Classification_Project',
  fileFormat: 'CSV'
});

var fixedBandList = bands.map(function(bandName) {
  return composite.select(bandName).toFloat();
});
var exportImageFixed = ee.Image.cat(fixedBandList);

Export.image.toDrive({
  image: exportImageFixed, 
  description: 'Raw_Image_17Bands',
  folder: 'GEE_Classification_Project',
  scale: 10,
  region: composite.geometry(), 
  maxPixels: 1e13, 
  fileFormat: 'GeoTIFF'
});

print('Export tasks added successfully! Activate the new tasks in the Tasks tab.');
