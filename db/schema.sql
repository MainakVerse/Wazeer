CREATE TABLE IF NOT EXISTS users (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  name          text        NOT NULL,
  email         text        NOT NULL UNIQUE,  -- stored lowercased
  password_hash text        NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- Dummy clients shown on the Client Research page.
CREATE TABLE IF NOT EXISTS clients (
  id             integer     PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  name           text        NOT NULL UNIQUE,
  industry       text        NOT NULL,
  city           text        NOT NULL,
  contact_name   text        NOT NULL,
  contact_email  text        NOT NULL,
  status         text        NOT NULL CHECK (status IN ('Active', 'Prospect', 'On Hold')),
  annual_value   bigint      NOT NULL,  -- INR
  last_contacted date        NOT NULL
);

INSERT INTO clients (name, industry, city, contact_name, contact_email, status, annual_value, last_contacted) VALUES
  ('Crest Analytics',     'Technology',    'Bengaluru', 'Ananya Rao',     'ananya@crest.example',      'Active',   4800000, '2026-12-22'),
  ('Bharat Retail',       'Retail',        'Mumbai',    'Rohit Mehta',    'rohit@bharatretail.example','Prospect', 3200000, '2026-12-18'),
  ('Delta EduTech',       'Education',     'Pune',      'Sneha Kulkarni', 'sneha@deltaedu.example',    'Active',   2100000, '2026-12-27'),
  ('Ganga Logistics',     'Logistics',     'Kolkata',   'Arindam Sen',    'arindam@ganga.example',     'Active',   5600000, '2026-12-15'),
  ('Nimbus Healthcare',   'Healthcare',    'Hyderabad', 'Farah Khan',     'farah@nimbus.example',      'On Hold',  1800000, '2026-10-30'),
  ('Saffron Foods',       'Manufacturing', 'Ahmedabad', 'Kunal Patel',    'kunal@saffron.example',     'Prospect', 2700000, '2026-12-09'),
  ('Indus FinServe',      'Finance',       'Delhi',     'Priya Sharma',   'priya@indus.example',       'Active',   7400000, '2026-12-29'),
  ('Coral Hospitality',   'Hospitality',   'Kochi',     'Joseph Mathew',  'joseph@coral.example',      'On Hold',  1500000, '2026-11-12'),
  ('Vertex Infra',        'Construction',  'Chennai',   'Karthik Iyer',   'karthik@vertex.example',    'Active',   6100000, '2026-12-20'),
  ('Monsoon Media',       'Media',         'Jaipur',    'Neha Verma',     'neha@monsoon.example',      'Prospect',  950000, '2026-12-04'),
  ('Aravali Energy', 'Energy', 'Udaipur', 'Vikram Rathore', 'vikram@aravali.example', 'Active', 5200000, '2026-12-26'),
  ('Bluepeak Software', 'Technology', 'Pune', 'Isha Joshi', 'isha@bluepeak.example', 'Active', 3900000, '2026-12-23'),
  ('Chinar Textiles', 'Manufacturing', 'Srinagar', 'Aamir Dar', 'aamir@chinar.example', 'Prospect', 1600000, '2026-12-11'),
  ('Deccan Motors', 'Automotive', 'Hyderabad', 'Suresh Reddy', 'suresh@deccan.example', 'Active', 6800000, '2026-12-28'),
  ('Everest Insurance', 'Finance', 'Gurugram', 'Meera Kapoor', 'meera@everest.example', 'On Hold', 2300000, '2026-11-05'),
  ('Falcon Aviation', 'Aviation', 'Delhi', 'Aditya Malhotra', 'aditya@falcon.example', 'Prospect', 8200000, '2026-12-02'),
  ('Godavari Agritech', 'Agriculture', 'Nashik', 'Pooja Deshmukh', 'pooja@godavari.example', 'Active', 1400000, '2026-12-19'),
  ('Himalaya Pharma', 'Healthcare', 'Dehradun', 'Rakesh Negi', 'rakesh@himalaya.example', 'Active', 4400000, '2026-12-16'),
  ('Jalsa Events', 'Entertainment', 'Indore', 'Tanvi Jain', 'tanvi@jalsa.example', 'On Hold', 800000, '2026-10-21'),
  ('Kaveri Realty', 'Real Estate', 'Mysuru', 'Deepa Nair', 'deepa@kaveri.example', 'Prospect', 3600000, '2026-12-08'),
  ('Lotus Wellness', 'Healthcare', 'Goa', 'Maria Fernandes', 'maria@lotus.example', 'Active', 1200000, '2026-12-24'),
  ('Malabar Marine', 'Shipping', 'Mangaluru', 'Nikhil Shetty', 'nikhil@malabar.example', 'On Hold', 2900000, '2026-11-18'),
  ('Narmada Telecom', 'Telecom', 'Bhopal', 'Sanjay Tiwari', 'sanjay@narmada.example', 'Prospect', 5500000, '2026-12-13')
ON CONFLICT (name) DO NOTHING;

-- Demo logos: one made-up mark per client, stored as SVG markup.
ALTER TABLE clients ADD COLUMN IF NOT EXISTS logo text;

UPDATE clients AS c
   SET logo = format(
         '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="%s"/><path d="%s" fill="#fff"/></svg>',
         l.color, l.mark)
  FROM (VALUES
    ('Crest Analytics',   '#2a35e8', 'M6 23 16 8l10 15h-6l-4-6-4 6z'),
    ('Bharat Retail',     '#d9480f', 'M8 12h16l-2 13H10zM12 12a4 4 0 0 1 8 0h-2a2 2 0 0 0-4 0z'),
    ('Delta EduTech',     '#7a2ff2', 'M16 7l10 18H6zM16 15l-4 7h8z'),
    ('Ganga Logistics',   '#0b7285', 'M6 12q5-5 10 0t10 0v4q-5 5-10 0T6 16zM6 20q5-5 10 0t10 0v4q-5 5-10 0T6 24z'),
    ('Nimbus Healthcare', '#c2255c', 'M13 7h6v6h6v6h-6v6h-6v-6H7v-6h6z'),
    ('Saffron Foods',     '#e8890c', 'M16 6c8 7 8 15 0 20C8 21 8 13 16 6z'),
    ('Indus FinServe',    '#0f6b3c', 'M7 18h4v8H7zM14 12h4v14h-4zM21 6h4v20h-4z'),
    ('Coral Hospitality', '#e8590c', 'M6 22a10 10 0 0 1 20 0zM5 24h22v3H5z'),
    ('Vertex Infra',      '#343a63', 'M16 5l11 11-11 11L5 16zM16 11l-5 5 5 5 5-5z'),
    ('Monsoon Media',     '#1c6ed8', 'M11 7l15 9-15 9z'),
    ('Aravali Energy', '#b08900', 'M18 5 8 18h7l-1 9 10-13h-7z'),
    ('Bluepeak Software', '#1d4ed8', 'M5 25 13 9l5 9 3-5 6 12z'),
    ('Chinar Textiles', '#9d174d', 'M16 6l8 10-8 10-8-10z'),
    ('Deccan Motors', '#b91c1c', 'M8 12h16l3 7v5H5v-5zM9 25h4v3H9zM19 25h4v3h-4z'),
    ('Everest Insurance', '#155e75', 'M16 5l10 4v7c0 6-4 9-10 11-6-2-10-5-10-11V9z'),
    ('Falcon Aviation', '#334155', 'M4 17 28 7 18 27l-3-8z'),
    ('Godavari Agritech', '#3f7d20', 'M16 28V16C16 9 21 6 27 6c0 7-4 11-11 10C9 17 5 13 5 8c7 0 11 3 11 8z'),
    ('Himalaya Pharma', '#0e7490', 'M9 19 19 9a4.5 4.5 0 0 1 6 6L15 25a4.5 4.5 0 0 1-6-6z'),
    ('Jalsa Events', '#a21caf', 'M16 5l3 8 8 3-8 3-3 8-3-8-8-3 8-3z'),
    ('Kaveri Realty', '#92400e', 'M16 6l11 10h-3v10h-6v-7h-4v7H8V16H5z'),
    ('Lotus Wellness', '#be185d', 'M16 6c5 5 5 11 0 18-5-7-5-13 0-18zM5 13c7 0 10 4 11 11-7 0-11-4-11-11zM27 13c-7 0-10 4-11 11 7 0 11-4 11-11z'),
    ('Malabar Marine', '#1e3a8a', 'M15 5v15H7zM18 9l8 11h-8zM5 22h22l-4 5H9z'),
    ('Narmada Telecom', '#6d28d9', 'M14 14h4l3 13H11zM16 6a4 4 0 1 1 0 8 4 4 0 0 1 0-8z')
  ) AS l(name, color, mark)
 WHERE c.name = l.name;
