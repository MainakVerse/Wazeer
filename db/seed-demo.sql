-- Optional demo rows. Not run by `npm run db:init`; run by hand on an empty database, after schema.sql.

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
  ('Narmada Telecom', 'Telecom', 'Bhopal', 'Sanjay Tiwari', 'sanjay@narmada.example', 'Prospect', 5500000, '2026-12-13'),
  ('Intime Group', 'Consulting', 'Kolkata', 'Amitava Roy', 'amitava@intime.example', 'Active', 18000000, '2026-12-20'),
  ('Vaman Tech', 'Technology', 'Pune', 'Varun Deshpande', 'varun@vamantech.example', 'Active', 12000000, '2026-12-21'),
  ('Humax Corp', 'Finance', 'Mumbai', 'Harsh Malhotra', 'harsh@humax.example', 'Active', 24000000, '2026-12-22'),
  ('Bazzaire AI', 'Retail', 'Bengaluru', 'Bhavna Shah', 'bhavna@bazzaire.example', 'Active', 9000000, '2026-12-23'),
  ('PromptWorks', 'Technology', 'Hyderabad', 'Prakash Rao', 'prakash@promptworks.example', 'Active', 6000000, '2026-12-24'),
  ('AOIN Labs', 'Technology', 'Gurugram', 'Anil Oberoi', 'anil@aoinlabs.example', 'Active', 15000000, '2026-12-25'),
  ('Trinity Digital', 'Media', 'Chennai', 'Tara Krishnan', 'tara@trinity.example', 'Active', 3600000, '2026-12-26'),
  ('Nester Infra', 'Real Estate', 'Kolkata', 'Nandini Ghosh', 'nandini@nester.example', 'Active', 4800000, '2026-12-27'),
  ('EduPro', 'Education', 'Delhi', 'Esha Kapoor', 'esha@edupro.example', 'Active', 7200000, '2026-12-28'),
  ('Yuktum Solutions', 'Technology', 'Ahmedabad', 'Yash Mehta', 'yash@yuktum.example', 'Active', 6600000, '2026-12-20')
ON CONFLICT (name) DO NOTHING;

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
    ('Narmada Telecom', '#6d28d9', 'M14 14h4l3 13H11zM16 6a4 4 0 1 1 0 8 4 4 0 0 1 0-8z'),
    ('Intime Group', '#0b47e8', 'M6 10l5 14 5-10 5 10 5-14h-4l-2 6-3-6h-2l-3 6-2-6z'),
    ('Vaman Tech', '#7a2ff2', 'M6 10l5 14 5-10 5 10 5-14h-4l-2 6-3-6h-2l-3 6-2-6z'),
    ('Humax Corp', '#0f6b3c', 'M6 10l5 14 5-10 5 10 5-14h-4l-2 6-3-6h-2l-3 6-2-6z'),
    ('Bazzaire AI', '#d9480f', 'M6 10l5 14 5-10 5 10 5-14h-4l-2 6-3-6h-2l-3 6-2-6z'),
    ('PromptWorks', '#1c6ed8', 'M6 10l5 14 5-10 5 10 5-14h-4l-2 6-3-6h-2l-3 6-2-6z'),
    ('AOIN Labs', '#334155', 'M6 10l5 14 5-10 5 10 5-14h-4l-2 6-3-6h-2l-3 6-2-6z'),
    ('Trinity Digital', '#a21caf', 'M6 10l5 14 5-10 5 10 5-14h-4l-2 6-3-6h-2l-3 6-2-6z'),
    ('Nester Infra', '#92400e', 'M6 10l5 14 5-10 5 10 5-14h-4l-2 6-3-6h-2l-3 6-2-6z'),
    ('EduPro', '#b91c1c', 'M6 10l5 14 5-10 5 10 5-14h-4l-2 6-3-6h-2l-3 6-2-6z'),
    ('Yuktum Solutions', '#0e7490', 'M6 10l5 14 5-10 5 10 5-14h-4l-2 6-3-6h-2l-3 6-2-6z')
  ) AS l(name, color, mark)
 WHERE c.name = l.name;

