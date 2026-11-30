CREATE TABLE IF NOT EXISTS cust (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  CustCode TEXT, CustName TEXT NOT NULL, CustPName TEXT, CustBCode TEXT, CustPCode TEXT,
  CustTell TEXT, CustMobile TEXT, CustWeb TEXT, CustAdr TEXT, CustAdrOstan TEXT,
  CustAdrMCity TEXT, CustAdrCity TEXT, CustSMCode TEXT, CustSSCode TEXT, CustEmail TEXT,
  CustFax TEXT, CustAcc TEXT, CustBDate TEXT, SocialAdr TEXT, CustCompany TEXT
);
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT, name TEXT NOT NULL, unit TEXT NOT NULL DEFAULT 'عدد',
  price REAL NOT NULL DEFAULT 0, barcode TEXT, "group" TEXT
);
CREATE TABLE IF NOT EXISTS invoices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  number TEXT NOT NULL, title TEXT, subject TEXT NOT NULL DEFAULT 'فاکتور فروش',
  date TEXT NOT NULL, jalaliDate TEXT NOT NULL, issuerProfile INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'پیش نویس', total REAL NOT NULL DEFAULT 0, note TEXT
);
CREATE INDEX IF NOT EXISTS idx_invoice_number ON invoices(number);
CREATE TABLE IF NOT EXISTS invoice_lines (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  invoiceId INTEGER NOT NULL, productId INTEGER, description TEXT NOT NULL,
  quantity REAL NOT NULL DEFAULT 1, unit TEXT NOT NULL DEFAULT 'عدد',
  unitPrice REAL NOT NULL DEFAULT 0, discount REAL NOT NULL DEFAULT 0, taxRate REAL NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_lines_invoice ON invoice_lines(invoiceId);
CREATE TABLE IF NOT EXISTS sms_templates (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, data TEXT NOT NULL, enabled INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS tax_submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT, date INTEGER NOT NULL, file TEXT, data TEXT,
  status INTEGER NOT NULL DEFAULT 0, ins INTEGER NOT NULL DEFAULT 0,
  status_msg TEXT, last_request INTEGER NOT NULL DEFAULT 0, taxid TEXT
);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);

INSERT OR IGNORE INTO settings(key,value) VALUES
 ('currency','RIAL'),('dateMode','JALALI'),('locale','FA'),('decimalPlaces','2'),
 ('defaultSubject','فاکتور فروش'),('defaultUnit','عدد'),('issuerName','نرم افزار محسن'),
 ('issuerBCode','123456789012'),('issuerPCode','987654321'),('nextNumber','100');

INSERT OR IGNORE INTO cust(id,CustCode,CustName,CustMobile,CustEmail,CustCompany,CustAdr) VALUES
 (1,'C-001','شرکت آریا تجارت','09120000001','aria@example.com','آریا تجارت','تهران، خیابان ولیعصر'),
 (2,'C-002','فروشگاه نور','09120000002','noor@example.com','نور','اصفهان، چهارباغ'),
 (3,'C-003','صنایع پارس','09120000003','pars@example.com','پارس','مشهد، بلوار امین');

INSERT OR IGNORE INTO products(id,code,name,unit,price,barcode,"group") VALUES
 (1,'P-001','لپ تاپ ۱۴ اینچ','عدد',28500000,'1234567890123','سخت افزار'),
 (2,'P-002','ماوس بی سیم','عدد',850000,'1234567890124','سخت افزار'),
 (3,'P-003','نرم افزار حسابداری','نسخه',4200000,'1234567890125','نرم افزار'),
 (4,'P-004','کاغذ A4','بسته',180000,'1234567890126','لوازم اداری');

INSERT OR IGNORE INTO invoices(id,number,title,subject,date,jalaliDate,issuerProfile,status,total,note) VALUES
 (1,'1001','فاکتور فروش آریا','فاکتور فروش','2026-09-12T00:00:00.000Z','1405/06/21',1,'پرداخت شده',29350000,'نمونه داده'),
 (2,'1002','پیش فاکتور نور','پیش فاکتور','2026-09-18T00:00:00.000Z','1405/06/27',1,'پیش نویس',850000,'نمونه داده'),
 (3,'1003','فاکتور صنایع پارس','فاکتور فروش','2026-10-02T00:00:00.000Z','1405/07/10',2,'ارسال شده',4200000,'نمونه داده');

INSERT OR IGNORE INTO invoice_lines(id,invoiceId,productId,description,quantity,unit,unitPrice,discount,taxRate) VALUES
 (1,1,1,'لپ تاپ ۱۴ اینچ',1,'عدد',28500000,0,0),
 (2,1,2,'ماوس بی سیم',1,'عدد',850000,0,0),
 (3,2,2,'ماوس بی سیم',1,'عدد',850000,0,0),
 (4,3,3,'نرم افزار حسابداری',1,'نسخه',4200000,0,0);

INSERT OR IGNORE INTO sms_templates(id,name,data,enabled) VALUES
 (1,'ایجاد فاکتور','==مشتری.نام== عزیز\nفاکتور شماره ==فاکتور.شماره== به مبلغ ==فاکتور.جمع== ایجاد شد.',1),
 (2,'اعلام بدهی','==مشتری.نام== عزیز\nبدهی شما به مبلغ ==فاکتور.جمع== می باشد.',1),
 (3,'فاکتور پرداخت شد','==مشتری.نام== عزیز\nفاکتور شماره ==فاکتور.شماره== پرداخت شد.',1);
