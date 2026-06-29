-- ─────────────────────────────────────────────────────────────────────────────
-- SteelBot RAG Knowledge Base
-- Run this SQL in your MySQL database to set up the knowledge_base table.
-- After running, SteelBot will automatically search this table for every
-- user message and inject relevant entries into the AI context.
-- ─────────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS knowledge_base (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  category    VARCHAR(100)  NOT NULL COMMENT 'e.g. policy, faq, grade_spec, delivery, payment',
  title       VARCHAR(255)  NOT NULL COMMENT 'Short label shown in logs',
  content     TEXT          NOT NULL COMMENT 'The actual knowledge text injected into AI context',
  keywords    VARCHAR(500)           COMMENT 'Comma-separated keywords for matching',
  priority    INT           NOT NULL DEFAULT 5 COMMENT 'Higher = shown first (1-10)',
  active      TINYINT(1)   NOT NULL DEFAULT 1,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ─── SEED DATA — replace/add entries to match your actual business rules ─────

INSERT INTO knowledge_base (category, title, content, keywords, priority) VALUES

-- ── Pricing policies ──────────────────────────────────────────────────────────
('policy', 'Minimum Order Quantity',
 'Minimum order quantity (MOQ) on SteelBazaar is 1 MT for standard items. Bulk discount applies above 10 MT. For customized sizes or special grades, MOQ may be 5 MT.',
 'minimum,order,quantity,moq,minimum order,how much,kitna',
 8),

('policy', 'Payment Terms',
 'Standard payment terms: 50% advance, 50% on dispatch. For verified buyers with 6+ months history: 30-day credit available. UPI, NEFT, RTGS, and cheque accepted. No cash transactions above ₹2 lakh.',
 'payment,advance,credit,terms,upi,neft,rtgs,bhugtan',
 8),

('policy', 'GST and Invoicing',
 'GST rate on steel products is 18%. All invoices are GST-compliant and issued within 24 hours of order confirmation. HSN code for TMT bars: 7214. E-way bill generated for all dispatches above 50 km.',
 'gst,tax,invoice,hsn,eway,bill,tax',
 7),

('policy', 'Bulk Order Discounts',
 'Bulk discounts available: 10-50 MT = 1% discount, 50-100 MT = 2% discount, above 100 MT = negotiable. Contact sales team for custom pricing on large orders.',
 'bulk,discount,large order,quantity discount,rebate',
 7),

-- ── Delivery ──────────────────────────────────────────────────────────────────
('delivery', 'Delivery Timelines',
 'Standard delivery timelines: Delhi NCR = 24-48 hours, Mumbai/Pune = 2-3 days, Bangalore/Chennai/Hyderabad = 3-4 days, Tier 2 cities = 4-7 days. Express delivery available in select cities at extra charge.',
 'delivery,time,days,kab,milega,dispatch,shipping,transit',
 9),

('delivery', 'Delivery Charges',
 'Delivery is free for orders above 10 MT within city limits. For orders below 10 MT, freight charges apply based on distance and weight. Last-mile delivery charges may apply for non-highway locations.',
 'delivery charge,freight,transport,shipping cost,kitna,charge',
 7),

('delivery', 'Return and Rejection Policy',
 'Material can be rejected at the time of delivery if it does not match the ordered grade, size, or has visible defects. Once unloaded and accepted, returns require prior approval from SteelBazaar within 48 hours with photo evidence.',
 'return,reject,refund,damage,defect,wrong material,wapas',
 6),

-- ── Steel grade specifications ────────────────────────────────────────────────
('grade_spec', 'Fe415 TMT Bar',
 'Fe415: Yield strength 415 MPa. Used for light construction, low-rise buildings (G+2 or less), rural housing. Most economical TMT grade. IS 1786:2008 compliant.',
 'fe415,415,grade,tmt,light construction,low rise',
 6),

('grade_spec', 'Fe500 TMT Bar',
 'Fe500: Yield strength 500 MPa. Most widely used grade in India. Suitable for residential buildings, commercial complexes, bridges. Good balance of strength and ductility. IS 1786:2008 compliant.',
 'fe500,500,grade,tmt,residential,commercial,most common',
 6),

('grade_spec', 'Fe550 and Fe550D TMT Bar',
 'Fe550: Yield strength 550 MPa. Used for high-rise buildings, flyovers, industrial structures. Fe550D is the ductile variant — mandatory for earthquake-prone zones (seismic zones III, IV, V). IS 1786:2008 compliant.',
 'fe550,550,high rise,earthquake,seismic,ductile,industrial',
 6),

('grade_spec', 'HR Coil and CR Coil',
 'HR Coil (Hot Rolled): Used in manufacturing, pipes, automotive parts, general fabrication. CR Coil (Cold Rolled): Smoother surface finish, used in appliances, automotive body panels, precision parts. CR is stronger but more expensive than HR.',
 'hr coil,cr coil,hot rolled,cold rolled,coil,manufacturing',
 5),

('grade_spec', 'MS Plate and Structural Steel',
 'MS Plates: Mild Steel, used in fabrication, construction, shipbuilding. Available in 5mm-100mm thickness. Structural Steel (I-beams, angles, channels): Used in steel frame construction, industrial sheds, bridges.',
 'ms plate,structural,ibeam,angle,channel,plate,fabrication',
 5),

-- ── Platform / account ────────────────────────────────────────────────────────
('faq', 'How to Register as a Buyer',
 'Buyers can register at steelbazaar.com by providing: business name, GST number, PAN, address, and contact details. Verification takes 24-48 hours. Once verified, you get access to real-time prices and can place orders.',
 'register,signup,account,buyer,how to join,kaise register',
 7),

('faq', 'How to Register as a Seller',
 'Sellers (mills, distributors, traders) can register at steelbazaar.com/sell. Required documents: GST certificate, PAN, bank details, product list. Approval takes 2-5 business days. Listing is free.',
 'seller,vendor,list product,sell,dealer,trader,register seller',
 7),

('faq', 'Quality Certifications',
 'All products on SteelBazaar are from BIS-certified manufacturers. TMT bars carry IS 1786:2008 certification. Mill test certificates (MTC) are available for all orders. Third-party quality inspection available on request.',
 'quality,certification,bis,certificate,test,inspection,genuine,original',
 8),

('faq', 'Track Order',
 'To track your order, share your Order ID (format: SB followed by numbers, e.g. SB001). You can track in real-time: order confirmed → material allocated → dispatched → in transit → delivered.',
 'track,order,status,where,delivery status,order track,kahan',
 9),

('faq', 'Customer Support',
 'SteelBazaar customer support is available Monday to Saturday, 9 AM to 7 PM IST. WhatsApp support also available. For urgent issues after hours, leave a message and the team will respond by 9 AM next business day.',
 'support,help,contact,customer care,helpline,complaint,issue',
 6);

-- ─────────────────────────────────────────────────────────────────────────────
-- To add your own entries:
-- INSERT INTO knowledge_base (category, title, content, keywords, priority)
-- VALUES ('faq', 'Your Title', 'Your knowledge content here.', 'keyword1,keyword2', 7);
--
-- To deactivate an entry without deleting:
-- UPDATE knowledge_base SET active = 0 WHERE id = <id>;
-- ─────────────────────────────────────────────────────────────────────────────