INSERT INTO client_research (client_id, data)
SELECT c.id, jsonb_build_object(
    'sector', r.sector,
    'website', 'www.' || split_part(c.contact_email, '@', 2),
    'engagement', r.engagement,
    'reviewed', c.status <> 'Prospect',
    'note', CASE c.status
      WHEN 'Active' THEN 'Preparing for the quarterly review meeting on 15 Jan 2027.'
      WHEN 'Prospect' THEN 'Preparing for initial scoping meeting on 15 Jan 2027.'
      ELSE 'Engagement paused. Revisit plans in the Feb 2027 check-in.' END,
    'updatedAt', '2026-12-28',
    'updatedBy', 'Mainak C.',
    'overview', format('%s works in the %s sector from %s, India, focused on %s.', c.name, r.sector, c.city, r.focus),
    'products', format('Delivers %s, with revenue from %s.', r.focus, r.revenue),
    'developments', jsonb_build_array(r.news1, r.news2),
    'problems', jsonb_build_array(
      format('Data is likely siloed across %s.', r.silos),
      format('Limited real-time visibility into %s.', r.gap)),
    'technology', format('Uses %s (%s mentioned in a recent release).', r.stack, r.cloud),
    'questions', jsonb_build_array(
      'What are the key delivery and business outcomes for this engagement?',
      format('How is data on %s managed across teams today?', r.gap),
      'What are the constraints (timeline, compliance, security, procurement)?'),
    'contacts', jsonb_build_array(
      jsonb_build_object('initials', left(c.contact_name, 1) || left(split_part(c.contact_name, ' ', 2), 1), 'role', 'Chief Executive Officer'),
      jsonb_build_object('initials', (ARRAY['AK','NS','VM','RB','SD'])[c.id % 5 + 1], 'role', replace(r.role, ' - ', ' – ')),
      jsonb_build_object('initials', (ARRAY['PD','MG','HT','JK'])[c.id % 4 + 1], 'role', 'Head – IT & Digital')),
    'sources', jsonb_build_array(
      jsonb_build_object('title', 'Company Website – About Us', 'date', '2026-10-12'),
      jsonb_build_object('title', 'Annual Report FY25 (PDF)', 'date', '2026-06-30'),
      jsonb_build_object('title', 'Press Release – ' || r.engagement, 'date', '2026-09-20'),
      jsonb_build_object('title', 'Tech Modernisation Note', 'date', '2025-08-15'),
      jsonb_build_object('title', 'Industry Article – Expansion Plans', 'date', '2025-07-10')))
  FROM clients c
  JOIN (VALUES
    ('Crest Analytics', 'Technology & Analytics', 'Insights Cloud', 'analytics platforms for enterprises', 'annual subscriptions and implementation services', 'Launched a self-serve forecasting module.', 'Opened a delivery centre in Mysuru.', 'sales, delivery and support tools', 'customer usage, renewals and margin', 'Python, Snowflake and Power BI', 'AWS', 'Head - Engineering'),
    ('Bharat Retail', 'Retail & Consumer', 'Omnichannel Upgrade', 'multi-format retail stores and online ordering', 'in-store sales, e-commerce and private labels', 'Announced 40 new stores across western India.', 'Started a same-day delivery pilot in Mumbai.', 'store billing, warehouse and e-commerce systems', 'stock levels, shrinkage and store margins', 'Tally, an in-house POS and Shopify', 'Azure', 'Head - Store Operations'),
    ('Delta EduTech', 'Education Technology', 'Learning Platform 2.0', 'online courses and campus learning software', 'course fees and institution licences', 'Signed a skilling partnership with 12 colleges.', 'Added regional-language courses.', 'admissions, learning and finance systems', 'learner progress, drop-offs and fee collection', 'Moodle, Zoho CRM and Node.js', 'AWS', 'Head - Academic Delivery'),
    ('Ganga Logistics', 'Transport & Logistics', 'Fleet Visibility', 'road freight and warehousing across eastern India', 'freight contracts and storage fees', 'Added a multimodal hub near Kolkata.', 'Ordered 120 new trucks.', 'fleet, warehouse and billing systems', 'shipment status, fuel cost and fleet utilisation', 'a legacy TMS, GPS trackers and Excel', 'Azure', 'Head - Fleet Operations'),
    ('Nimbus Healthcare', 'Healthcare Services', 'Patient Data Hub', 'a network of multi-speciality clinics', 'consultations, diagnostics and health plans', 'Opened two diagnostic labs in Hyderabad.', 'Introduced teleconsultation for follow-ups.', 'clinic, lab and billing systems', 'bed use, claim status and patient follow-up', 'an on-prem HIS, Excel and a LIMS', 'Azure', 'Head - Clinical Operations'),
    ('Saffron Foods', 'Food Manufacturing', 'Plant Traceability', 'packaged spices and ready-to-cook foods', 'distributor sales and exports', 'Commissioned a new packing line in Sanand.', 'Entered the Gulf export market.', 'plant, quality and distributor systems', 'batch traceability, wastage and demand', 'SAP Business One and spreadsheets', 'AWS', 'Head - Plant Operations'),
    ('Indus FinServe', 'Financial Services', 'Lending Data Platform', 'retail and small business lending', 'interest income and processing fees', 'Raised new debt funding for rural lending.', 'Rolled out video KYC.', 'loan origination, collections and accounting', 'portfolio risk, delinquency and turnaround time', 'a core lending system, Salesforce and SQL Server', 'AWS', 'Head - Credit Operations'),
    ('Coral Hospitality', 'Hotels & Resorts', 'Guest Experience Suite', 'business hotels and coastal resorts', 'room nights, events and dining', 'Announced a new resort in Kumarakom.', 'Refreshed its loyalty programme.', 'property, booking and point-of-sale systems', 'occupancy, pricing and guest feedback', 'Opera PMS, channel managers and Excel', 'Azure', 'Head - Property Operations'),
    ('Vertex Infra', 'Infrastructure & Construction', 'Infra Data Platform', 'EPC, urban infrastructure and transport projects', 'project execution, O&M contracts and select PPP assets', 'Won a metro station package in Chennai.', 'Announced expansion into data centre infrastructure.', 'operations, finance and on-site systems', 'project cost, progress and resource utilisation', 'SAP (ERP), MS Project and a mix of on-prem and cloud systems', 'Azure', 'Head - Project Delivery'),
    ('Monsoon Media', 'Media & Entertainment', 'Content Operations Hub', 'digital content and campaign production', 'retainers, advertising and licensing', 'Launched a regional video channel.', 'Won a tourism campaign mandate.', 'production, ad sales and finance tools', 'campaign performance and project margin', 'Google Workspace, Trello and Zoho Books', 'Google Cloud', 'Head - Content'),
    ('Aravali Energy', 'Energy & Utilities', 'Grid Monitoring', 'solar and wind generation projects', 'long-term power purchase agreements', 'Added 150 MW of solar capacity near Jodhpur.', 'Announced a battery storage pilot.', 'plant SCADA, maintenance and finance systems', 'generation loss, downtime and receivables', 'SCADA, SAP PM and Excel', 'Azure', 'Head - Plant Operations'),
    ('Bluepeak Software', 'Software Services', 'Delivery Control Tower', 'custom software and managed services', 'time-and-material and fixed-price projects', 'Opened a sales office in Singapore.', 'Started an AI consulting practice.', 'project tracking, HR and billing tools', 'utilisation, burn rate and delivery risk', 'Jira, GitHub and Zoho People', 'AWS', 'Head - Delivery'),
    ('Chinar Textiles', 'Textiles & Apparel', 'Order-to-Dispatch', 'wool textiles and handcrafted apparel', 'wholesale orders and exports', 'Signed a distributor for European markets.', 'Set up a design studio in Srinagar.', 'design, production and order records', 'order status, inventory and artisan capacity', 'Tally and spreadsheets', 'Google Cloud', 'Head - Production'),
    ('Deccan Motors', 'Automotive', 'Dealer Data Platform', 'commercial vehicle components and dealerships', 'OEM supply, spares and servicing', 'Announced an EV component line.', 'Added eight service dealerships.', 'factory, dealer and warranty systems', 'warranty cost, spares demand and line output', 'SAP S/4HANA, a dealer portal and MES', 'AWS', 'Head - Manufacturing'),
    ('Everest Insurance', 'Insurance', 'Claims Modernisation', 'general and health insurance', 'premiums and investment income', 'Partnered with a bank for distribution.', 'Launched cashless claims in tier-2 cities.', 'policy, claims and partner systems', 'claim turnaround, fraud flags and renewals', 'a legacy policy system, Oracle and Excel', 'Azure', 'Head - Claims'),
    ('Falcon Aviation', 'Aviation Services', 'Maintenance Tracker', 'charter flights and aircraft maintenance', 'charter bookings and maintenance contracts', 'Added two aircraft to its charter fleet.', 'Started work on a new hangar in Delhi.', 'flight operations, maintenance and finance systems', 'aircraft availability, parts and cost per hour', 'an MRO package, AMOS and Excel', 'AWS', 'Head - Maintenance'),
    ('Godavari Agritech', 'Agriculture Technology', 'Farm Advisory App', 'farm inputs and crop advisory services', 'input sales and advisory subscriptions', 'Onboarded 9,000 farmers in Nashik district.', 'Began a drone spraying service.', 'field, dealer and accounting records', 'crop outcomes, dealer stock and collections', 'an Android field app, Excel and Tally', 'Google Cloud', 'Head - Field Operations'),
    ('Himalaya Pharma', 'Pharmaceuticals', 'Quality Data Lake', 'generic medicines and nutraceuticals', 'domestic sales and contract manufacturing', 'Cleared an audit for its Dehradun plant.', 'Added a new formulations line.', 'production, quality and regulatory systems', 'batch release time, deviations and stock', 'SAP ERP, a LIMS and paper batch records', 'Azure', 'Head - Quality'),
    ('Jalsa Events', 'Events & Entertainment', 'Event Planner Suite', 'weddings, concerts and corporate events', 'event management fees and ticketing', 'Booked a music festival series in Indore.', 'Added a corporate events team.', 'booking, vendor and payment records', 'event margin, vendor dues and pipeline', 'Google Sheets, WhatsApp and Tally', 'Google Cloud', 'Head - Events'),
    ('Kaveri Realty', 'Real Estate', 'Sales & Handover Portal', 'residential and mixed-use projects', 'unit sales and lease rentals', 'Launched a villa project in Mysuru.', 'Registered two new phases.', 'sales, construction and accounts systems', 'booking status, construction progress and dues', 'a property CRM, MS Project and Tally', 'AWS', 'Head - Projects'),
    ('Lotus Wellness', 'Health & Wellness', 'Member App', 'wellness centres and preventive programmes', 'memberships, therapies and retreats', 'Opened a retreat centre in South Goa.', 'Launched corporate wellness plans.', 'booking, membership and billing tools', 'member retention, slot use and revenue per centre', 'a booking app, Excel and Zoho Books', 'AWS', 'Head - Centre Operations'),
    ('Malabar Marine', 'Shipping & Marine', 'Vessel Operations Hub', 'coastal shipping and port services', 'charter hire and cargo handling', 'Added a coastal container route.', 'Upgraded handling equipment at Mangaluru.', 'vessel, port and finance systems', 'voyage cost, turnaround time and maintenance', 'a voyage system, Excel and on-prem servers', 'Azure', 'Head - Marine Operations'),
    ('Narmada Telecom', 'Telecommunications', 'Network Insight', 'broadband and enterprise connectivity', 'subscriptions and managed network contracts', 'Extended fibre to 30 towns in Madhya Pradesh.', 'Signed a smart-city network contract.', 'network, ticketing and billing systems', 'outages, churn and field team productivity', 'an OSS stack, a ticketing tool and Oracle', 'AWS', 'Head - Network Operations'),
    ('Intime Group', 'Technology & Consulting', 'Tax GPT Platform', 'tax advisory and business consulting', 'advisory retainers and compliance filings', 'Started an AI practice for tax teams.', 'Opened an advisory desk in Bengaluru.', 'tax research, client files and billing tools', 'filing status, research effort and billing', 'Excel, Tally and a document server', 'AWS', 'Head - Tax Practice'),
    ('Vaman Tech', 'Accounting Software', 'Vaman CA Studio', 'practice software for chartered accountants', 'subscriptions and onboarding fees', 'Signed 40 new CA firms.', 'Added a GST reconciliation module.', 'task, document and billing tools', 'return status and staff workload', 'Node.js, PostgreSQL and Excel', 'AWS', 'Head - Product'),
    ('Humax Corp', 'Financial Services', 'FINSAGE v1.0', 'wealth and lending products', 'interest income and advisory fees', 'Raised funds for a digital lending arm.', 'Announced an advisory app for retail investors.', 'core finance, CRM and risk systems', 'portfolio risk and turnaround time', 'a core lending system, Salesforce and Oracle', 'Azure', 'Head - Risk'),
    ('Bazzaire AI', 'Retail Technology', 'Bazzaire (MVP)', 'an AI shopping marketplace', 'seller commissions and subscriptions', 'Closed a seed round.', 'Onboarded 200 pilot sellers.', 'catalogue, order and payment tools', 'seller sales and returns', 'Next.js, Firebase and Sheets', 'Google Cloud', 'Head - Marketplace'),
    ('PromptWorks', 'Developer Tools', 'PromptStudio', 'tools for writing and testing prompts', 'team subscriptions', 'Released a public beta.', 'Partnered with a training company.', 'prompt files, test results and usage logs', 'prompt quality and model cost', 'Python, React and SQLite', 'AWS', 'Head - Engineering'),
    ('AOIN Labs', 'Cloud FinOps', 'AI FinOps (AOIN)', 'cloud and AI cost management', 'platform fees linked to savings', 'Launched an AI spend tracker.', 'Signed two enterprise pilots.', 'cloud bills, model usage and budgets', 'AI spend per team', 'Python, BigQuery and Looker', 'Google Cloud', 'Head - Platform'),
    ('Trinity Digital', 'Digital Agency', 'Trinity Portfolio', 'websites and brand work', 'project fees and retainers', 'Rebranded its studio.', 'Added a video production team.', 'case studies, leads and invoices', 'enquiries from the website', 'WordPress and Google Workspace', 'AWS', 'Head - Creative'),
    ('Nester Infra', 'Real Estate', 'Nester''s Notch', 'residential projects', 'unit sales and maintenance fees', 'Launched a new tower in New Town.', 'Opened online booking enquiries.', 'sales, construction and accounts records', 'booking status and dues', 'a property CRM, Excel and Tally', 'Azure', 'Head - Sales'),
    ('EduPro', 'Education Technology', 'EduPro LMS', 'professional courses', 'course fees', 'Added certification courses.', 'Signed three college partners.', 'admissions, content and fee systems', 'completion and fee collection', 'Moodle, Zoho CRM and Excel', 'AWS', 'Head - Academics'),
    ('Yuktum Solutions', 'IT Services', 'Yuktum Platform', 'workflow software for mid-size firms', 'licences and support contracts', 'Moved two clients to the cloud.', 'Announced a partner programme.', 'ticketing, project and billing tools', 'delivery status and margin', 'Java, MySQL and Jira', 'AWS', 'Head - Delivery')
  ) AS r(name, sector, engagement, focus, revenue, news1, news2, silos, gap, stack, cloud, role) ON r.name = c.name
