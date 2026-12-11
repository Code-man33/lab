/*
# Seed Indian-standard test catalog

1. Purpose
- Populates `test_catalog` and `test_parameters` with commonly offered
  tests in a small Indian clinical laboratory: CBC, ESR, blood grouping,
  blood sugar (F/PP), HbA1c, LFT, KFT/RFT, lipid profile, thyroid profile,
  urine routine, widal, and more.
- Prices in INR, typical of small labs.
- Reference ranges follow common Indian clinical lab practice; separate
  male/female ranges where they differ (haemoglobin, etc.).

2. Security
- No policy changes; rows inserted via the migration owner.
- Idempotent: tests are looked up by their stable `code`, parameters
  deleted and re-inserted per test only when missing.
*/

INSERT INTO test_catalog (code, name, category, price, sample_type) VALUES
  ('CBC', 'Complete Blood Count (CBC)', 'Haematology', 300, 'EDTA Whole Blood'),
  ('ESR', 'Erythrocyte Sedimentation Rate (ESR)', 'Haematology', 150, 'EDTA Whole Blood'),
  ('BG', 'Blood Grouping & Rh Typing', 'Haematology', 100, 'EDTA Whole Blood'),
  ('HB', 'Haemoglobin Estimation', 'Haematology', 100, 'EDTA Whole Blood'),
  ('BTCT', 'Bleeding & Clotting Time', 'Haematology', 150, 'Capillary Blood'),
  ('MP', 'Malarial Parasite (MP)', 'Haematology', 150, 'EDTA Whole Blood'),
  ('FBS', 'Fasting Blood Sugar (FBS)', 'Biochemistry', 80, 'Fluoride Plasma'),
  ('PPBS', 'Post Prandial Blood Sugar (PPBS)', 'Biochemistry', 80, 'Fluoride Plasma'),
  ('RBS', 'Random Blood Sugar (RBS)', 'Biochemistry', 80, 'Fluoride Plasma'),
  ('HBA1C', 'Glycated Haemoglobin (HbA1c)', 'Biochemistry', 450, 'EDTA Whole Blood'),
  ('LFT', 'Liver Function Test (LFT)', 'Biochemistry', 500, 'Serum'),
  ('KFT', 'Kidney Function Test (KFT/RFT)', 'Biochemistry', 500, 'Serum'),
  ('LIPID', 'Lipid Profile', 'Biochemistry', 450, 'Serum'),
  ('ELECTRO', 'Serum Electrolytes', 'Biochemistry', 400, 'Serum'),
  ('URIC', 'Serum Uric Acid', 'Biochemistry', 150, 'Serum'),
  ('CALCIUM', 'Serum Calcium', 'Biochemistry', 150, 'Serum'),
  ('PHOS', 'Serum Phosphorus', 'Biochemistry', 150, 'Serum'),
  ('TSH', 'TSH (Ultrasensitive)', 'Thyroid', 300, 'Serum'),
  ('THYRO3', 'Thyroid Profile (T3, T4, TSH)', 'Thyroid', 500, 'Serum'),
  ('THYRO4', 'Thyroid Profile (FT3, FT4, TSH)', 'Thyroid', 600, 'Serum'),
  ('URINE', 'Urine Routine & Microscopy', 'Clinical Pathology', 150, 'Urine'),
  ('STOOL', 'Stool Routine & Microscopy', 'Clinical Pathology', 150, 'Stool'),
  ('SEMIN', 'Semen Analysis', 'Clinical Pathology', 300, 'Semen'),
  ('WIDAL', 'Widal Test (Slide Agglutination)', 'Serology', 200, 'Serum'),
  ('DENGU', 'Dengue NS1 / IgG / IgM', 'Serology', 500, 'Serum'),
  ('TYPHIDOT', 'Typhidot (IgG / IgM)', 'Serology', 350, 'Serum'),
  ('HIV', 'HIV I & II (Rapid Screening)', 'Serology', 200, 'Serum'),
  ('HBSAG', 'HBsAg (Australia Antigen)', 'Serology', 200, 'Serum'),
  ('HCV', 'HCV (Rapid Screening)', 'Serology', 300, 'Serum'),
  ('VDRL', 'VDRL', 'Serology', 200, 'Serum'),
  ('CRP', 'C-Reactive Protein (CRP)', 'Serology', 300, 'Serum'),
  ('RA', 'RA Factor', 'Serology', 200, 'Serum'),
  ('ASO', 'ASO Titre', 'Serology', 250, 'Serum'),
  ('BILIRUBIN', 'Serum Bilirubin (Total/Direct)', 'Biochemistry', 200, 'Serum'),
  ('UREA', 'Blood Urea', 'Biochemistry', 150, 'Serum'),
  ('CREAT', 'Serum Creatinine', 'Biochemistry', 150, 'Serum'),
  ('SGOT', 'SGOT (AST)', 'Biochemistry', 150, 'Serum'),
  ('SGPT', 'SGPT (ALT)', 'Biochemistry', 150, 'Serum'),
  ('ALB', 'Serum Albumin', 'Biochemistry', 150, 'Serum'),
  ('PROTEIN', 'Serum Total Protein', 'Biochemistry', 150, 'Serum'),
  ('VITD', 'Vitamin D (25-OH)', 'Biochemistry', 1200, 'Serum'),
  ('VITB12', 'Vitamin B12', 'Biochemistry', 1000, 'Serum')
