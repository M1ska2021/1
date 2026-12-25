-- WT2 Assignment 3 — Variant 11 (Car Rental)
-- Seed data: 6 customers, 10 cars, 10 rentals
-- Personal element: Maksut Alibi (Group SE2523, Student ID 251683)

INSERT INTO customers (id, full_name, email, phone, driver_license, driver_age, created_at)
VALUES
  (
    'b1e2c3d4-0001-4a00-8000-000000000001',
    'Maksut Alibi (ID 251683)',
    'maksut.alibi@astanait.edu.kz',
    '+77012516830',
    'KZ-251683-MA',
    21,
    '2026-11-01T08:00:00Z'
  ),
  (
    'b1e2c3d4-0001-4a00-8000-000000000002',
    'Aigerim Nurlan',
    'aigerim.nurlan@example.kz',
    '+77015551002',
    'KZ-441002-AN',
    27,
    '2026-11-02T09:15:00Z'
  ),
  (
    'b1e2c3d4-0001-4a00-8000-000000000003',
    'Timur Serikbay',
    'timur.serikbay@example.kz',
    '+77025551003',
    'KZ-441003-TS',
    31,
    '2026-11-03T10:30:00Z'
  ),
  (
    'b1e2c3d4-0001-4a00-8000-000000000004',
    'Dana Kassymova',
    'dana.kassymova@example.kz',
    '+77055551004',
    'KZ-441004-DK',
    25,
    '2026-11-04T11:45:00Z'
  ),
  (
    'b1e2c3d4-0001-4a00-8000-000000000005',
    'Arman Bekbolat',
    'arman.bekbolat@example.kz',
    '+77075551005',
    'KZ-441005-AB',
    35,
    '2026-11-05T13:00:00Z'
  ),
  (
    'b1e2c3d4-0001-4a00-8000-000000000006',
    'Madina Ospanova',
    'madina.ospanova@example.kz',
    '+77085551006',
    'KZ-441006-MO',
    24,
    '2026-11-06T14:20:00Z'
  );

INSERT INTO cars (id, make, model, year, plate, daily_rate, transmission, seats, available, notes, created_at, updated_at)
VALUES
  (
    'a3f1d2e4-11b0-4c9e-8a11-000000000001',
    'Toyota',
    'Camry',
    2024,
    '777ALA01',
    22000.00,
    'automatic',
    5,
    false,
    'Fleet flagship sedan registered by Maksut Alibi (Group SE2523, ID 251683).',
    '2026-12-01T09:00:00Z',
    '2026-12-24T09:00:00Z'
  ),
  (
    'a3f1d2e4-11b0-4c9e-8a11-000000000002',
    'Hyundai',
    'Elantra',
    2023,
    '102AST01',
    14500.00,
    'automatic',
    5,
    true,
    'Fuel-efficient city sedan with winter tires installed.',
    '2026-12-02T10:15:00Z',
    '2026-12-02T10:15:00Z'
  ),
  (
    'a3f1d2e4-11b0-4c9e-8a11-000000000003',
    'Kia',
    'K5',
    2025,
    '505ALM02',
    24000.00,
    'automatic',
    5,
    false,
    'Currently on an active corporate booking.',
    '2026-12-03T11:30:00Z',
    '2026-12-23T14:20:00Z'
  ),
  (
    'a3f1d2e4-11b0-4c9e-8a11-000000000004',
    'Chevrolet',
    'Cobalt',
    2022,
    '214SHY17',
    9500.00,
    'manual',
    5,
    true,
    'Budget-friendly option for daily city commuting.',
    '2026-12-04T08:45:00Z',
    '2026-12-04T08:45:00Z'
  ),
  (
    'a3f1d2e4-11b0-4c9e-8a11-000000000005',
    'Toyota',
    'Land Cruiser Prado',
    2024,
    '909VIP01',
    48000.00,
    'automatic',
    7,
    true,
    '7-seat SUV suited for mountain routes and highway travel.',
    '2026-12-05T13:10:00Z',
    '2026-12-05T13:10:00Z'
  ),
  (
    'a3f1d2e4-11b0-4c9e-8a11-000000000006',
    'Nissan',
    'Qashqai',
    2021,
    '318KAR09',
    17000.00,
    'cvt',
    5,
    true,
    'Compact crossover with smooth CVT transmission.',
    '2026-12-06T15:00:00Z',
    '2026-12-06T15:00:00Z'
  ),
  (
    'a3f1d2e4-11b0-4c9e-8a11-000000000007',
    'Renault',
    'Duster',
    2020,
    '442AKM03',
    13000.00,
    'manual',
    5,
    false,
    'Scheduled for seasonal maintenance check.',
    '2026-12-07T09:20:00Z',
    '2026-12-12T16:00:00Z'
  ),
  (
    'a3f1d2e4-11b0-4c9e-8a11-000000000008',
    'Subaru',
    'Forester',
    2023,
    '620ALM02',
    21000.00,
    'cvt',
    5,
    true,
    'All-wheel drive crossover with roof rack support.',
    '2026-12-08T12:00:00Z',
    '2026-12-08T12:00:00Z'
  ),
  (
    'a3f1d2e4-11b0-4c9e-8a11-000000000009',
    'Mercedes-Benz',
    'V-Class',
    2024,
    '888AST01',
    55000.00,
    'automatic',
    8,
    true,
    'Executive minivan for airport transfers and group trips.',
    '2026-12-09T14:40:00Z',
    '2026-12-09T14:40:00Z'
  ),
  (
    'a3f1d2e4-11b0-4c9e-8a11-000000000010',
    'Mazda',
    'MX-5 Miata',
    2022,
    '007ALM02',
    32000.00,
    'manual',
    2,
    true,
    'Two-seat sports roadster for weekend drives.',
    '2026-12-10T17:10:00Z',
    '2026-12-10T17:10:00Z'
  );