ON CONFLICT (client_id) DO UPDATE SET data = excluded.data;

INSERT INTO intakes (client_id, title, service, source, owner, priority, status, estimate, received)
SELECT c.id, i.title, i.service, i.source, i.owner, i.priority, i.status, i.estimate, i.received::date
  FROM (VALUES
    ('Crest Analytics', 'Demand forecasting platform', 'Data & AI', 'Referral', 'Priya Nair', 'High', 'In Review', 2400000, '2026-12-28'),
    ('Bharat Retail', 'Omnichannel checkout revamp', 'Web App', 'Website', 'Aman Gupta', 'High', 'New', 3200000, '2026-12-30'),
    ('Delta EduTech', 'Student mobile app', 'Mobile App', 'Email', 'Sneha Das', 'Medium', 'Approved', 1800000, '2026-12-12'),
    ('Ganga Logistics', 'Fleet tracking dashboard', 'Data & AI', 'Event', 'Rahul Bose', 'Medium', 'Approved', 2600000, '2026-12-09'),
    ('Nimbus Healthcare', 'Patient portal security audit', 'Security', 'Referral', 'Priya Nair', 'High', 'In Review', 900000, '2026-12-21'),
    ('Saffron Foods', 'Plant ERP integration', 'Integration', 'Outreach', 'Aman Gupta', 'Low', 'New', 1500000, '2026-12-26'),
    ('Indus FinServe', 'KYC workflow automation', 'Automation', 'Website', 'Rahul Bose', 'High', 'Approved', 4100000, '2026-12-05'),
    ('Coral Hospitality', 'Booking engine upgrade', 'Web App', 'Email', 'Sneha Das', 'Low', 'In Review', 850000, '2026-12-14'),
    ('Vertex Infra', 'Site progress reporting app', 'Mobile App', 'Event', 'Aman Gupta', 'Medium', 'New', 1250000, '2026-12-29'),
    ('Monsoon Media', 'Content delivery migration', 'Cloud & DevOps', 'Outreach', 'Priya Nair', 'Low', 'New', 600000, '2026-12-24'),
    ('Aravali Energy', 'Grid analytics pilot', 'Data & AI', 'Referral', 'Rahul Bose', 'High', 'In Review', 2900000, '2026-12-18'),
    ('Deccan Motors', 'Dealer management system', 'Web App', 'Website', 'Sneha Das', 'Medium', 'Approved', 3700000, '2026-12-02'),
    ('Intime Group', 'Tax GPT Platform', 'Data & AI', 'Referral', 'Priya Nair', 'High', 'Approved', 18000000, '2026-09-04'),
    ('Vaman Tech', 'Vaman CA Studio', 'Web App', 'Referral', 'Aman Gupta', 'Medium', 'Approved', 12000000, '2026-09-08'),
    ('Humax Corp', 'FINSAGE v1.0', 'Data & AI', 'Referral', 'Rahul Bose', 'High', 'Approved', 24000000, '2026-09-02'),
    ('Bazzaire AI', 'Bazzaire (MVP)', 'Web App', 'Referral', 'Sneha Das', 'Medium', 'Approved', 9000000, '2026-09-11'),
    ('PromptWorks', 'PromptStudio', 'Web App', 'Referral', 'Aman Gupta', 'Low', 'Approved', 6000000, '2026-09-15'),
    ('AOIN Labs', 'AI FinOps (AOIN)', 'Data & AI', 'Referral', 'Rahul Bose', 'High', 'Approved', 15000000, '2026-09-05'),
    ('Trinity Digital', 'Trinity Portfolio', 'Web App', 'Referral', 'Sneha Das', 'Low', 'Approved', 3600000, '2026-09-09'),
    ('Nester Infra', 'Nester''s Notch', 'Web App', 'Referral', 'Priya Nair', 'Medium', 'Approved', 4800000, '2026-09-10'),
    ('EduPro', 'EduPro LMS', 'Web App', 'Referral', 'Aman Gupta', 'Medium', 'Approved', 7200000, '2026-09-07'),
    ('Yuktum Solutions', 'Yuktum Platform', 'Integration', 'Referral', 'Rahul Bose', 'Medium', 'Approved', 6600000, '2026-09-14')
  ) AS i(client, title, service, source, owner, priority, status, estimate, received)
  JOIN clients c ON c.name = i.client
