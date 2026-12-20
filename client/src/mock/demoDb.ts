/* eslint-disable @typescript-eslint/no-explicit-any */
// Auto-Nidhi Portfolio Demo — localStorage-backed synthetic database
// All names, emails, phone numbers, and financial figures are 100% synthetic.

const DB_STORAGE_KEY = 'an_demo_db_v4'

export interface DemoDatabase {
  customers: any[]
  files: any[]
  payments_in: any[]
  payments_out: any[]
  commissions_in: any[]
  commissions_out: any[]
  loans: any[]
  rto_payments: any[]
  insurance_payments: any[]
  expenses: any[]
  expense_categories: any[]
  advances: any[]
  dealers: any[]
  brokers: any[]
  finance_banks: any[]
  insurance_companies: any[]
  insurance_types: any[]
  bank_accounts: any[]
  company_settings: any
  users: any[]
  roles: any[]
  notifications: any[]
  activity: any[]
  modifications: any[]
  service_requests: any[]
  customer_documents: any[]
  notification_preferences: Record<string, boolean>
  customer_notification_preferences: Record<string, boolean>
}

export function uid(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

function createInitialDb(): DemoDatabase {
  return {
    customers: [
      {
        id: 'c-001',
        full_name: 'Rakesh Sharma',
        name: 'Rakesh Sharma',
        mobile_1: '9876543210',
        mobile_2: '9876543211',
        mobile: '9876543210',
        email: 'customer@autonidhi.demo',
        city: 'Pune',
        address: '14 Baner Road, Near Balewadi High Street, Pune',
        pan_number: 'ABCPS1234K',
        aadhar_number: 'XXXX-XXXX-4521',
        customer_type: 'individual',
        status: 'active',
        is_active: true,
        active_files_count: 2,
        files: 2,
        assigned_staff_id: 'u-staff-1',
        assigned_staff_name: 'Aditya Rao',
        created_at: '2025-03-12T10:00:00Z',
        created: '2025-03-12',
      },
      {
        id: 'c-002',
        full_name: 'Anita Desai',
        name: 'Anita Desai',
        mobile_1: '9090909090',
        mobile_2: '',
        mobile: '9090909090',
        email: 'anita.desai@example.demo',
        city: 'Mumbai',
        address: '402 Sea Breeze Apt, Andheri West, Mumbai',
        pan_number: 'BCDPD5678L',
        aadhar_number: 'XXXX-XXXX-7782',
        customer_type: 'business',
        status: 'active',
        is_active: true,
        active_files_count: 1,
        files: 1,
        assigned_staff_id: 'u-staff-2',
        assigned_staff_name: 'Neha Patil',
        created_at: '2025-04-02T11:15:00Z',
        created: '2025-04-02',
      },
      {
        id: 'c-003',
        full_name: 'Vikram Patil',
        name: 'Vikram Patil',
        mobile_1: '9123456780',
        mobile_2: '',
        mobile: '9123456780',
        email: 'vikram.patil@example.demo',
        city: 'Nashik',
        address: '21 College Road, Nashik',
        pan_number: 'CDEPP9012M',
        aadhar_number: 'XXXX-XXXX-3194',
        customer_type: 'individual',
        status: 'active',
        is_active: true,
        active_files_count: 1,
        files: 1,
        assigned_staff_id: 'u-staff-1',
        assigned_staff_name: 'Aditya Rao',
        created_at: '2025-05-19T09:30:00Z',
        created: '2025-05-19',
      },
      {
        id: 'c-004',
        full_name: 'Pooja Iyer',
        name: 'Pooja Iyer',
        mobile_1: '9988776655',
        mobile_2: '',
        mobile: '9988776655',
        email: 'pooja.iyer@example.demo',
        city: 'Bengaluru',
        address: '88 Indiranagar 100ft Rd, Bengaluru',
        pan_number: 'DEFPI3456N',
        aadhar_number: 'XXXX-XXXX-8810',
        customer_type: 'business',
        status: 'active',
        is_active: true,
        active_files_count: 1,
        files: 1,
        assigned_staff_id: 'u-staff-2',
        assigned_staff_name: 'Neha Patil',
        created_at: '2025-06-21T14:20:00Z',
        created: '2025-06-21',
      },
      {
        id: 'c-005',
        full_name: 'Sanjay Mehta',
        name: 'Sanjay Mehta',
        mobile_1: '9876123450',
        mobile_2: '',
        mobile: '9876123450',
        email: 'sanjay.mehta@example.demo',
        city: 'Ahmedabad',
        address: '9 SG Highway, Navrangpura, Ahmedabad',
        pan_number: 'EFGPM7890P',
        aadhar_number: 'XXXX-XXXX-5503',
        customer_type: 'individual',
        status: 'active',
        is_active: true,
        active_files_count: 2,
        files: 2,
        assigned_staff_id: 'u-staff-1',
        assigned_staff_name: 'Aditya Rao',
        created_at: '2025-07-30T08:45:00Z',
        created: '2025-07-30',
      },
      {
        id: 'c-006',
        full_name: 'Priya Shah',
        name: 'Priya Shah',
        mobile_1: '9822334455',
        mobile_2: '',
        mobile: '9822334455',
        email: 'priya.shah@example.demo',
        city: 'Pune',
        address: '55 Kothrud Depot Rd, Pune',
        pan_number: 'FGHPS2345Q',
        aadhar_number: 'XXXX-XXXX-6624',
        customer_type: 'business',
        status: 'active',
        is_active: true,
        active_files_count: 1,
        files: 1,
        assigned_staff_id: 'u-staff-1',
        assigned_staff_name: 'Aditya Rao',
        created_at: '2025-09-10T12:00:00Z',
        created: '2025-09-10',
      },
      {
        id: 'c-007',
        full_name: 'Amit Verma',
        name: 'Amit Verma',
        mobile_1: '9765432100',
        mobile_2: '',
        mobile: '9765432100',
        email: 'amit.verma@example.demo',
        city: 'Surat',
        address: '12 Ring Road, Adajan, Surat',
        pan_number: 'GHIPV6789R',
        aadhar_number: 'XXXX-XXXX-9102',
        customer_type: 'business',
        status: 'active',
        is_active: true,
        active_files_count: 1,
        files: 1,
        assigned_staff_id: 'u-staff-2',
        assigned_staff_name: 'Neha Patil',
        created_at: '2025-10-05T15:30:00Z',
        created: '2025-10-05',
      },
      {
        id: 'c-008',
        full_name: 'Sunita Rao',
        name: 'Sunita Rao',
        mobile_1: '9811223344',
        mobile_2: '',
        mobile: '9811223344',
        email: 'sunita.rao@example.demo',
        city: 'Nagpur',
        address: '7 Civil Lines, Nagpur',
        pan_number: 'HIJPR1122S',
        aadhar_number: 'XXXX-XXXX-1287',
        customer_type: 'individual',
        status: 'active',
        is_active: true,
        active_files_count: 1,
        files: 1,
        assigned_staff_id: 'u-staff-2',
        assigned_staff_name: 'Neha Patil',
        created_at: '2025-11-01T10:10:00Z',
        created: '2025-11-01',
      },
    ],

    files: [
      {
        id: 'f-1001',
        file_number: 'F1001',
        customer_id: 'c-001',
        customer_name: 'Rakesh Sharma',
        customer: 'Rakesh Sharma',
        file_type: 'new_vehicle',
        type: 'NEW',
        status: 'disbursed',
        finance_bank_id: 'fb-001',
        finance_bank: 'HDFC Bank',
        bank: 'HDFC Bank',
        finance_amount: 850000,
        vehicle_name: 'Hyundai Creta SX',
        vehicle_number: 'MH-12-XY-4821',
        assigned_to: 'Aditya Rao',
        assigned: 'Aditya Rao',
        dealer_name: 'Auto Hub Pvt Ltd',
        broker_name: 'S. Joshi Associates',
        remarks: 'Disbursement completed cleanly',
        created_at: '2025-08-04T10:30:00Z',
        updated_at: '2025-10-12T14:45:00Z',
      },
      {
        id: 'f-1002',
        file_number: 'F1002',
        customer_id: 'c-002',
        customer_name: 'Anita Desai',
        customer: 'Anita Desai',
        file_type: 'used_vehicle',
        type: 'USED',
        status: 'under_process',
        finance_bank_id: 'fb-002',
        finance_bank: 'ICICI Bank',
        bank: 'ICICI Bank',
        finance_amount: 420000,
        vehicle_name: 'Honda City VX (2022)',
        vehicle_number: 'MH-02-AB-7710',
        assigned_to: 'Neha Patil',
        assigned: 'Neha Patil',
        dealer_name: 'City Motors',
        broker_name: 'Mehul Finance Broking',
        remarks: 'RC verification pending',
        created_at: '2025-09-12T09:15:00Z',
        updated_at: '2025-10-26T16:20:00Z',
      },
      {
        id: 'f-1003',
        file_number: 'F1003',
        customer_id: 'c-003',
        customer_name: 'Vikram Patil',
        customer: 'Vikram Patil',
        file_type: 'renewal',
        type: 'RENEWAL',
        status: 'completed',
        finance_bank_id: 'fb-003',
        finance_bank: 'Axis Bank',
        bank: 'Axis Bank',
        finance_amount: 350000,
        vehicle_name: 'Maruti Swift ZXI',
        vehicle_number: 'MH-15-CD-1190',
        assigned_to: 'Aditya Rao',
        assigned: 'Aditya Rao',
        dealer_name: 'Auto Hub Pvt Ltd',
        broker_name: 'S. Joshi Associates',
        remarks: 'Renewal completed & NOC issued',
        created_at: '2025-09-22T08:00:00Z',
        updated_at: '2025-11-08T15:30:00Z',
      },
      {
        id: 'f-1004',
        file_number: 'F1004',
        customer_id: 'c-005',
        customer_name: 'Sanjay Mehta',
        customer: 'Sanjay Mehta',
        file_type: 'new_vehicle',
        type: 'NEW',
        status: 'login',
        finance_bank_id: 'fb-003',
        finance_bank: 'Axis Bank',
        bank: 'Axis Bank',
        finance_amount: 1120000,
        vehicle_name: 'Tata Harrier Adventure',
        vehicle_number: 'GJ-01-EF-5540',
        assigned_to: 'Aditya Rao',
        assigned: 'Aditya Rao',
        dealer_name: 'Apex Auto World',
        broker_name: 'Desai Associates',
        remarks: 'Logged in with Axis Bank Pune desk',
        created_at: '2025-10-08T11:20:00Z',
        updated_at: '2025-10-30T10:15:00Z',
      },
      {
        id: 'f-1005',
        file_number: 'F1005',
        customer_id: 'c-004',
        customer_name: 'Pooja Iyer',
        customer: 'Pooja Iyer',
        file_type: 'new_vehicle',
        type: 'NEW',
        status: 'draft',
        finance_bank_id: 'fb-004',
        finance_bank: 'Kotak Mahindra Bank',
        bank: 'Kotak Mahindra Bank',
        finance_amount: 640000,
        vehicle_name: 'Kia Sonet HTX',
        vehicle_number: 'KA-03-GH-2091',
        assigned_to: 'Neha Patil',
        assigned: 'Neha Patil',
        dealer_name: 'Metro Wheels',
        broker_name: 'Ramesh Consultants',
        remarks: 'Awaiting income proof PDF',
        created_at: '2025-10-30T14:20:00Z',
        updated_at: '2025-11-01T09:00:00Z',
      },
      {
        id: 'f-1006',
        file_number: 'F1006',
        customer_id: 'c-001',
        customer_name: 'Rakesh Sharma',
        customer: 'Rakesh Sharma',
        file_type: 'new_vehicle',
        type: 'NEW',
        status: 'sanctioned',
        finance_bank_id: 'fb-005',
        finance_bank: 'State Bank of India',
        bank: 'State Bank of India',
        finance_amount: 980000,
        vehicle_name: 'Mahindra XUV 3XO AX7',
        vehicle_number: 'MH-12-JK-8834',
        assigned_to: 'Neha Patil',
        assigned: 'Neha Patil',
        dealer_name: 'City Motors',
        broker_name: 'Patel Broker Services',
        remarks: 'Sanction letter received from SBI',
        created_at: '2025-10-05T10:00:00Z',
        updated_at: '2025-11-05T11:30:00Z',
      },
      {
        id: 'f-1007',
        file_number: 'F1007',
        customer_id: 'c-006',
        customer_name: 'Priya Shah',
        customer: 'Priya Shah',
        file_type: 'used_vehicle',
        type: 'USED',
        status: 'login',
        finance_bank_id: 'fb-001',
        finance_bank: 'HDFC Bank',
        bank: 'HDFC Bank',
        finance_amount: 510000,
        vehicle_name: 'Volkswagen Polo GT',
        vehicle_number: 'MH-14-LM-3312',
        assigned_to: 'Aditya Rao',
        assigned: 'Aditya Rao',
        dealer_name: 'Auto Hub Pvt Ltd',
        broker_name: 'S. Joshi Associates',
        remarks: 'Field inspection scheduled',
        created_at: '2025-10-18T12:15:00Z',
        updated_at: '2025-11-06T17:10:00Z',
      },
      {
        id: 'f-1008',
        file_number: 'F1008',
        customer_id: 'c-007',
        customer_name: 'Amit Verma',
        customer: 'Amit Verma',
        file_type: 'new_vehicle',
        type: 'NEW',
        status: 'under_process',
        finance_bank_id: 'fb-004',
        finance_bank: 'Kotak Mahindra Bank',
        bank: 'Kotak Mahindra Bank',
        finance_amount: 760000,
        vehicle_name: 'Toyota Hyryder G',
        vehicle_number: 'GJ-05-NP-6420',
        assigned_to: 'Neha Patil',
        assigned: 'Neha Patil',
        dealer_name: 'Apex Auto World',
        broker_name: 'Desai Associates',
        remarks: 'Credit manager review in progress',
        created_at: '2025-10-20T09:40:00Z',
        updated_at: '2025-11-09T13:25:00Z',
      },
      {
        id: 'f-1009',
        file_number: 'F1009',
        customer_id: 'c-008',
        customer_name: 'Sunita Rao',
        customer: 'Sunita Rao',
        file_type: 'renewal',
        type: 'RENEWAL',
        status: 'draft',
        finance_bank_id: 'fb-002',
        finance_bank: 'ICICI Bank',
        bank: 'ICICI Bank',
        finance_amount: 290000,
        vehicle_name: 'Honda Amaze VX',
        vehicle_number: 'MH-31-QR-7721',
        assigned_to: 'Neha Patil',
        assigned: 'Neha Patil',
        dealer_name: 'Metro Wheels',
        broker_name: 'Ramesh Consultants',
        remarks: 'Policy expiring soon',
        created_at: '2025-11-01T10:15:00Z',
        updated_at: '2025-11-02T12:00:00Z',
      },
      {
        id: 'f-1010',
        file_number: 'F1010',
        customer_id: 'c-005',
        customer_name: 'Sanjay Mehta',
        customer: 'Sanjay Mehta',
        file_type: 'new_vehicle',
        type: 'NEW',
        status: 'cancelled',
        finance_bank_id: 'fb-003',
        finance_bank: 'Axis Bank',
        bank: 'Axis Bank',
        finance_amount: 480000,
        vehicle_name: 'Maruti Baleno Alpha',
        vehicle_number: 'GJ-01-ST-1904',
        assigned_to: 'Aditya Rao',
        assigned: 'Aditya Rao',
        dealer_name: 'City Motors',
        broker_name: 'Desai Associates',
        remarks: 'Cancelled at customer request',
        created_at: '2025-09-01T10:00:00Z',
        updated_at: '2025-11-03T11:45:00Z',
      },
    ],

    payments_in: [
      {
        id: 'pi-001', file_id: 'f-1001', file_number: 'F1001', customer_name: 'Rakesh Sharma', customer: 'Rakesh Sharma',
        payment_amount: 85000, paid_amount: 85000, remaining_amount: 0, round_up: false, status: 'paid',
        payment_mode: 'UPI', payment_date: '2025-10-12', payment_from: 'Customer',
        utr_no: 'UTR202510120001', company_bank_id: 'cb-001', remarks: 'Down payment received',
      },
      {
        id: 'pi-002', file_id: 'f-1003', file_number: 'F1003', customer_name: 'Vikram Patil', customer: 'Vikram Patil',
        payment_amount: 12500, paid_amount: 12500, remaining_amount: 0, round_up: false, status: 'paid',
        payment_mode: 'RTGS', payment_date: '2025-10-14', payment_from: 'Insurer',
        utr_no: 'RTG202510140042', company_bank_id: 'cb-001', remarks: 'Insurance commission from New India',
      },
      {
        id: 'pi-003', file_id: 'f-1006', file_number: 'F1006', customer_name: 'Rakesh Sharma', customer: 'Rakesh Sharma',
        payment_amount: 75000, paid_amount: 50000, remaining_amount: 25000, round_up: true, status: 'partial',
        payment_mode: 'Cheque', payment_date: '2025-10-20', payment_from: 'Customer',
        cheque_bank_name: 'SBI', branch_name: 'Shivaji Nagar', cheque_no: 'CHQ009871', cheque_date: '2025-10-18',
        company_bank_id: 'cb-001', remarks: 'Part payment; balance pending',
      },
      {
        id: 'pi-004', file_id: 'f-1007', file_number: 'F1007', customer_name: 'Priya Shah', customer: 'Priya Shah',
        payment_amount: 28000, paid_amount: 28000, remaining_amount: 0, round_up: false, status: 'paid',
        payment_mode: 'NEFT', payment_date: '2025-10-22', payment_from: 'Customer',
        utr_no: 'NFT202510220089', company_bank_id: 'cb-002', remarks: 'Processing fee',
      },
      {
        id: 'pi-005', file_id: 'f-1002', file_number: 'F1002', customer_name: 'Anita Desai', customer: 'Anita Desai',
        payment_amount: 15000, paid_amount: 10000, remaining_amount: 5000, round_up: false, status: 'partial',
        payment_mode: 'Cash', payment_date: '2025-10-26', payment_from: 'Customer',
        remarks: 'Cash collected at office',
      },
      {
        id: 'pi-006', file_id: 'f-1008', file_number: 'F1008', customer_name: 'Amit Verma', customer: 'Amit Verma',
        payment_amount: 60000, paid_amount: 60000, remaining_amount: 0, round_up: false, status: 'paid',
        payment_mode: 'RTGS', payment_date: '2025-10-28', payment_from: 'Bank',
        utr_no: 'RTG202510280071', company_bank_id: 'cb-002', remarks: 'Kotak Bank disbursement commission',
      },
      {
        id: 'pi-007', file_id: 'f-1004', file_number: 'F1004', customer_name: 'Sanjay Mehta', customer: 'Sanjay Mehta',
        payment_amount: 35000, paid_amount: 35000, remaining_amount: 0, round_up: false, status: 'paid',
        payment_mode: 'UPI', payment_date: '2025-10-30', payment_from: 'Customer',
        utr_no: 'UTR202510300051', company_bank_id: 'cb-001', remarks: 'EMI advance deposit',
      },
      {
        id: 'pi-008', file_id: 'f-1009', file_number: 'F1009', customer_name: 'Sunita Rao', customer: 'Sunita Rao',
        payment_amount: 22000, paid_amount: 0, remaining_amount: 22000, round_up: false, status: 'pending',
        payment_mode: 'NEFT', payment_date: '2025-11-02', payment_from: 'Insurer',
        remarks: 'Renewal commission pending settlement',
      },
    ],

    payments_out: [
      {
        id: 'po-001', file_id: 'f-1002', file_number: 'F1002', payment_to: 'Dealer',
        payee_name: 'Auto Hub Pvt Ltd', amount: 18000, status: 'paid',
        payment_mode: 'Cheque', payment_date: '2025-10-15',
        cheque_bank_name: 'HDFC Bank', branch_name: 'Aundh', cheque_no: 'CHQ445566', cheque_date: '2025-10-14',
        company_bank_id: 'cb-001', remarks: 'Dealer margin payment',
      },
      {
        id: 'po-002', file_id: 'f-1004', file_number: 'F1004', payment_to: 'Agent',
        payee_name: 'Aditya Rao', amount: 6500, status: 'paid',
        payment_mode: 'UPI', payment_date: '2025-10-18',
        remarks: 'Agent incentive - Login bonus',
      },
      {
        id: 'po-003', file_id: 'f-1006', file_number: 'F1006', payment_to: 'Dealer',
        payee_name: 'City Motors', amount: 22000, status: 'paid',
        payment_mode: 'RTGS', payment_date: '2025-10-21',
        utr_no: 'RTG202510210055', company_bank_id: 'cb-002', remarks: 'Dealer subvention share',
      },
      {
        id: 'po-004', file_id: 'f-1001', file_number: 'F1001', payment_to: 'Broker',
        payee_name: 'S. Joshi Associates', amount: 9500, status: 'pending',
        payment_mode: 'UPI', payment_date: '2025-10-23',
        remarks: 'Broker referral commission',
      },
      {
        id: 'po-005', file_id: 'f-1007', file_number: 'F1007', payment_to: 'Agent',
        payee_name: 'Neha Patil', amount: 8000, status: 'paid',
        payment_mode: 'NEFT', payment_date: '2025-10-25',
        utr_no: 'NFT202510250044', company_bank_id: 'cb-001', remarks: 'Field executive payout',
      },
      {
        id: 'po-006', file_id: 'f-1003', file_number: 'F1003', payment_to: 'Other',
        payee_name: 'RTO Pune', amount: 12500, status: 'paid',
        payment_mode: 'DD', payment_date: '2025-10-27',
        remarks: 'Road tax demand draft',
      },
    ],

    commissions_in: [
      {
        id: 'ci-001', file_number: 'F1001', source_type: 'Bank', source_name: 'HDFC Bank',
        amount: 38500, advance: false, tds_deducted: false, mode: 'NEFT', payment_date: '2025-10-12',
        utr_no: 'UTR202510120045', company_bank_id: 'cb-001', remarks: 'Loan disbursement commission received',
      },
      {
        id: 'ci-002', file_number: 'F1003', source_type: 'Insurer', source_name: 'New India Assurance',
        amount: 4200, advance: true, tds_deducted: false, mode: 'RTGS', payment_date: '2025-10-14',
        utr_no: 'RTG202510140055', company_bank_id: 'cb-001', remarks: 'Advance insurance commission',
      },
      {
        id: 'ci-003', file_number: 'F1006', source_type: 'Bank', source_name: 'State Bank of India',
        amount: 55000, advance: false, tds_deducted: true, mode: 'NEFT', payment_date: '2025-10-22',
        utr_no: 'NFT202510220088', company_bank_id: 'cb-001', remarks: 'Final settlement post-disbursement',
      },
      {
        id: 'ci-004', file_number: 'F1007', source_type: 'Bank', source_name: 'ICICI Bank',
        amount: 22500, advance: true, tds_deducted: false, mode: 'RTGS', payment_date: '2025-10-28',
        utr_no: 'RTG202510280099', company_bank_id: 'cb-002', remarks: 'Advance commission on login',
      },
      {
        id: 'ci-005', file_number: 'F1008', source_type: 'Bank', source_name: 'Kotak Mahindra Bank',
        amount: 18000, advance: false, tds_deducted: true, mode: 'NEFT', payment_date: '2025-11-01',
        utr_no: 'NFT202511010033', company_bank_id: 'cb-001', remarks: 'Kotak commission settlement',
      },
    ],

    commissions_out: [
      {
        id: 'co-001', file_number: 'F1001', payee_type: 'Dealer', payee_name: 'Auto Hub Pvt Ltd',
        amount: 12000, advance: false, tds_deducted: false, mode: 'RTGS', payment_date: '2025-10-16',
        utr_no: 'RTG202510160021', company_bank_id: 'cb-001', remarks: 'Dealer margin share',
      },
      {
        id: 'co-002', file_number: 'F1002', payee_type: 'Broker', payee_name: 'S. Joshi Associates',
        amount: 4500, advance: true, tds_deducted: false, mode: 'UPI', payment_date: '2025-10-18',
        remarks: 'Advance broker payout',
      },
      {
        id: 'co-003', file_number: 'F1006', payee_type: 'Dealer', payee_name: 'City Motors',
        amount: 18000, advance: false, tds_deducted: true, mode: 'RTGS', payment_date: '2025-10-23',
        utr_no: 'RTG202510230055', company_bank_id: 'cb-002', remarks: 'Final settlement post-disbursement',
      },
      {
        id: 'co-004', file_number: 'F1003', payee_type: 'Agent', payee_name: 'Aditya Rao',
        amount: 6800, advance: false, tds_deducted: false, mode: 'UPI', payment_date: '2025-10-25',
        remarks: 'Field agent fee',
      },
    ],

    loans: [
      {
        file_number: 'F1001',
        docket_date: '2025-08-04',
        status: 'disbursed',
        lan_number: 'LAN-HDFC-1001',
        loan_amount: 850000,
        disbursed_amount: 850000,
        emi_amount: 17545,
        no_of_months: 60,
        tenure_months: 60,
        irr_percentage: 8.75,
        interest_rate: 8.75,
        full_name: 'Rakesh Sharma',
        customer_name: 'Rakesh Sharma',
        mobile_1: '9876543210',
        city: 'Pune',
        bank_name: 'HDFC Bank',
        vehicle_name: 'Hyundai Creta SX',
        created_by_name: 'Aditya Rao',
        remarks: 'Auto-debit active on HDFC account',
        created_at: '2025-08-04T10:30:00Z',
      },
      {
        file_number: 'F1002',
        docket_date: '2025-09-12',
        status: 'disbursed',
        lan_number: 'LAN-ICICI-1002',
        loan_amount: 420000,
        disbursed_amount: 420000,
        emi_amount: 10572,
        no_of_months: 48,
        tenure_months: 48,
        irr_percentage: 9.6,
        interest_rate: 9.6,
        full_name: 'Anita Desai',
        customer_name: 'Anita Desai',
        mobile_1: '9090909090',
        city: 'Mumbai',
        bank_name: 'ICICI Bank',
        vehicle_name: 'Honda City VX',
        created_by_name: 'Neha Patil',
        remarks: 'EMI mandate verified',
        created_at: '2025-09-12T09:15:00Z',
      },
      {
        file_number: 'F1003',
        docket_date: '2024-09-22',
        status: 'completed',
        lan_number: 'LAN-AXIS-1003',
        loan_amount: 350000,
        disbursed_amount: 350000,
        emi_amount: 11148,
        no_of_months: 36,
        tenure_months: 36,
        irr_percentage: 9.1,
        interest_rate: 9.1,
        full_name: 'Vikram Patil',
        customer_name: 'Vikram Patil',
        mobile_1: '9123456780',
        city: 'Nashik',
        bank_name: 'Axis Bank',
        vehicle_name: 'Maruti Swift ZXI',
        created_by_name: 'Aditya Rao',
        remarks: 'Loan closed & NOC released',
        created_at: '2024-09-22T08:00:00Z',
      },
      {
        file_number: 'F1006',
        docket_date: '2025-10-05',
        status: 'disbursed',
        lan_number: 'LAN-SBI-1006',
        loan_amount: 980000,
        disbursed_amount: 980000,
        emi_amount: 20106,
        no_of_months: 60,
        tenure_months: 60,
        irr_percentage: 8.5,
        interest_rate: 8.5,
        full_name: 'Rakesh Sharma',
        customer_name: 'Rakesh Sharma',
        mobile_1: '9876543210',
        city: 'Pune',
        bank_name: 'State Bank of India',
        vehicle_name: 'Mahindra XUV 3XO AX7',
        created_by_name: 'Neha Patil',
        remarks: 'Disbursed to dealer account',
        created_at: '2025-10-05T10:00:00Z',
      },
      {
        file_number: 'F1010',
        docket_date: '2025-07-01',
        status: 'cancelled',
        lan_number: 'LAN-AXIS-1010',
        loan_amount: 480000,
        disbursed_amount: 0,
        emi_amount: 10900,
        no_of_months: 48,
        tenure_months: 48,
        irr_percentage: 9.25,
        interest_rate: 9.25,
        full_name: 'Sanjay Mehta',
        customer_name: 'Sanjay Mehta',
        mobile_1: '9876123450',
        city: 'Ahmedabad',
        bank_name: 'Axis Bank',
        vehicle_name: 'Maruti Baleno Alpha',
        created_by_name: 'Aditya Rao',
        remarks: 'Premature closure at customer request',
        created_at: '2025-07-01T11:20:00Z',
      },
    ],

    rto_payments: [
      {
        id: 'rto-001', file_id: 'f-1001', file_number: 'F1001', customer_name: 'Rakesh Sharma',
        payee_dealer_id: 'd-001', payee_dealer_name: 'Auto Hub Pvt Ltd',
        payee_broker_id: '', payee_broker_name: '',
        payee_name: 'Auto Hub Pvt Ltd', amount: 22500, mode: 'cheque', payment_mode: 'cheque',
        bank_account_no: '50200011223344', ifsc_code: 'HDFC0000148',
        cheque_bank_name: 'HDFC Bank', branch_name: 'Baner', cheque_no: '778899', cheque_date: '2025-10-09', cheque_amount: 22500,
        payment_date: '2025-10-09', utr_no: '', status: 'paid', remarks: 'Life tax & RC smart card',
      },
      {
        id: 'rto-002', file_id: 'f-1006', file_number: 'F1006', customer_name: 'Rakesh Sharma',
        payee_dealer_id: '', payee_dealer_name: '',
        payee_broker_id: 'b-001', payee_broker_name: 'S. Joshi Associates',
        payee_name: 'S. Joshi Associates', amount: 31000, mode: 'neft', payment_mode: 'neft',
        bank_account_no: '003905009988', ifsc_code: 'ICIC0000039',
        cheque_bank_name: '', branch_name: '', cheque_no: '', cheque_date: '', cheque_amount: 0,
        payment_date: '2025-10-21', utr_no: 'NFT202510210014', status: 'paid', remarks: 'Hypothecation & registration',
      },
      {
        id: 'rto-003', file_id: 'f-1002', file_number: 'F1002', customer_name: 'Anita Desai',
        payee_dealer_id: '', payee_dealer_name: '',
        payee_broker_id: 'b-004', payee_broker_name: 'Mehul Finance Broking',
        payee_name: 'Mehul Finance Broking', amount: 8500, mode: 'upi', payment_mode: 'upi',
        bank_account_no: '', ifsc_code: '',
        cheque_bank_name: '', branch_name: '', cheque_no: '', cheque_date: '', cheque_amount: 0,
        payment_date: '2025-11-04', utr_no: 'UPI202511040091', status: 'pending', remarks: 'Ownership transfer fees',
      },
    ],

    insurance_payments: [
      {
        id: 'ip-001', file_number: 'F1003', customer_name: 'Vikram Patil',
        payee_name: 'New India Assurance', insurance_company: 'New India Assurance', company_name: 'New India Assurance',
        policy_number: 'NIA-2025-88412', insurance_type: 'Third Party',
        amount: 12200, mode: 'NEFT', payment_date: '2025-10-13',
        valid_from: '2025-10-13', valid_to: '2026-12-28',
        company_bank_id: 'cb-001', remarks: 'Comprehensive auto policy', is_deleted: false,
      },
      {
        id: 'ip-002', file_number: 'F1007', customer_name: 'Priya Shah',
        payee_name: 'ICICI Lombard', insurance_company: 'ICICI Lombard', company_name: 'ICICI Lombard',
        policy_number: 'ICL-2025-44109', insurance_type: 'Comprehensive',
        amount: 8500, mode: 'UPI', payment_date: '2025-10-23',
        valid_from: '2025-10-23', valid_to: '2027-10-22',
        company_bank_id: 'cb-002', remarks: 'Zero-depreciation add-on cover', is_deleted: false,
      },
      {
        id: 'ip-003', file_number: 'F1009', customer_name: 'Sunita Rao',
        payee_name: 'GoDigit General Insurance', insurance_company: 'GoDigit General Insurance', company_name: 'GoDigit General Insurance',
        policy_number: 'GDG-2025-99301', insurance_type: 'Comprehensive',
        amount: 14200, mode: 'RTGS', payment_date: '2025-06-01',
        valid_from: '2025-06-01', valid_to: '2027-01-05',
        company_bank_id: 'cb-001', remarks: 'Annual renewal policy', is_deleted: false,
      },
    ],

    expenses: [
      {
        id: 'e-001', amount: 35000, expense_date: '2025-10-01', remarks: 'Pune Baner office lease',
        created_at: '2025-10-01T10:00:00Z', expense_category_id: 'ec-001',
        expense_category_name: 'Office Rent', file_number: '—', created_by_name: 'Vikram Deshmukh',
      },
      {
        id: 'e-002', amount: 1850, expense_date: '2025-10-09', remarks: 'A4 paper, toner & folders',
        created_at: '2025-10-09T14:20:00Z', expense_category_id: 'ec-003',
        expense_category_name: 'Printing & Stationery', file_number: '—', created_by_name: 'Meera Kulkarni',
      },
      {
        id: 'e-003', amount: 3400, expense_date: '2025-10-15', remarks: 'RTO & dealer visits fuel',
        created_at: '2025-10-15T16:45:00Z', expense_category_id: 'ec-002',
        expense_category_name: 'Travel & Conveyance', file_number: 'F1001', created_by_name: 'Aditya Rao',
      },
      {
        id: 'e-004', amount: 2499, expense_date: '2025-11-02', remarks: 'Fiber broadband monthly bill',
        created_at: '2025-11-02T09:10:00Z', expense_category_id: 'ec-005',
        expense_category_name: 'Internet & Phone', file_number: '—', created_by_name: 'Meera Kulkarni',
      },
    ],

    expense_categories: [
      { id: 'ec-001', name: 'Office Rent' },
      { id: 'ec-002', name: 'Travel & Conveyance' },
      { id: 'ec-003', name: 'Printing & Stationery' },
      { id: 'ec-004', name: 'Staff Meal' },
      { id: 'ec-005', name: 'Internet & Phone' },
      { id: 'ec-006', name: 'Repair & Maintenance' },
      { id: 'ec-007', name: 'Postage & Courier' },
      { id: 'ec-008', name: 'Miscellaneous' },
    ],

    advances: [
      {
        id: 'a-001', dealer_id: 'd-001', broker_id: null, party_name: 'Auto Hub Pvt Ltd', party_type: 'dealer',
        advance_date: '2025-09-05', amount: 50000, mode: 'cash', utr_cheque_number: '',
        purpose: 'Vehicle booking advance', recovery_status: 'partial', amount_recovered: 12000, outstanding: 38000,
        remarks: 'Partial recovery via cheque',
      },
      {
        id: 'a-002', dealer_id: null, broker_id: 'b-001', party_name: 'S. Joshi Associates', party_type: 'broker',
        advance_date: '2025-09-20', amount: 15000, mode: 'upi', utr_cheque_number: 'UPI20250920001',
        purpose: 'Operating cash advance', recovery_status: 'fully_recovered', amount_recovered: 15000, outstanding: 0,
        remarks: 'Fully settled',
      },
      {
        id: 'a-003', dealer_id: 'd-002', broker_id: null, party_name: 'City Motors', party_type: 'dealer',
        advance_date: '2025-10-01', amount: 10000, mode: 'neft', utr_cheque_number: 'NFT20251001002',
        purpose: 'Showroom inspection advance', recovery_status: 'pending', amount_recovered: 0, outstanding: 10000,
        remarks: 'Pending next disbursement',
      },
      {
        id: 'a-004', dealer_id: null, broker_id: 'b-003', party_name: 'Ramesh Consultants', party_type: 'broker',
        advance_date: '2025-10-15', amount: 8000, mode: 'cash', utr_cheque_number: '',
        purpose: 'File processing advance', recovery_status: 'partial', amount_recovered: 5000, outstanding: 3000,
        remarks: 'Balance pending from broker',
      },
    ],

    dealers: [
      { id: 'd-001', name: 'Rajesh Kulkarni', showroom_name: 'Auto Hub Pvt Ltd', city: 'Pune', phone: '9000111222', email: 'info@autohub.demo', status: 'active' },
      { id: 'd-002', name: 'Suresh Nair', showroom_name: 'City Motors', city: 'Mumbai', phone: '9000222333', email: 'sales@citymotors.demo', status: 'active' },
      { id: 'd-003', name: 'Harshad Patel', showroom_name: 'Apex Auto World', city: 'Ahmedabad', phone: '9000444555', email: 'desk@apexauto.demo', status: 'active' },
      { id: 'd-004', name: 'Kavita Rao', showroom_name: 'Metro Wheels', city: 'Bengaluru', phone: '9000666777', email: 'hello@metrowheels.demo', status: 'active' },
    ],

    brokers: [
      { id: 'b-001', broker_name: 'S. Joshi Associates', area: 'Kothrud', district: 'Pune', phone: '9000333444' },
      { id: 'b-002', broker_name: 'Patel Broker Services', area: 'Aundh', district: 'Pune', phone: '9876541230' },
      { id: 'b-003', broker_name: 'Ramesh Consultants', area: 'FC Road', district: 'Pune', phone: '9123456789' },
      { id: 'b-004', broker_name: 'Mehul Finance Broking', area: 'Vile Parle', district: 'Mumbai', phone: '9900112233' },
      { id: 'b-005', broker_name: 'Desai Associates', area: 'Navrangpura', district: 'Ahmedabad', phone: '9988001122' },
    ],

    finance_banks: [
      { id: 'fb-001', bank_name: 'HDFC Bank', area: 'Shivaji Nagar', contact_no: '9000444555' },
      { id: 'fb-002', bank_name: 'ICICI Bank', area: 'Aundh', contact_no: '9000555666' },
      { id: 'fb-003', bank_name: 'Axis Bank', area: 'FC Road', contact_no: '9000777888' },
      { id: 'fb-004', bank_name: 'Kotak Mahindra Bank', area: 'Baner', contact_no: '9000888999' },
      { id: 'fb-005', bank_name: 'State Bank of India', area: 'Camp', contact_no: '9000999000' },
    ],

    insurance_companies: [
      { id: 'ic-001', company_name: 'New India Assurance', contact_person: 'Mr. Rao', mobile_no: '9000666777', phone_no: '020-25670001' },
      { id: 'ic-002', company_name: 'ICICI Lombard', contact_person: 'Ms. Patel', mobile_no: '9000777888', phone_no: '020-25670002' },
      { id: 'ic-003', company_name: 'GoDigit General Insurance', contact_person: 'Mr. Joshi', mobile_no: '9000123456', phone_no: '020-25670003' },
      { id: 'ic-004', company_name: 'HDFC ERGO', contact_person: 'Ms. Mehta', mobile_no: '9000654321', phone_no: '020-25670004' },
    ],

    insurance_types: [
      { id: 'it-001', insurance_type_name: 'Comprehensive' },
      { id: 'it-002', insurance_type_name: 'Third Party' },
      { id: 'it-003', insurance_type_name: 'Zero Depreciation' },
      { id: 'it-004', insurance_type_name: 'Commercial Transit' },
    ],

    bank_accounts: [
      { id: 'cb-001', bank_name: 'HDFC Bank — Current', account_number: '50200011223344', ifsc_code: 'HDFC0000148', area: 'Baner, Pune' },
      { id: 'cb-002', bank_name: 'ICICI Bank — Operations', account_number: '003905009988', ifsc_code: 'ICIC0000039', area: 'Shivaji Nagar, Pune' },
    ],

    company_settings: {
      id: 'comp-001',
      company_name: 'Auto-Nidhi Consultancy Pvt. Ltd. (Demo)',
      gst_number: '27AABCA1234F1Z5',
      pan_number: 'AABCA1234F',
      phone: '020-41234567',
      email: 'contact@autonidhi.demo',
      address: '301 Emerald Plaza, Baner Road, Pune, Maharashtra 411045',
      website: 'https://autonidhi.demo',
    },

    roles: [
      { id: 'r-admin', name: 'admin', label: 'Administrator' },
      { id: 'r-staff', name: 'data_entry', label: 'Data Entry Staff' },
      { id: 'r-acc', name: 'accountant', label: 'Accountant' },
      { id: 'r-cust', name: 'customer', label: 'Customer' },
    ],

    users: [
      { id: 'u-admin-1', first_name: 'Vikram', last_name: 'Deshmukh', email: 'admin@autonidhi.demo', phone_number: '9820001001', role: 'admin', role_name: 'admin', is_active: true, last_login: '2025-11-10T09:15:00Z', created_at: '2024-01-10T09:00:00Z' },
      { id: 'u-staff-1', first_name: 'Aditya', last_name: 'Rao', email: 'staff@autonidhi.demo', phone_number: '9820001002', role: 'data_entry', role_name: 'data_entry', is_active: true, last_login: '2025-11-10T08:45:00Z', created_at: '2024-03-15T10:30:00Z' },
      { id: 'u-staff-2', first_name: 'Neha', last_name: 'Patil', email: 'neha.patil@autonidhi.demo', phone_number: '9820001004', role: 'data_entry', role_name: 'data_entry', is_active: true, last_login: '2025-11-09T17:20:00Z', created_at: '2024-04-20T10:00:00Z' },
      { id: 'u-acc-1', first_name: 'Meera', last_name: 'Kulkarni', email: 'accountant@autonidhi.demo', phone_number: '9820001003', role: 'accountant', role_name: 'accountant', is_active: true, last_login: '2025-11-10T09:00:00Z', created_at: '2024-02-01T11:00:00Z' },
      { id: 'u-acc-2', first_name: 'Suresh', last_name: 'Kumar', email: 'suresh.kumar@autonidhi.demo', phone_number: '9820001005', role: 'accountant', role_name: 'accountant', is_active: false, last_login: '2025-09-12T12:00:00Z', created_at: '2024-06-11T09:30:00Z' },
      { id: 'c-001', first_name: 'Rakesh', last_name: 'Sharma', email: 'customer@autonidhi.demo', phone_number: '9876543210', role: 'customer', role_name: 'customer', is_active: true, last_login: '2025-11-09T19:10:00Z', created_at: '2025-03-12T10:00:00Z' },
    ],

    notifications: [
      { id: 'n-1', message: 'File F1004 moved to Login stage.', read: false, created_at: new Date(Date.now() - 2 * 3600_000).toISOString() },
      { id: 'n-2', message: 'Insurance for F1003 expiring soon.', read: false, created_at: new Date(Date.now() - 24 * 3600_000).toISOString() },
      { id: 'n-3', message: 'Commission ₹38,500 received from HDFC Bank.', read: false, created_at: new Date(Date.now() - 48 * 3600_000).toISOString() },
      { id: 'n-4', message: 'New customer Priya Shah onboarded.', read: true, created_at: new Date(Date.now() - 72 * 3600_000).toISOString() },
    ],

    activity: [
      { id: 'act-1', user: 'Aditya Rao', action: 'changed status to Login', record_id: 'F1004', created_at: new Date(Date.now() - 2 * 3600_000).toISOString() },
      { id: 'act-2', user: 'Neha Patil', action: 'uploaded KYC document', record_id: 'F1007', created_at: new Date(Date.now() - 5 * 3600_000).toISOString() },
      { id: 'act-3', user: 'Meera Kulkarni', action: 'recorded Payment IN ₹60,000', record_id: 'F1008', created_at: new Date(Date.now() - 8 * 3600_000).toISOString() },
      { id: 'act-4', user: 'Vikram Deshmukh', action: 'approved modification ticket', record_id: 'MOD-101', created_at: new Date(Date.now() - 28 * 3600_000).toISOString() },
    ],

    modifications: [
      {
        id: 'mod-101',
        entity_type: 'payment_in',
        entity_id: 'PI-003',
        request_type: 'amount_correction',
        reason: 'Cheque amount updated after bank clearing slip verification',
        status: 'pending',
        created_at: '2025-11-08T10:30:00Z',
        submitted_by_name: 'Meera Kulkarni',
        submitted_by_role: 'accountant',
      },
      {
        id: 'mod-102',
        entity_type: 'customer',
        entity_id: 'c-002',
        request_type: 'address_update',
        reason: 'Customer shifted residence to Bandra West; updated utility bill attached',
        status: 'verification',
        created_at: '2025-11-06T14:15:00Z',
        submitted_by_name: 'Aditya Rao',
        submitted_by_role: 'data_entry',
      },
      {
        id: 'mod-103',
        entity_type: 'file',
        entity_id: 'F1007',
        request_type: 'bank_switch',
        reason: 'Switching financier from ICICI to HDFC for lower ROI offer',
        status: 'completed',
        created_at: '2025-11-01T09:00:00Z',
        submitted_by_name: 'Neha Patil',
        submitted_by_role: 'data_entry',
        decision_note: 'Approved after rate sheet confirmation',
        reviewed_by_name: 'Vikram Deshmukh',
        reviewed_at: '2025-11-02T11:30:00Z',
      },
    ],

    service_requests: [
      {
        id: 'sr-001',
        customer_id: 'c-001',
        customer_name: 'Rakesh Sharma',
        customer_email: 'customer@autonidhi.demo',
        customer_mobile: '9876543210',
        request_type: 'loan',
        status: 'in_progress',
        details: { vehicle: 'Mahindra XUV 3XO AX7', amount: 980000, tenure: 60 },
        remarks: 'Looking for lowest interest rate option',
        consultant_id: 'u-staff-1',
        consultant_name: 'Aditya Rao',
        created_at: '2025-11-02T10:00:00Z',
        updated_at: '2025-11-04T15:00:00Z',
        viewed_by_consultant: true,
        viewed_at: '2025-11-02T11:15:00Z',
      },
      {
        id: 'sr-002',
        customer_id: 'c-002',
        customer_name: 'Anita Desai',
        customer_email: 'anita.desai@example.demo',
        customer_mobile: '9090909090',
        request_type: 'rto',
        status: 'pending',
        details: { service: 'Ownership Transfer', rto: 'MH-02 Andheri' },
        remarks: 'Need Form 29/30 verification assistance',
        consultant_id: 'u-staff-2',
        consultant_name: 'Neha Patil',
        created_at: '2025-11-07T09:30:00Z',
        updated_at: '2025-11-07T09:30:00Z',
        viewed_by_consultant: false,
      },
      {
        id: 'sr-003',
        customer_id: 'c-003',
        customer_name: 'Vikram Patil',
        customer_email: 'vikram.patil@example.demo',
        customer_mobile: '9123456780',
        request_type: 'insurance',
        status: 'completed',
        details: { policy_type: 'Comprehensive', vehicle: 'Maruti Swift ZXI' },
        remarks: 'Renewed with zero-dep rider',
        consultant_id: 'u-staff-1',
        consultant_name: 'Aditya Rao',
        created_at: '2025-10-10T12:00:00Z',
        updated_at: '2025-10-14T16:40:00Z',
        viewed_by_consultant: true,
        viewed_at: '2025-10-10T12:30:00Z',
      },
    ],

    customer_documents: [
      { id: 'kyc-aadhaar', document_type: 'aadhaar', label: 'Aadhaar Card (Front/Back)', category: 'kyc', status: 'verified', file_name: 'aadhaar_demo.pdf', file_size: 482304, uploaded_at: '2025-10-05T09:30:00Z' },
      { id: 'kyc-pan', document_type: 'pan_card', label: 'PAN Card Copy', category: 'kyc', status: 'verified', file_name: 'pan_card_demo.pdf', file_size: 312120, uploaded_at: '2025-10-05T09:32:00Z' },
      { id: 'kyc-license', document_type: 'driving_license', label: 'Driving License', category: 'kyc', status: 'pending_review', file_name: 'dl_demo.jpg', file_size: 620400, uploaded_at: '2025-11-01T14:10:00Z' },
      { id: 'kyc-address', document_type: 'address_proof', label: 'Address Proof (Utility Bill / Bank Statement)', category: 'kyc', status: 'missing' },
      { id: 'kyc-photo', document_type: 'passport_photo', label: 'Passport Size Photograph', category: 'kyc', status: 'verified', file_name: 'photo_demo.png', file_size: 184320, uploaded_at: '2025-10-05T09:35:00Z' },
      { id: 'tx-rc', document_type: 'vehicle_rc', label: 'Vehicle Registration Certificate (RC)', category: 'transactional', status: 'verified', file_name: 'rc_mh12xy4821.pdf', file_size: 512000, uploaded_at: '2025-10-14T11:00:00Z' },
      { id: 'tx-insurance', document_type: 'insurance_policy', label: 'Active Insurance Policy Copy', category: 'transactional', status: 'missing' },
      { id: 'tx-loan-form', document_type: 'loan_agreement', label: 'Signed Loan Application Form', category: 'transactional', status: 'pending_review', file_name: 'loan_form_signed.pdf', file_size: 892000, uploaded_at: '2025-11-03T16:45:00Z' },
    ],

    notification_preferences: {
      email_alerts: true,
      file_status_updates: true,
      payment_confirmations: true,
      insurance_expiry_reminders: true,
      modification_requests: true,
    },

    customer_notification_preferences: {
      email_alerts: true,
      file_status_updates: true,
      payment_confirmations: true,
      insurance_expiry_reminders: true,
    },
  }
}

export function loadDb(): DemoDatabase {
  try {
    const raw = localStorage.getItem(DB_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      return { ...createInitialDb(), ...parsed }
    }
  } catch {
    // ignore corrupted storage
  }
  const initial = createInitialDb()
  saveDb(initial)
  return initial
}

export function saveDb(db: DemoDatabase): void {
  try {
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db))
  } catch {
    // ignore quota errors
  }
}