ON CONFLICT (code) DO NOTHING;

-- Parameters per test, referenced by stable code
DO $$
DECLARE
  v_test uuid;
BEGIN
  -- CBC
  SELECT id INTO v_test FROM test_catalog WHERE code = 'CBC';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_male, ref_female, sort_order) VALUES
      (v_test, 'Haemoglobin', 'g/dL', '13.0 - 17.0', '12.0 - 15.0', 1),
      (v_test, 'Total Leucocyte Count (TLC)', '/cumm', '4000 - 11000', '4000 - 11000', 2),
      (v_test, 'Platelet Count', '/cumm', '1.5 - 4.5 Lakh', '1.5 - 4.5 Lakh', 3),
      (v_test, 'RBC Count', 'mill/cumm', '4.5 - 5.5', '4.0 - 5.0', 4),
      (v_test, 'Packed Cell Volume (PCV)', '%', '40 - 50', '36 - 45', 5),
      (v_test, 'MCV', 'fL', '83 - 101', '83 - 101', 6),
      (v_test, 'MCH', 'pg', '27 - 32', '27 - 32', 7),
      (v_test, 'MCHC', 'g/dL', '32 - 35', '32 - 35', 8),
      (v_test, 'Neutrophils', '%', '40 - 80', '40 - 80', 9),
      (v_test, 'Lymphocytes', '%', '20 - 40', '20 - 40', 10),
      (v_test, 'Eosinophils', '%', '1 - 6', '1 - 6', 11),
      (v_test, 'Monocytes', '%', '2 - 10', '2 - 10', 12),
      (v_test, 'Basophils', '%', '0 - 1', '0 - 1', 13);
  END IF;

  -- ESR
  SELECT id INTO v_test FROM test_catalog WHERE code = 'ESR';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_male, ref_female, sort_order) VALUES
      (v_test, 'ESR (1st hour)', 'mm/hr', '0 - 15', '0 - 20', 1);
  END IF;

  -- BG
  SELECT id INTO v_test FROM test_catalog WHERE code = 'BG';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'ABO Group', '-', NULL, 1),
      (v_test, 'Rh (D) Type', '-', NULL, 2);
  END IF;

  -- HB
  SELECT id INTO v_test FROM test_catalog WHERE code = 'HB';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_male, ref_female, sort_order) VALUES
      (v_test, 'Haemoglobin', 'g/dL', '13.0 - 17.0', '12.0 - 15.0', 1);
  END IF;

  -- BT CT
  SELECT id INTO v_test FROM test_catalog WHERE code = 'BTCT';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'Bleeding Time', 'min', '1 - 5', 1),
      (v_test, 'Clotting Time', 'min', '4 - 10', 2);
  END IF;

  -- MP
  SELECT id INTO v_test FROM test_catalog WHERE code = 'MP';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'Malarial Parasite', '-', 'Not Detected', 1);
  END IF;

  -- FBS
  SELECT id INTO v_test FROM test_catalog WHERE code = 'FBS';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'Fasting Blood Sugar', 'mg/dL', '70 - 100', 1);
  END IF;

  -- PPBS
  SELECT id INTO v_test FROM test_catalog WHERE code = 'PPBS';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'Post Prandial Blood Sugar (2 hr)', 'mg/dL', 'Less than 140', 1);
  END IF;

  -- RBS
  SELECT id INTO v_test FROM test_catalog WHERE code = 'RBS';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'Random Blood Sugar', 'mg/dL', '70 - 140', 1);
  END IF;

  -- HBA1C
  SELECT id INTO v_test FROM test_catalog WHERE code = 'HBA1C';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'HbA1c', '%', '4.0 - 5.6', 1);
  END IF;

  -- LFT
  SELECT id INTO v_test FROM test_catalog WHERE code = 'LFT';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'Bilirubin (Total)', 'mg/dL', '0.2 - 1.2', 1),
      (v_test, 'Bilirubin (Direct)', 'mg/dL', '0.0 - 0.3', 2),
      (v_test, 'Bilirubin (Indirect)', 'mg/dL', '0.1 - 0.9', 3),
      (v_test, 'SGOT (AST)', 'U/L', 'Upto 40', 4),
      (v_test, 'SGPT (ALT)', 'U/L', 'Upto 40', 5),
      (v_test, 'Alkaline Phosphatase', 'U/L', '40 - 129', 6),
      (v_test, 'Total Protein', 'g/dL', '6.0 - 8.4', 7),
      (v_test, 'Albumin', 'g/dL', '3.5 - 5.2', 8),
      (v_test, 'Globulin', 'g/dL', '2.3 - 3.5', 9),
      (v_test, 'A/G Ratio', 'ratio', '1.0 - 2.1', 10);
  END IF;

  -- KFT
  SELECT id INTO v_test FROM test_catalog WHERE code = 'KFT';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'Blood Urea', 'mg/dL', '17 - 43', 1),
      (v_test, 'Blood Urea Nitrogen (BUN)', 'mg/dL', '8 - 20', 2),
      (v_test, 'Serum Creatinine', 'mg/dL', '0.6 - 1.3', 3),
      (v_test, 'Uric Acid', 'mg/dL', '3.5 - 7.2', 4),
      (v_test, 'Serum Calcium', 'mg/dL', '8.6 - 10.2', 5),
      (v_test, 'Serum Sodium', 'mmol/L', '135 - 145', 6),
      (v_test, 'Serum Potassium', 'mmol/L', '3.5 - 5.1', 7),
      (v_test, 'Serum Chloride', 'mmol/L', '98 - 107', 8);
  END IF;

  -- LIPID
  SELECT id INTO v_test FROM test_catalog WHERE code = 'LIPID';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'Total Cholesterol', 'mg/dL', 'Less than 200', 1),
      (v_test, 'Triglycerides', 'mg/dL', 'Less than 150', 2),
      (v_test, 'HDL Cholesterol', 'mg/dL', 'More than 40', 3),
      (v_test, 'LDL Cholesterol', 'mg/dL', 'Less than 100', 4),
      (v_test, 'VLDL Cholesterol', 'mg/dL', 'Less than 30', 5),
      (v_test, 'Cholesterol / HDL Ratio', 'ratio', 'Less than 5.0', 6);
  END IF;

  -- ELECTRO
  SELECT id INTO v_test FROM test_catalog WHERE code = 'ELECTRO';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'Serum Sodium', 'mmol/L', '135 - 145', 1),
      (v_test, 'Serum Potassium', 'mmol/L', '3.5 - 5.1', 2),
      (v_test, 'Serum Chloride', 'mmol/L', '98 - 107', 3),
      (v_test, 'Serum Bicarbonate', 'mmol/L', '22 - 28', 4);
  END IF;

  -- URIC
  SELECT id INTO v_test FROM test_catalog WHERE code = 'URIC';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_male, ref_female, sort_order) VALUES
      (v_test, 'Serum Uric Acid', 'mg/dL', '3.5 - 7.2', '2.6 - 6.0', 1);
  END IF;

  -- CALCIUM
  SELECT id INTO v_test FROM test_catalog WHERE code = 'CALCIUM';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'Serum Calcium', 'mg/dL', '8.6 - 10.2', 1);
  END IF;

  -- PHOS
  SELECT id INTO v_test FROM test_catalog WHERE code = 'PHOS';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'Serum Phosphorus', 'mg/dL', '2.5 - 4.5', 1);
  END IF;

  -- TSH
  SELECT id INTO v_test FROM test_catalog WHERE code = 'TSH';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'TSH (Ultrasensitive)', 'uIU/mL', '0.4 - 4.0', 1);
  END IF;

  -- THYRO3
  SELECT id INTO v_test FROM test_catalog WHERE code = 'THYRO3';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'Total T3', 'ng/dL', '80 - 200', 1),
      (v_test, 'Total T4', 'ug/dL', '5.0 - 12.0', 2),
      (v_test, 'TSH (Ultrasensitive)', 'uIU/mL', '0.4 - 4.0', 3);
  END IF;

  -- THYRO4
  SELECT id INTO v_test FROM test_catalog WHERE code = 'THYRO4';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'Free T3 (FT3)', 'pg/mL', '2.0 - 4.4', 1),
      (v_test, 'Free T4 (FT4)', 'ng/dL', '0.8 - 2.1', 2),
      (v_test, 'TSH (Ultrasensitive)', 'uIU/mL', '0.4 - 4.0', 3);
  END IF;

  -- URINE
  SELECT id INTO v_test FROM test_catalog WHERE code = 'URINE';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'Colour', '-', 'Pale Yellow', 1),
      (v_test, 'Appearance', '-', 'Clear', 2),
      (v_test, 'Reaction (pH)', 'pH', '4.5 - 8.0', 3),
      (v_test, 'Specific Gravity', '-', '1.003 - 1.035', 4),
      (v_test, 'Albumin / Protein', '-', 'Absent', 5),
      (v_test, 'Sugar', '-', 'Absent', 6),
      (v_test, 'Bile Salts', '-', 'Absent', 7),
      (v_test, 'Bile Pigments', '-', 'Absent', 8),
      (v_test, 'Ketone Bodies', '-', 'Absent', 9),
      (v_test, 'Pus Cells', '/HPF', '0 - 4', 10),
      (v_test, 'Epithelial Cells', '/HPF', 'Few', 11),
      (v_test, 'RBCs', '/HPF', 'Nil', 12),
      (v_test, 'Casts', '/HPF', 'Nil', 13),
      (v_test, 'Crystals', '-', 'Nil', 14),
      (v_test, 'Others', '-', NULL, 15);
  END IF;

  -- STOOL
  SELECT id INTO v_test FROM test_catalog WHERE code = 'STOOL';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'Colour', '-', 'Brown', 1),
      (v_test, 'Consistency', '-', 'Semi-solid', 2),
      (v_test, 'Mucus', '-', 'Absent', 3),
      (v_test, 'Blood', '-', 'Absent', 4),
      (v_test, 'Ova / Parasites', '-', 'Not Seen', 5),
      (v_test, 'Cysts', '-', 'Not Seen', 6),
      (v_test, 'Pus Cells', '/HPF', 'Nil', 7),
      (v_test, 'RBCs', '/HPF', 'Nil', 8),
      (v_test, 'Undigested Food Particles', '-', 'Absent', 9),
      (v_test, 'Reducing Substances', '-', 'Absent', 10);
  END IF;

  -- SEMIN
  SELECT id INTO v_test FROM test_catalog WHERE code = 'SEMIN';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'Volume', 'mL', '1.5 - 5.0', 1),
      (v_test, 'Colour', '-', 'Grey Opalescent', 2),
      (v_test, 'Liquefaction Time', 'min', '15 - 30', 3),
      (v_test, 'Viscosity', '-', 'Normal', 4),
      (v_test, 'pH', 'pH', '7.2 - 8.0', 5),
      (v_test, 'Sperm Count', 'mill/mL', 'More than 15', 6),
      (v_test, 'Total Sperm Count', 'mill', 'More than 39', 7),
      (v_test, 'Motility (Progressive)', '%', 'More than 32', 8),
      (v_test, 'Motility (Non-Progressive)', '%', 'Reported', 9),
      (v_test, 'Abnormal Forms', '%', 'Less than 4', 10),
      (v_test, 'Pus Cells', '/HPF', 'Nil', 11),
      (v_test, 'RBCs', '/HPF', 'Nil', 12);
  END IF;

  -- WIDAL
  SELECT id INTO v_test FROM test_catalog WHERE code = 'WIDAL';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'S. Typhi "O"', 'titre', 'Negative (1:20)', 1),
      (v_test, 'S. Typhi "H"', 'titre', 'Negative (1:20)', 2),
      (v_test, 'S. Paratyphi "AH"', 'titre', 'Negative (1:20)', 3),
      (v_test, 'S. Paratyphi "BH"', 'titre', 'Negative (1:20)', 4);
  END IF;

  -- DENGU
  SELECT id INTO v_test FROM test_catalog WHERE code = 'DENGU';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'Dengue NS1 Antigen', '-', 'Negative', 1),
      (v_test, 'Dengue IgG Antibody', '-', 'Negative', 2),
      (v_test, 'Dengue IgM Antibody', '-', 'Negative', 3);
  END IF;

  -- TYPHIDOT
  SELECT id INTO v_test FROM test_catalog WHERE code = 'TYPHIDOT';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'Typhidot IgG', '-', 'Negative', 1),
      (v_test, 'Typhidot IgM', '-', 'Negative', 2);
  END IF;

  -- HIV / HBSAG / HCV / VDRL
  SELECT id INTO v_test FROM test_catalog WHERE code = 'HIV';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'HIV I & II Antibody', '-', 'Non-Reactive', 1);
  END IF;

  SELECT id INTO v_test FROM test_catalog WHERE code = 'HBSAG';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'HBsAg', '-', 'Non-Reactive', 1);
  END IF;

  SELECT id INTO v_test FROM test_catalog WHERE code = 'HCV';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'HCV Antibody', '-', 'Non-Reactive', 1);
  END IF;

  SELECT id INTO v_test FROM test_catalog WHERE code = 'VDRL';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'VDRL', '-', 'Non-Reactive', 1);
  END IF;

  -- CRP
  SELECT id INTO v_test FROM test_catalog WHERE code = 'CRP';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'C-Reactive Protein', 'mg/L', 'Less than 6.0', 1);
  END IF;

  -- RA
  SELECT id INTO v_test FROM test_catalog WHERE code = 'RA';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'RA Factor', 'IU/mL', 'Less than 14.0', 1);
  END IF;

  -- ASO
  SELECT id INTO v_test FROM test_catalog WHERE code = 'ASO';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'ASO Titre', 'IU/mL', 'Less than 200', 1);
  END IF;

  -- BILIRUBIN
  SELECT id INTO v_test FROM test_catalog WHERE code = 'BILIRUBIN';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'Bilirubin (Total)', 'mg/dL', '0.2 - 1.2', 1),
      (v_test, 'Bilirubin (Direct)', 'mg/dL', '0.0 - 0.3', 2),
      (v_test, 'Bilirubin (Indirect)', 'mg/dL', '0.1 - 0.9', 3);
  END IF;

  -- UREA
  SELECT id INTO v_test FROM test_catalog WHERE code = 'UREA';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'Blood Urea', 'mg/dL', '17 - 43', 1);
  END IF;

  -- CREAT
  SELECT id INTO v_test FROM test_catalog WHERE code = 'CREAT';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'Serum Creatinine', 'mg/dL', '0.6 - 1.3', 1);
  END IF;

  -- SGOT
  SELECT id INTO v_test FROM test_catalog WHERE code = 'SGOT';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'SGOT (AST)', 'U/L', 'Upto 40', 1);
  END IF;

  -- SGPT
  SELECT id INTO v_test FROM test_catalog WHERE code = 'SGPT';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'SGPT (ALT)', 'U/L', 'Upto 40', 1);
  END IF;

  -- ALB
  SELECT id INTO v_test FROM test_catalog WHERE code = 'ALB';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'Serum Albumin', 'g/dL', '3.5 - 5.2', 1);
  END IF;

  -- PROTEIN
  SELECT id INTO v_test FROM test_catalog WHERE code = 'PROTEIN';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'Serum Total Protein', 'g/dL', '6.0 - 8.4', 1);
  END IF;

  -- VITD
  SELECT id INTO v_test FROM test_catalog WHERE code = 'VITD';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'Vitamin D (25-OH)', 'ng/mL', '30 - 100', 1);
  END IF;

  -- VITB12
  SELECT id INTO v_test FROM test_catalog WHERE code = 'VITB12';
  IF v_test IS NOT NULL AND NOT EXISTS (SELECT 1 FROM test_parameters WHERE test_id = v_test) THEN
    INSERT INTO test_parameters (test_id, name, unit, ref_general, sort_order) VALUES
      (v_test, 'Vitamin B12', 'pg/mL', '200 - 900', 1);
  END IF;
END $$;