ON CONFLICT (client_id, title) DO NOTHING;

-- Questionnaire tab: questions built from each client's own research, with the idea we would bring.
UPDATE client_research AS r
   SET data = r.data || jsonb_build_object('questionnaire', jsonb_build_array(
         jsonb_build_object('topic', 'Recent news',
           'question', format('We read this about you: "%s" What will it demand from your teams and systems over the next 12 months?', f.news1),
           'idea', format('Shape %s in phases, so it grows with this move.', f.engagement)),
         jsonb_build_object('topic', 'Expansion',
           'question', format('We also noticed: "%s" What has to be ready before it pays off, and what worries you most?', f.news2),
           'idea', 'A readiness checklist with owners and dates, reviewed every fortnight.'),
         jsonb_build_object('topic', 'Data',
           'question', format('Your data seems to sit across %s. Which is hardest to reconcile today, and who owns it?', f.silos),
           'idea', 'One shared data layer that reads from these systems without replacing them.'),
         jsonb_build_object('topic', 'Visibility',
           'question', format('How long does it take to get a trusted view of %s? Which decisions wait for it?', f.gap),
           'idea', format('A live dashboard for %s, with alerts when a number drifts.', f.gap)),
         jsonb_build_object('topic', 'Technology',
           'question', format('We understand you use %s. What must stay, and what would you gladly retire?', f.stack),
           'idea', format('Integrate what works first, then move the weakest part to %s.', f.cloud)),
         jsonb_build_object('topic', 'Success',
           'question', format('For %s, what result in the first 90 days would make this worth it for you?', f.engagement),
           'idea', 'A 6-week pilot with one team, measured against a baseline we agree together.')))
  FROM (
    SELECT client_id,
           data->>'engagement' AS engagement,
           data->'developments'->>0 AS news1,
           data->'developments'->>1 AS news2,
           substring(data->'problems'->>0 from 'across (.*)\.$') AS silos,
           substring(data->'problems'->>1 from 'into (.*)\.$') AS gap,
           substring(data->>'technology' from '^Uses (.*) \([^()]* mentioned') AS stack,
           substring(data->>'technology' from '\(([^()]*) mentioned') AS cloud
      FROM client_research
  ) AS f
 WHERE f.client_id = r.client_id;

