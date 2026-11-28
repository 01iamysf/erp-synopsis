const fs = require('fs');
const path = require('path');
// Shared term definitions feed both lessons and the A–Z glossary.
const sources = [
['Business fundamentals','Business','Sales and purchases','A wholesaler buys 100 bulbs for ₹100 each and sells 30 for ₹150 each. Revenue is ₹4,500; product cost is ₹3,000; gross profit is ₹1,500 before other costs.','Explain why collecting only ₹2,000 does not make sales revenue ₹2,000.','What is revenue in the example?',['₹4,500','₹2,000','₹1,500'],0,'Revenue measures sales earned; receipts measure money collected.',`Business|An organization that provides goods or services in exchange for income.
Wholesale|Selling goods in trade quantities, commonly to other businesses.
Retail|Selling goods to the final user, usually in smaller quantities.
Distribution|Moving goods from makers or sources through a sales network.
Trading|Buying and reselling goods without manufacturing them.
B2B|Business to business: one business sells to another.
B2C|Business to consumer: a business sells to an individual end user.
Customer|A person or business that buys from you.
Supplier|A person or business that provides goods or services to you.
Vendor|Another name for a seller or supplier.
Party|A customer or supplier participating in a transaction.
Purchase|An acquisition of goods or services from a supplier.
Sale|A transfer of goods or services to a customer for an agreed price.
Revenue|Income earned from sales before deducting expenses.
Expense|A cost consumed in operating a business during a period.
Profit|Income remaining after the relevant costs have been deducted.
Loss|The amount by which relevant costs exceed income.
Business transaction|An event with a measurable business effect, such as a sale or payment.
Financial year|The reporting period used to group business accounts.
Business operations|The recurring work needed to run the company.`],
['ERP fundamentals','ERP','All modules','The purchase team creates an order. The warehouse receives it. Sales sees the accepted stock without retyping the delivery.','Separate five master records from five transaction records.','Which is master data?',['A product SKU','Today’s invoice','A payment receipt'],0,'A product is reused by transactions; an invoice records a particular event.',`ERP|Enterprise Resource Planning: software that connects business activities through shared records.
CRM|Customer Relationship Management: tools for leads, relationships and follow-up.
POS|Point of Sale: a checkout system used where sales are completed.
Accounting software|Software primarily organized around recording and reporting financial transactions.
Module|A focused part of a larger system, such as inventory or sales.
Master data|Reusable reference records such as products and customers.
Transaction data|Records of specific events such as invoices and receipts.
Business logic|Rules implemented in software to produce valid business outcomes.
Business rule|A condition the business requires, such as no sale beyond available stock.
Workflow|An agreed sequence of work and responsibility.
Approval|An authorized review before a document may proceed.
Document status|A label describing a document stage, such as draft or posted.
Automation|Software carrying out repeatable steps when defined conditions are met.
MIS reports|Management Information System reports that summarize operations for decisions.
User role|A named set of responsibilities assigned to a user.
Permission|An allowed action on a particular resource.`],
['Business documents','ERP','Purchases and sales','Order 100 units, accept 60 on one goods receipt and 40 on another. A supplier bill records the debt. A customer quotation creates neither stock movement nor debt.','Draw each document and mark whether it changes stock, money, both or neither.','Which event increases available stock?',['Creating a purchase order','Accepting a goods receipt','Sending a quotation'],1,'The warehouse must accept delivered goods before stock increases.',`Quotation|An offer stating proposed items, prices and validity; it does not post stock.
Proforma invoice|A preliminary commercial document describing a proposed sale, not the final posted invoice.
Sales order|A record of a customer’s agreed request before fulfillment.
Purchase order|A request to a supplier for specified goods at agreed terms; it does not receive stock.
Goods receipt note|GRN: a record of counted and accepted incoming goods; it increases stock.
Delivery challan|A document accompanying a movement or delivery of goods.
Purchase bill|The supplier invoice recorded as an amount payable, separate from physical receipt.
Sales invoice|A document recording a sale and the customer’s amount owed; posting affects stock in this demo.
Payment receipt|Evidence that money was received, with its allocation reference.
Credit note|A document reducing a customer’s charge, commonly for an accepted sales return.
Debit note|A document recording a claim or adjustment against a supplier, such as a purchase return.
Sales return|Goods returned by a customer, validated against the original sale.
Purchase return|Goods sent back to a supplier, validated against the original purchase.`],
['Inventory management','Inventory','Inventory','Opening 20 + receipt 100 − sale 30 − damage 2 = 88 available units. Every change has a source reference. At fixed ₹100 standard cost, available stock is valued at ₹8,800 in this demo.','Compare FIFO with weighted-average costing when two deliveries have different costs.','Should a damaged returned item become sellable stock?',['Always','Only if it is paid for','No, record its condition separately'],2,'A damaged return must not silently increase saleable quantities.',`Product|A distinct item bought, stocked or sold.
SKU|Stock Keeping Unit: a unique internal code identifying a product.
Product category|A grouping of related products for organization and filtering.
Unit of measurement|The quantity basis such as piece, box or kilogram.
Opening stock|Stock available when the reporting period or system begins.
Closing stock|Stock remaining at the end of the reporting period.
Stock in|An accepted quantity added to inventory.
Stock out|A quantity removed from inventory for a documented reason.
Stock on hand|Physical quantity currently recorded in stock.
Available stock|Quantity eligible for sale after reservations or exclusions.
Reserved stock|Quantity set aside for a specific requirement and unavailable to other orders.
Minimum stock|A planned lower stock level used to reduce shortage risk.
Reorder level|A threshold that prompts replenishment review.
Stock adjustment|An authorized correction of quantity with a reason and reference.
Stock ledger|A chronological record of quantity changes and balances.
Inventory valuation|Assigning a monetary value to inventory using a consistent costing policy.
FIFO|First In, First Out: costing that consumes the earliest cost layers first.
Weighted average costing|A costing method that divides total eligible inventory cost by its quantity.
Warehouse|A physical or logical location where goods are stored.
Stock transfer|A documented movement between stock locations.
Batch number|An identifier for a group of goods produced or received together.
Serial number|A unique identifier for an individual physical item.
Barcode|A machine-readable representation of an item or tracking identifier.
Damaged goods|Items whose condition prevents normal sale or requires separate review.`],
['Accounting fundamentals','Accounting','Accounting','Credit sale: debit receivables ₹10,000 and credit sales ₹10,000. Receive ₹4,000: debit bank and credit receivables ₹4,000. The customer still owes ₹6,000. Record inventory cost separately as debit cost of goods sold and credit inventory.','Post a supplier bill, supplier payment, cash sale and sales return. Check both sides of each journal.','What is the remaining receivable?',['₹10,000','₹6,000','₹4,000'],1,'The sale creates ₹10,000 due and the receipt reduces it by ₹4,000.',`Accounting|Recording, classifying and interpreting financial events.
Bookkeeping|Maintaining the underlying records of financial transactions.
Assets|Resources controlled by the business, such as cash or inventory.
Liabilities|Obligations owed to other parties.
Equity|The residual interest in assets after liabilities.
Capital|Owner investment or funding committed to the business.
Gross profit|Net sales less cost of goods sold, before other operating expenses.
Net profit|Income remaining after all applicable expenses for the period.
Cost of goods sold|The carrying cost of the goods sold during the period.
Accounts receivable|Amounts customers owe for recognized sales.
Accounts payable|Amounts owed to suppliers for recognized purchases or services.
Debit|The left side of a journal; its effect depends on the account type.
Credit|The right side of a journal; it is not a synonym for profit or incoming cash.
Double-entry accounting|Recording each financial event with equal total debits and credits.
Journal|The chronological collection of accounting entries.
Journal entry|A balanced record showing which accounts a financial event affects.
Ledger|The transaction history and balance for an account.
General ledger|The complete collection of financial accounts and their postings.
Chart of accounts|The organized list of account names and types.
Voucher|A referenced accounting document supporting a posting.
Opening balance|An account’s balance at the beginning of the period.
Closing balance|An account’s balance at the end of the period.
Trial balance|A listing of ledger balances used to check debit/credit equality; equality alone does not prove correctness.
Profit and loss statement|A report of income and expenses for a period.
Balance sheet|A statement of assets, liabilities and equity at a point in time.
Cash flow|Movement of cash into and out of the business.
Bank reconciliation|Comparing recorded bank transactions with bank statements and explaining differences.`],
['Indian taxation fundamentals','GST','Tax configuration','Teaching example only: a ₹1,000 taxable amount with an entered 10% illustrative tax produces ₹100 tax and ₹1,100 total. This is not a claimed applicable GST rate. Verify production treatment using current official GST guidance and a qualified accountant.','Separate taxable value from tax and explain why collected tax is not sales revenue.','Does the demonstration rate establish legal tax treatment?',['Yes','No','Only for cash sales'],1,'Actual rates, place-of-supply treatment, thresholds and obligations need current professional verification.',`GST|Goods and Services Tax: India’s indirect tax framework for supplies of goods and services.
GSTIN|Goods and Services Tax Identification Number: a registration identifier.
CGST|Central Goods and Services Tax: the central component in applicable GST treatment.
SGST|State Goods and Services Tax: a state component in applicable GST treatment.
IGST|Integrated Goods and Services Tax: a component used for applicable inter-state and other specified supplies.
HSN|Harmonized System of Nomenclature: a classification system used for goods.
SAC|Services Accounting Code: a classification used for services.
Taxable value|The value on which a tax calculation is based under applicable rules.
Input tax credit|Eligible tax on inputs that may be credited under applicable conditions; eligibility is not automatic.
Tax invoice|An invoice meeting the applicable tax-document requirements.
E-invoice|An electronic invoice process subject to applicable official reporting requirements.
E-way bill|An electronic goods-movement document required in applicable circumstances.
Place of supply|The legally determined location used in deciding tax treatment.
Tax-inclusive price|A quoted price that already includes the stated tax.
Tax-exclusive price|A quoted price to which tax is added.
Tax rounding|The defined precision and rounding policy applied to tax calculations.`],
['Tally fundamentals','Tally','Future integration','In a fictional Tally company, create a customer ledger and stock item, enter a credit sale, record a receipt and compare outstanding and stock summary reports. Do not use live company data for exercises.','Map a TradeFlow invoice ID to a Tally voucher reference, then retry without creating a duplicate.','What should happen when the same voucher is synchronized twice?',['Create two sales','Prevent a duplicate','Delete the original'],1,'A stable external reference and reconciliation prevent duplicate posting.',`TallyPrime|A business management product for accounting, inventory and related business workflows.
Company creation|Setting up a separate set of business books and configuration.
Ledger creation|Creating an account used to classify and track transactions.
Stock items|Inventory master records used in purchase and sales documents.
Units|Measurement definitions used to interpret item quantities.
Sales voucher|An accounting document recording a sale.
Purchase voucher|An accounting document recording a purchase.
Receipt voucher|A document recording money received.
Payment voucher|A document recording money paid.
Journal voucher|A document for accounting adjustments not represented by another voucher type.
Day Book|A chronological view of recorded business transactions.
Stock summary|A report summarizing item quantities and values.
Outstanding reports|Reports listing amounts still due from customers or to suppliers.
Data mapping|Matching fields and identifiers between two systems.
Voucher mapping|Matching source document types and accounts to target accounting vouchers.
Duplicate prevention|Recognizing a previously processed event and refusing to post it twice.
Synchronization|Exchanging changes between systems according to defined rules.
Reconciliation|Comparing independent records and explaining any differences.
Integration connector|A proposed bridge that translates and transfers data between TradeFlow and Tally; it is not implemented.`],
['Programming fundamentals','PHP','Website and future backend','A browser sends an HTTP request. PHP chooses a route, loads an array from JSON and renders escaped HTML. JavaScript handles the fictional invoice form.','Write a function that totals integer-paise invoice lines and rejects negative quantities.','Which format carries structured demo data?',['CSS','JSON','HTML styling'],1,'JSON represents arrays and objects for data exchange.',`HTML|HyperText Markup Language: semantic structure for web content.
CSS|Cascading Style Sheets: presentation and layout rules for HTML.
JavaScript|The language used here for browser interaction and demo calculations.
PHP|The server-side language rendering this website and its static build.
Functions|Reusable named operations with inputs and outputs.
Arrays|Collections of values or key/value pairs.
Classes|Definitions of related data and behavior for objects.
Objects|Instances that hold properties and expose methods.
Object-oriented programming|Organizing code around objects with focused responsibilities.
Error handling|Detecting failures and reporting or recovering without leaving partial changes.
SQL|Structured Query Language: a language for relational database operations.
MySQL|A relational database proposed for the future ERP; it is not used by this website.
Git|A distributed version-control tool that records source changes.
GitHub|A platform for hosting Git repositories and collaborative development.
HTTP|Hypertext Transfer Protocol: a request/response protocol used on the web.
JSON|JavaScript Object Notation: a text format for structured data.
REST API|An HTTP interface organized around resources and defined operations.`],
['Laravel and backend development','Software Engineering','Future backend','A future invoice route passes a validated request to a controller, which calls a posting service. That service enforces authorization, stock and balanced accounting inside a database transaction.','Trace a request through MVC and identify where business rules belong.','Where should posting rules shared by several controllers live?',['A view template','A business service','CSS'],1,'A focused service centralizes rules so every entry point applies the same checks.',`MVC|Model-View-Controller: separating data, presentation and request coordination.
Routing|Matching a request path to a defined handler.
Controller|A handler that prepares data and selects a response.
Model|The layer representing or retrieving structured application data.
View|A template presenting prepared data to the user.
Middleware|Request-processing checks that run around a handler.
Blade|Laravel’s server-side template system.
Livewire|A Laravel tool for interactive interfaces driven by server components.
Migration|A versioned change to a database schema.
Seeder|A repeatable way to insert initial or test data.
Eloquent ORM|Laravel’s object-relational mapping layer for database models.
Service classes|Focused classes implementing reusable application operations.
Request validation|Checking incoming values against explicit rules before using them.
Authentication|Verifying who a user is.
Authorization|Deciding whether that user may perform a specific action.
Sessions|Server-associated state that links related requests.
Queues|Background work lists processed outside the immediate request.
Events|Named occurrences that other parts of an application can react to.
Scheduled jobs|Tasks triggered at planned times rather than by a user request.
Laravel|A PHP framework proposed for production to support routing, validation and other backend facilities; not used in this site.`],
['Database engineering','Database','Production transactions','Two salespeople try to sell the last bulb. Without locking and a transaction, both may succeed. Lock the stock row, recheck availability, post once and commit; the second request must fail cleanly.','Design a unique document-posting key and test rollback after journal creation fails.','What prevents a half-posted invoice?',['A browser alert','An atomic database transaction','A different button color'],1,'A transaction commits all related changes together or rolls them back.',`Database|A managed collection of persistent structured information.
Table|A structured collection of related rows.
Row|One record in a table.
Column|A named attribute shared by the rows of a table.
Primary key|A unique identifier for a row.
Foreign key|A reference enforcing a relationship to a row in another table.
Relationships|Connections such as one customer having many invoices.
Normalization|Organizing data to reduce duplication and inconsistent updates.
Database index|A lookup structure that speeds selected queries at a storage/write cost.
Unique constraint|A database rule that rejects duplicate values in a defined key.
Database transaction|A unit of work that commits together or rolls back together.
Commit|Making a transaction’s successful changes durable.
Rollback|Discarding a transaction’s changes after failure or cancellation.
Row locking|Controlling concurrent access to rows while a transaction changes them.
Race condition|An incorrect result caused by the timing of concurrent operations.
Concurrency|Several operations progressing during overlapping time periods.
Idempotency|Repeated processing of the same operation has the effect of processing it once.
Decimal data types|Exact fixed-precision values suitable for monetary storage under a chosen policy.
Data integrity|The correctness and consistency enforced by rules and constraints.`],
['Software security','Security','Production administration','A sales user must be authorized for both the action and the business that owns an invoice. Hiding a button is not authorization. The server must reject a direct request for another company’s invoice.','Write tests for a permitted action, a forbidden action and cross-company record access.','Does the prototype role switch secure data?',['Yes','No','Only after refresh'],1,'It only changes frontend visibility; real controls must run on a trusted server.',`Password hashing|A one-way password verification process using an appropriate password-hashing algorithm.
HTTPS|HTTP protected by TLS to secure data in transit.
RBAC|Role-Based Access Control: permissions assigned through roles.
SQL injection|Untrusted input changing the meaning of a database query; use parameterized queries.
Cross-site scripting|XSS: untrusted content executing as script in another user’s browser.
CSRF|Cross-Site Request Forgery: inducing an authenticated browser to send an unwanted request.
Input validation|Checking type, range and business meaning before processing input.
Audit logs|Traceable records of who changed what and when.
Multi-tenancy|One application serving multiple distinct businesses.
Tenant isolation|Preventing one business from accessing another business’s records.
Data encryption|Transforming data so it requires the appropriate key to read.
Backup|A separate recoverable copy of data and required configuration.
Recovery|Restoring service and data after a failure.
OWASP fundamentals|Widely used application-security guidance covering risks and defensive practices.`],
['DevOps and deployment','DevOps','Delivery and operations','GitHub Actions validates the PHP application, generates static HTML and deploys the approved artifact to Pages. A future production release also needs database migration, monitoring and tested recovery.','Describe how to restore a previous release and its compatible database state.','Can GitHub Pages execute the PHP MVC runtime?',['Yes','No, deploy generated HTML','Only on weekends'],1,'Pages serves static files; PHP runs during the build or on a PHP-capable local server.',`Domain|A human-readable internet name.
DNS|Domain Name System: records that help resolve domain names to services.
Hosting|Infrastructure that serves an application or files to users.
VPS|Virtual Private Server: a virtual machine with allocated server resources.
Linux|An operating-system family commonly used for servers.
Apache|A web server that can serve PHP through an appropriate runtime setup.
Nginx|A web server and reverse proxy often paired with PHP-FPM.
SSL/TLS|Transport encryption protocols; TLS is the modern protocol used by HTTPS.
Environment variables|Values supplied outside source code to configure a process.
Development|The environment where engineers build and debug changes.
Testing|The activity or environment used to verify expected behavior.
Staging|A pre-release environment resembling production.
Production|The live environment used for real business operations.
CI/CD|Continuous Integration and Continuous Delivery or Deployment: automated checks and release steps.
GitHub Actions|Workflow automation used here to test, build and deploy.
Monitoring|Observing availability, performance and errors over time.
Logs|Timestamped records of application or system events.
Deployment|Releasing an application version into an environment.
Versioning|Identifying releases and changes so behavior can be traced.`],
['Software engineering','Software Engineering','Product delivery','An acceptance criterion says that posting a sale for 30 of 100 units leaves 70 and creates balanced entries. Unit tests check calculations; integration tests check the complete posting; UAT asks staff to verify the agreed workflow.','Write one functional requirement and one measurable non-functional requirement.','Which test checks an end-to-end business flow across components?',['Integration testing','A spelling check','Only a unit test'],0,'Integration tests verify that components collaborate correctly.',`Requirement gathering|Learning and documenting what users need through observation and discussion.
SRS|Software Requirements Specification: an agreed description of required behavior and constraints.
Functional requirements|What the system must do.
Non-functional requirements|Quality constraints such as response time, availability and security.
System design|Planning components, interfaces, data and their interactions.
Software architecture|The major structural decisions and boundaries of a system.
UI/UX|User Interface and User Experience: controls, information flow and how people accomplish tasks.
Wireframe|A low-detail layout for discussing content and interaction.
Prototype|A model used to explore behavior before committing to production implementation.
MVP|Minimum Viable Product: a limited usable product for testing a specific value hypothesis.
Software testing|Checking behavior and finding discrepancies against requirements.
Unit testing|Testing a focused function or component in isolation.
Integration testing|Testing interactions between components.
User acceptance testing|UAT: intended users verify agreed workflows and acceptance criteria.
Debugging|Finding and correcting the cause of an observed defect.
Refactoring|Changing internal structure while preserving intended behavior.
Technical debt|Future cost created by shortcuts or unresolved design problems.
Maintainability|How easily software can be understood, repaired and changed.
Scalability|How a system handles growth under specified workload assumptions.
Documentation|Written guidance explaining decisions, use and maintenance.`],
['Business and product development','Business Services','Implementation and support','A pilot customer needs products migrated, opening balances reconciled, staff trained and a defined support contact. A subscription price alone does not describe all that work.','Draft a change request with scope, acceptance criteria, estimated effort and customer responsibilities.','Does a subscription imply unlimited customization?',['Yes','No','Only for desktop'],1,'Customization requires agreed scope, effort, acceptance and pricing.',`SaaS|Software as a Service: software delivered as an ongoing hosted service.
Subscription|A recurring payment arrangement for an agreed service or access period.
Software licensing|Terms granting defined rights to use software.
Customer acquisition|The process and cost of obtaining new customers.
Market validation|Testing whether a real group of customers has the proposed need and willingness to adopt.
Product-market fit|Evidence that a product consistently meets a meaningful market need.
Customer onboarding|Guiding a customer from signup or agreement to useful operation.
Software implementation|Configuring, migrating, training and verifying software for a customer.
Data migration|Moving and reconciling approved data between systems.
Employee training|Teaching staff the workflows relevant to their roles.
Technical support|Help with software operation, faults and configuration under agreed terms.
IT support|Assistance with supported devices, installation, printers or networks.
AMC|Annual Maintenance Contract: an agreement covering defined maintenance services for a year.
SLA|Service Level Agreement: agreed service measures and responsibilities.
Maintenance|Ongoing work to keep software supported, correct and usable.
Change request|A documented proposal to alter agreed behavior or scope.
Feature request|A proposal for new product functionality.
Customization|A scoped change to suit a customer’s specific workflow.`]
];
const chapters=sources.map((s,i)=>({id:i+1,title:s[0],category:s[1],module:s[2],example:s[3],exercise:s[4],quiz:{question:s[5],options:s[6],answer:s[7],explanation:s[8]},level:i<7?'Foundation':'Intermediate',terms:s[9].split('\n').map(line=>{const [term,definition]=line.split('|');return {term,definition};})}));
fs.writeFileSync(path.join(__dirname,'../data/learning.json'),JSON.stringify(chapters,null,2));
console.log(`${chapters.length} chapters; ${chapters.reduce((n,c)=>n+c.terms.length,0)} shared glossary terms.`);