export function resetDemoDb(): DemoDatabase {
  const fresh = createInitialDb()
  saveDb(fresh)
  return fresh
}

export function buildDashboardStats(db: DemoDatabase) {
  const files = db.files
  const statusMap: Record<string, string> = {
    draft: 'Draft',
    login: 'Login',
    under_process: 'Under Process',
    sanctioned: 'Sanctioned',
    disbursed: 'Disbursed',
    completed: 'Completed',
    cancelled: 'Cancelled',
  }

  const pipelineCounts = Object.keys(statusMap).map((status) => ({
    status,
    label: statusMap[status],
    count: files.filter((f) => String(f.status).toLowerCase() === status).length,
  }))

  const paymentInTotal = db.payments_in.reduce((acc, p) => acc + Number(p.paid_amount ?? p.payment_amount ?? 0), 0)
  const paymentOutTotal = db.payments_out.reduce((acc, p) => acc + Number(p.amount ?? 0), 0)
  const commissionInTotal = db.commissions_in.reduce((acc, c) => acc + Number(c.amount ?? 0), 0)
  const commissionOutTotal = db.commissions_out.reduce((acc, c) => acc + Number(c.amount ?? 0), 0)
  const expensesTotal = db.expenses.reduce((acc, e) => acc + Number(e.amount ?? 0), 0)
  const rtoTotal = db.rto_payments.reduce((acc, r) => acc + Number(r.amount ?? 0), 0)
  const insuranceTotal = db.insurance_payments.filter((i) => !i.is_deleted).reduce((acc, i) => acc + Number(i.amount ?? 0), 0)
  const advancesOutstanding = db.advances.reduce((acc, a) => acc + Math.max(0, Number(a.amount || 0) - Number(a.amount_recovered || 0)), 0)
  const totalLoanAmount = db.loans.reduce((acc, l) => acc + Number(l.loan_amount || 0), 0)

  return {
    stats: {
      active_files: files.filter((f) => !['completed', 'cancelled'].includes(String(f.status).toLowerCase())).length,
      new_files: files.filter((f) => f.file_type === 'new_vehicle').length,
      used_files: files.filter((f) => f.file_type === 'used_vehicle').length,
      renewal_files: files.filter((f) => f.file_type === 'renewal').length,
      total_customers: db.customers.filter((c) => c.is_active !== false).length,
      active_staff: db.users.filter((u) => u.role === 'data_entry' && u.is_active).length,
      completed_files: files.filter((f) => String(f.status).toLowerCase() === 'completed').length,
      cancelled_files: files.filter((f) => String(f.status).toLowerCase() === 'cancelled').length,
    },
    financials: {
      payment_in: paymentInTotal,
      payment_in_transactions: db.payments_in.length,
      payment_out: paymentOutTotal,
      payment_out_transactions: db.payments_out.length,
      commission_in: commissionInTotal,
      commission_in_transactions: db.commissions_in.length,
      commission_out: commissionOutTotal,
      commission_out_transactions: db.commissions_out.length,
      net_position: paymentInTotal + commissionInTotal - (paymentOutTotal + commissionOutTotal),
    },
    extended: {
      expenses_mtd: expensesTotal,
      expenses_transactions: db.expenses.length,
      rto_mtd: rtoTotal,
      rto_transactions: db.rto_payments.length,
      advances_outstanding: advancesOutstanding,
      advances_pending_count: db.advances.filter((a) => a.recovery_status !== 'fully_recovered').length,
      total_loans: db.loans.length,
      total_loan_amount: totalLoanAmount,
      running_loans: db.loans.filter((l) => !['completed', 'cancelled'].includes(String(l.status).toLowerCase())).length,
      insurance_payments_mtd: insuranceTotal,
      insurance_transactions: db.insurance_payments.filter((i) => !i.is_deleted).length,
    },
    pipeline: pipelineCounts,
    recent_files: files.slice(0, 6).map((f) => ({
      id: f.id,
      file_number: f.file_number,
      display_id: f.file_number,
      customer: f.customer_name || f.customer,
      type: f.file_type,
      type_label: f.type,
      status: statusMap[String(f.status).toLowerCase()] || f.status,
      status_label: statusMap[String(f.status).toLowerCase()] || f.status,
      assigned: f.assigned_to || f.assigned || '—',
    })),
    insurance_expiring: [
      { file: 'F1003', customer: 'Vikram Patil', policy: 'Third Party', insurance_type: 'Third Party', expires_in: 8, days_label: '8 days' },
      { file: 'F1009', customer: 'Sunita Rao', policy: 'Comprehensive', insurance_type: 'Comprehensive', expires_in: 16, days_label: '16 days' },
      { file: 'F1007', customer: 'Priya Shah', policy: 'Comprehensive', insurance_type: 'Comprehensive', expires_in: 24, days_label: '24 days' },
    ],
    notifications: db.notifications,
    unread_notifications: db.notifications.filter((n) => !n.read).length,
    activity: db.activity,
    admin: { name: 'Vikram Deshmukh', email: 'admin@autonidhi.demo' },
  }
}