-- Notes and Attachments tabs: dummy entries. The files themselves do not exist.
UPDATE client_research AS r
   SET data = r.data || jsonb_build_object(
         'notes', jsonb_build_array(
           jsonb_build_object('title', 'Meeting preparation', 'author', 'Mainak C.', 'date', '2026-12-28',
             'text', r.data->>'note'),
           jsonb_build_object('title', 'Discovery call summary', 'author', 'Priya Nair', 'date', '2026-12-18',
             'text', format('Discussed %s. %s wants quicker reporting before any large change.', r.data->>'engagement', c.contact_name)),
           jsonb_build_object('title', 'Pain point heard', 'author', 'Aman Gupta', 'date', '2026-12-09',
             'text', r.data->'problems'->>1),
           jsonb_build_object('title', 'Follow-up actions', 'author', 'Mainak C.', 'date', '2026-11-27',
             'text', format('Share two %s case studies, confirm the technical contact and request sample data.', lower(c.industry)))),
         'attachments', jsonb_build_array(
           jsonb_build_object('name', c.name || ' - Company Profile.pdf', 'size', '1.8 MB', 'author', 'Mainak C.', 'date', '2026-12-27'),
           jsonb_build_object('name', (r.data->>'engagement') || ' - Proposal Draft.docx', 'size', '420 KB', 'author', 'Priya Nair', 'date', '2026-12-22'),
           jsonb_build_object('name', (r.data->>'engagement') || ' - Effort Estimate.xlsx', 'size', '96 KB', 'author', 'Aman Gupta', 'date', '2026-12-19'),
           jsonb_build_object('name', 'Discovery Call - Minutes.pdf', 'size', '240 KB', 'author', 'Priya Nair', 'date', '2026-12-18'),
           jsonb_build_object('name', 'Solution Overview.pptx', 'size', '3.4 MB', 'author', 'Mainak C.', 'date', '2026-12-10'),
           jsonb_build_object('name', 'Mutual NDA - Signed.pdf', 'size', '310 KB', 'author', 'Aman Gupta', 'date', '2026-11-30')))
  FROM clients c
 WHERE c.id = r.client_id;