INSERT INTO rentals (id, car_id, customer_id, start_date, end_date, total_amount, status, notes, created_at)
VALUES
  (
    'c2d3e4f5-0002-4b00-9000-000000000001',
    'a3f1d2e4-11b0-4c9e-8a11-000000000001',
    'b1e2c3d4-0001-4a00-8000-000000000001',
    '2026-11-10',
    '2026-11-14',
    110000.00,
    'completed',
    'Astana city business trip — returned on time.',
    '2026-11-09T10:00:00Z'
  ),
  (
    'c2d3e4f5-0002-4b00-9000-000000000002',
    'a3f1d2e4-11b0-4c9e-8a11-000000000001',
    'b1e2c3d4-0001-4a00-8000-000000000002',
    '2026-12-24',
    '2026-12-28',
    110000.00,
    'active',
    'Winter holiday family rental.',
    '2026-12-23T12:00:00Z'
  ),
  (
    'c2d3e4f5-0002-4b00-9000-000000000003',
    'a3f1d2e4-11b0-4c9e-8a11-000000000002',
    'b1e2c3d4-0001-4a00-8000-000000000003',
    '2026-11-05',
    '2026-11-08',
    58000.00,
    'completed',
    'Weekend commute around Astana.',
    '2026-11-04T09:30:00Z'
  ),
  (
    'c2d3e4f5-0002-4b00-9000-000000000004',
    'a3f1d2e4-11b0-4c9e-8a11-000000000003',
    'b1e2c3d4-0001-4a00-8000-000000000004',
    '2026-12-23',
    '2026-12-29',
    168000.00,
    'active',
    'Corporate executive week-long booking.',
    '2026-12-22T15:00:00Z'
  ),
  (
    'c2d3e4f5-0002-4b00-9000-000000000005',
    'a3f1d2e4-11b0-4c9e-8a11-000000000004',
    'b1e2c3d4-0001-4a00-8000-000000000005',
    '2026-11-20',
    '2026-11-23',
    38000.00,
    'completed',
    'Short-term budget city rental.',
    '2026-11-19T08:15:00Z'
  ),
  (
    'c2d3e4f5-0002-4b00-9000-000000000006',
    'a3f1d2e4-11b0-4c9e-8a11-000000000005',
    'b1e2c3d4-0001-4a00-8000-000000000001',
    '2026-12-01',
    '2026-12-04',
    192000.00,
    'completed',
    'Burabay highway trip by Maksut Alibi.',
    '2026-11-30T16:40:00Z'
  ),
  (
    'c2d3e4f5-0002-4b00-9000-000000000007',
    'a3f1d2e4-11b0-4c9e-8a11-000000000006',
    'b1e2c3d4-0001-4a00-8000-000000000006',
    '2026-12-06',
    '2026-12-09',
    68000.00,
    'completed',
    'Karaganda round-trip crossover booking.',
    '2026-12-05T11:20:00Z'
  ),
  (
    'c2d3e4f5-0002-4b00-9000-000000000008',
    'a3f1d2e4-11b0-4c9e-8a11-000000000007',
    'b1e2c3d4-0001-4a00-8000-000000000003',
    '2026-12-10',
    '2026-12-12',
    39000.00,
    'cancelled',
    'Cancelled by customer due to schedule change.',
    '2026-12-08T14:00:00Z'
  ),
  (
    'c2d3e4f5-0002-4b00-9000-000000000009',
    'a3f1d2e4-11b0-4c9e-8a11-000000000008',
    'b1e2c3d4-0001-4a00-8000-000000000002',
    '2026-12-11',
    '2026-12-15',
    105000.00,
    'completed',
    'Mountain ski trip with AWD Subaru.',
    '2026-12-10T09:10:00Z'
  ),
  (
    'c2d3e4f5-0002-4b00-9000-000000000010',
    'a3f1d2e4-11b0-4c9e-8a11-000000000009',
    'b1e2c3d4-0001-4a00-8000-000000000004',
    '2026-11-15',
    '2026-11-18',
    220000.00,
    'completed',
    'Airport transfer and conference shuttle service.',
    '2026-11-14T13:30:00Z'
  );