export function buildAnalyticsSummary(db: DemoDatabase) {
  const individualCount = db.customers.filter((c) => c.customer_type === 'individual').length
  const businessCount = db.customers.filter((c) => c.customer_type === 'business').length

  const statuses = ['draft', 'login', 'under_process', 'sanctioned', 'disbursed', 'completed', 'cancelled']
  const filePipeline = statuses.map((status) => ({
    status,
    count: db.files.filter((f) => String(f.status).toLowerCase() === status).length,
  }))

  const pendingMods = db.modifications.filter((m) => m.status === 'pending' || m.status === 'verification').length
  const approvedMods = db.modifications.filter((m) => m.status === 'completed' || m.status === 'approved').length
  const rejectedMods = db.modifications.filter((m) => m.status === 'rejected').length

  return {
    total_customers: db.customers.length,
    customer_type_split: [
      { name: 'Individual', value: individualCount },
      { name: 'Business', value: businessCount },
    ],
    staff_performance: [
      {
        name: 'Aditya Rao',
        customers: db.customers.filter((c) => c.assigned_staff_name === 'Aditya Rao').length,
        files: db.files.filter((f) => f.assigned_to === 'Aditya Rao').length,
      },
      {
        name: 'Neha Patil',
        customers: db.customers.filter((c) => c.assigned_staff_name === 'Neha Patil').length,
        files: db.files.filter((f) => f.assigned_to === 'Neha Patil').length,
      },
    ],
    file_pipeline: filePipeline,
    payment_trends: [
      { month: 'Jun', payment_in: 145000, payment_out: 68000 },
      { month: 'Jul', payment_in: 198000, payment_out: 94000 },
      { month: 'Aug', payment_in: 242000, payment_out: 112000 },
      { month: 'Sep', payment_in: 215000, payment_out: 105000 },
      { month: 'Oct', payment_in: 310500, payment_out: 138000 },
      { month: 'Nov', payment_in: 268000, payment_out: 96500 },
    ],
    new_customers_by_month: [
      { month: 'Jun', count: 4 },
      { month: 'Jul', count: 6 },
      { month: 'Aug', count: 5 },
      { month: 'Sep', count: 8 },
      { month: 'Oct', count: 9 },
      { month: 'Nov', count: 7 },
    ],
    modification_requests: {
      total: db.modifications.length,
      pending: pendingMods,
      approved: approvedMods,
      rejected: rejectedMods,
    },
  }
}