INSERT INTO intake_details (intake_id, data)
SELECT i.id, jsonb_build_object(
    'savedAt', to_char(i.received + 1, 'YYYY-MM-DD'),
    'duration', '12:18',
    'transcript', jsonb_build_array(
      jsonb_build_object('at', '00:00', 'speaker', split_part(i.owner, ' ', 1), 'you', true, 'text', 'Thanks for the time. Could you share the key business problem you want to solve?'),
      jsonb_build_object('at', '00:42', 'speaker', 'Client – CEO', 'you', false, 'text', d.problem),
      jsonb_build_object('at', '02:15', 'speaker', 'Client – IT Head', 'you', false, 'text', 'Our COO, project head and I will all be involved in the decisions.'),
      jsonb_build_object('at', '04:03', 'speaker', 'Client – COO', 'you', false, 'text', 'Ideally: ' || d.outcome || ' We would like to go live soon.'),
      jsonb_build_object('at', '05:20', 'speaker', split_part(i.owner, ' ', 1), 'you', true, 'text', 'So the first phase would be this. ' || d.scope),
      jsonb_build_object('at', '06:10', 'speaker', 'Client – IT Head', 'you', false, 'text', d.constraints),
      jsonb_build_object('at', '08:20', 'speaker', 'Client – CEO', 'you', false, 'text', 'We are positive about this and open to a phased approach.')),
    'form', jsonb_build_object(
      'problem', d.problem, 'outcome', d.outcome, 'scope', d.scope, 'constraints', d.constraints,
      'stakeholders', jsonb_build_array('CEO', 'COO', 'IT Head', 'Project Head'),
      'budget', CASE WHEN i.status = 'New' THEN '' WHEN i.estimate < 1000000 THEN 'Below ₹10,00,000'
        WHEN i.estimate < 2500000 THEN '₹10,00,000 – ₹25,00,000' WHEN i.estimate < 5000000 THEN '₹25,00,000 – ₹50,00,000' ELSE 'Above ₹50,00,000' END,
      -- A new request has no agreed timeline yet, so its page asks for one.
      'timeline', CASE WHEN i.status = 'New' THEN '' ELSE '3 – 4 months' END,
      'questions', E'• Who owns the source data and access?\n• Security and compliance requirements?\n• Phased rollout or all at once?',
      'nextStep', CASE i.status WHEN 'New' THEN 'Schedule discovery call' ELSE 'Share proposal (SOW draft)' END,
      'owner', i.owner,
      'due', to_char(i.received + 10, 'YYYY-MM-DD')),
    'signals', jsonb_build_array(
      jsonb_build_object('kind', 'Intent', 'at', '04:03', 'text', 'They want: ' || d.outcome),
      jsonb_build_object('kind', 'Concerns', 'at', '06:10', 'text', d.constraints),
      jsonb_build_object('kind', 'Urgency', 'at', '04:03', 'text', CASE i.priority WHEN 'High' THEN 'They are looking to go live in 3–4 months.' WHEN 'Medium' THEN 'They would like to start this quarter.' ELSE 'No fixed date; timing is flexible.' END),
      jsonb_build_object('kind', 'Sentiment', 'at', '08:20', 'text', 'Overall positive and open to a phased approach.')),
    'attachments', jsonb_build_array(
      jsonb_build_object('name', i.title || ' - Meeting Notes.pdf', 'size', '240 KB'),
      jsonb_build_object('name', i.client || ' - Requirements.docx', 'size', '96 KB')),
    'activity', jsonb_build_array(
      jsonb_build_object('text', 'Transcript added and form drafted', 'author', i.owner, 'date', to_char(i.received + 1, 'YYYY-MM-DD')),
      jsonb_build_object('text', 'Intake received via ' || lower(i.source), 'author', i.owner, 'date', to_char(i.received, 'YYYY-MM-DD'))))
  FROM (VALUES
    ('Crest Analytics', 'Forecasts are built by hand in spreadsheets and arrive too late to act on.', 'A single forecasting platform that refreshes daily with trusted numbers.', 'Phase 1: sales data pipeline, demand forecast models and planner dashboards.', 'Must integrate with the existing data warehouse; no change to source systems.'),
    ('Bharat Retail', 'Online and store checkouts run separately, so stock and offers do not match.', 'One checkout across web and stores with live stock and consistent offers.', 'Phase 1: unified cart, payments and inventory sync for two pilot cities.', 'Must keep the current POS hardware; no downtime in the festive season.'),
    ('Delta EduTech', 'Students use the website on phones, where lessons load slowly and drop off.', 'A fast mobile app with offline lessons and better course completion.', 'Phase 1: login, course player, offline downloads and progress tracking.', 'Must work on low-end Android phones and reuse the current content system.'),
    ('Ganga Logistics', 'There is no live view of where trucks are or which deliveries are late.', 'One dashboard for fleet position, delays and fuel use.', 'Phase 1: GPS data feed, live map, delay alerts and daily reports.', 'Must work with the GPS devices already fitted; patchy network on routes.'),
    ('Nimbus Healthcare', 'The patient portal has not had a security review since it was built.', 'A tested portal with risks fixed and evidence ready for auditors.', 'Penetration test, access review, data handling check and remediation plan.', 'Testing only in a staging copy; patient data must not leave India.'),
    ('Saffron Foods', 'Plant output and stock are typed into the ERP a day late.', 'Plant data flowing into the ERP automatically and on time.', 'Phase 1: connect two production lines and the warehouse to the ERP.', 'Must integrate with SAP; installation only during planned shutdowns.'),
    ('Indus FinServe', 'KYC checks are manual and new accounts take several days to open.', 'Most applications verified automatically within minutes.', 'Phase 1: document capture, identity checks and a review queue.', 'Must meet RBI KYC rules; every decision needs an audit trail.'),
    ('Coral Hospitality', 'The booking engine is slow and guests abandon payment.', 'A quicker booking journey and more direct bookings.', 'Phase 1: search, room selection and payment pages rebuilt.', 'Must keep the current property management system and channel manager.'),
    ('Vertex Infra', 'Site progress is reported on paper and reaches head office weekly.', 'Daily progress with photos visible to head office the same day.', 'Phase 1: mobile reporting, photo upload and project dashboard.', 'Must work offline at sites; simple enough for supervisors in Hindi and English.'),
    ('Monsoon Media', 'Content delivery runs on ageing servers that fail during traffic peaks.', 'A cloud setup that scales with demand at a lower monthly cost.', 'Move media storage, delivery and publishing pipeline to the cloud.', 'No broken links after the move; cutover must be outside live events.'),
    ('Aravali Energy', 'Grid faults are found only after customers complain.', 'Early warning of likely faults from meter and sensor data.', 'Pilot on one substation: data feed, anomaly alerts and dashboard.', 'Read-only access to control systems; data stays on company servers.'),
    ('Deccan Motors', 'Dealers use different tools, so orders and service history are scattered.', 'One dealer system for leads, orders and service records.', 'Phase 1: lead and order management for ten dealers.', 'Must integrate with SAP; dealers need training before rollout.'),
    ('Intime Group', 'Tax research takes hours and answers differ between teams.', 'A tax assistant that answers with cited sections in minutes.', 'Phase 1: ingest acts and circulars, cited answers and a review queue.', 'Client data must stay in India and every answer needs a source.'),
    ('Vaman Tech', 'CA firms track returns and documents across spreadsheets and chat.', 'One workspace for tasks, documents and due dates.', 'Phase 1: client register, task board, document vault and reminders.', 'Must import existing client data and support role based access.'),
    ('Humax Corp', 'Advisors cannot see risk and holdings in one place.', 'A single advisory and risk platform with daily data.', 'Phase 1: data pipeline, portfolio view and risk alerts.', 'Must meet RBI rules and the DPDP Act, with audit trails.'),
    ('Bazzaire AI', 'Sellers list products by hand and buyers cannot find them.', 'A working marketplace with AI listing and search.', 'Phase 1: seller onboarding, catalogue, search and checkout.', 'Launch before the festive season within a fixed budget.'),
    ('PromptWorks', 'Teams keep prompts in documents with no versions or tests.', 'A studio where prompts are versioned and tested.', 'Phase 1: editor, versions, test sets and cost tracking.', 'Must support more than one model provider.'),
    ('AOIN Labs', 'AI and cloud bills arrive late and nobody owns the overspend.', 'Daily spend by team with alerts and budgets.', 'Phase 1: billing connectors, allocation rules and dashboards.', 'Customer billing data must stay in the chosen region.'),
    ('Trinity Digital', 'The old portfolio is slow and does not bring enquiries.', 'A fast portfolio that captures leads.', 'Portfolio, case studies, enquiry form and analytics.', 'Content must be editable without a developer.'),
    ('Nester Infra', 'Buyers call the sales office for every status update.', 'A buyer portal showing bookings, progress and dues.', 'Buyer login, construction updates, documents and payments.', 'Must work well on phones and in Bengali and English.'),
    ('EduPro', 'The current LMS is slow and reports are built by hand.', 'A reliable LMS with live progress reports.', 'Phase 1: courses, assessments, payments and reports.', 'Student data needs consent records under the DPDP Act.'),
    ('Yuktum Solutions', 'Delivery, support and billing data do not connect.', 'One platform linking work, tickets and invoices.', 'Phase 1: workflow builder, ticketing and billing integration.', 'Must integrate with existing Jira and accounting data.')
  ) AS d(client, problem, outcome, scope, constraints)
  JOIN clients c ON c.name = d.client
  JOIN (SELECT x.*, n.name AS client FROM intakes x JOIN clients n ON n.id = x.client_id) i ON i.client_id = c.id
ON CONFLICT (intake_id) DO NOTHING;

-- An intake can take several meetings: the first transcript becomes meeting 1, then follow-ups.
UPDATE intake_details AS d
   SET data = (d.data - 'transcript' - 'duration') || jsonb_build_object('meetings', (
         SELECT jsonb_agg(m.meeting ORDER BY m.id)
           FROM (
             SELECT 1 AS id, jsonb_build_object('id', 1, 'title', 'Discovery call',
                      'date', to_char(i.received, 'YYYY-MM-DD'), 'duration', d.data->>'duration',
                      'participants', jsonb_build_array(i.owner, 'CEO', 'COO', 'IT Head'),
                      'transcript', d.data->'transcript') AS meeting
             UNION ALL
             SELECT 2, jsonb_build_object('id', 2, 'title', 'Scoping follow-up',
                      'date', to_char(i.received + 1, 'YYYY-MM-DD'), 'duration', '08:45',
                      'participants', jsonb_build_array(i.owner, 'IT Head', 'Project Head'),
                      'transcript', jsonb_build_array(
                        jsonb_build_object('at', '00:00', 'speaker', split_part(i.owner, ' ', 1), 'you', true, 'text', 'Can we go through the scope for the first phase again?'),
                        jsonb_build_object('at', '00:35', 'speaker', 'Client – Project Head', 'you', false, 'text', d.data->'form'->>'scope'),
                        jsonb_build_object('at', '03:10', 'speaker', 'Client – IT Head', 'you', false, 'text', 'Access to sample data can be arranged within a week.')))
             UNION ALL
             SELECT 3, jsonb_build_object('id', 3, 'title', 'Requirements walkthrough',
                      'date', to_char(i.received + 2, 'YYYY-MM-DD'), 'duration', '21:30',
                      'participants', jsonb_build_array(i.owner, 'COO', 'Project Head'),
                      'transcript', jsonb_build_array(
                        jsonb_build_object('at', '00:00', 'speaker', split_part(i.owner, ' ', 1), 'you', true, 'text', 'Which constraints should we plan around?'),
                        jsonb_build_object('at', '00:50', 'speaker', 'Client – COO', 'you', false, 'text', d.data->'form'->>'constraints'),
                        jsonb_build_object('at', '04:20', 'speaker', 'Client – Project Head', 'you', false, 'text', 'Please send the estimate and rollout plan next.')))
              WHERE i.status <> 'New'
           ) AS m))
  FROM intakes i
 WHERE i.id = d.intake_id AND d.data ? 'transcript';

INSERT INTO projects (code, name, client_id, value, status)
SELECT p.code, p.name, c.id, p.value, p.status
  FROM (VALUES
    ('PRJ-2026-001', 'Tax GPT Platform', 'Intime Group', 18000000, 'In Progress'),
    ('PRJ-2026-002', 'Vaman CA Studio', 'Vaman Tech', 12000000, 'In Progress'),
    ('PRJ-2026-003', 'FINSAGE v1.0', 'Humax Corp', 24000000, 'At Risk'),
    ('PRJ-2026-004', 'Bazzaire (MVP)', 'Bazzaire AI', 9000000, 'In Progress'),
    ('PRJ-2026-005', 'PromptStudio', 'PromptWorks', 6000000, 'In Progress'),
    ('PRJ-2026-006', 'AI FinOps (AOIN)', 'AOIN Labs', 15000000, 'In Progress'),
    ('PRJ-2026-007', 'Trinity Portfolio', 'Trinity Digital', 3600000, 'Completed'),
    ('PRJ-2026-008', 'Nester''s Notch', 'Nester Infra', 4800000, 'Completed'),
    ('PRJ-2026-009', 'EduPro LMS', 'EduPro', 7200000, 'In Progress'),
    ('PRJ-2026-010', 'Yuktum Platform', 'Yuktum Solutions', 6600000, 'In Progress')
  ) AS p(code, name, client, value, status)
  JOIN clients c ON c.name = p.client
ON CONFLICT (code) DO NOTHING;
