const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding NovaTech Contabilidad...');
  const hash = bcrypt.hashSync('admin123', 10);

  // Users
  const admin = await prisma.user.create({ data: { email: 'admin@novatech.bo', name: 'Admin NovaTech', password: hash, role: 'ADMIN' } });
  const contador = await prisma.user.create({ data: { email: 'contador@novatech.bo', name: 'María López', password: hash, role: 'CONTADOR' } });
  const auxiliar = await prisma.user.create({ data: { email: 'auxiliar@novatech.bo', name: 'Carlos Mendoza', password: hash, role: 'AUXILIAR' } });

  // Company
  await prisma.company.create({ data: { name: 'NovaTech Bolivia S.R.L.', nit: '1234567890', address: 'Av. Arce #2100, La Paz, Bolivia', phone: '+591 2 2441000', email: 'info@novatech.bo', fiscalYear: 1, currency: 'BOB' } });

  // Account Categories
  const catActivo = await prisma.accountCategory.create({ data: { name: 'ACTIVO' } });
  const catPasivo = await prisma.accountCategory.create({ data: { name: 'PASIVO' } });
  const catPatrimonio = await prisma.accountCategory.create({ data: { name: 'PATRIMONIO' } });
  const catIngreso = await prisma.accountCategory.create({ data: { name: 'INGRESO' } });
  const catGasto = await prisma.accountCategory.create({ data: { name: 'GASTO' } });
  const catCosto = await prisma.accountCategory.create({ data: { name: 'COSTO' } });

  // Chart of Accounts (Bolivian standard)
  const a1 = await prisma.account.create({ data: { code: '1', name: 'ACTIVO', categoryId: catActivo.id, level: 1, nature: 'DEUDORA' } });
  const a11 = await prisma.account.create({ data: { code: '1.1', name: 'ACTIVO CORRIENTE', categoryId: catActivo.id, parentId: a1.id, level: 2, nature: 'DEUDORA' } });
  const a111 = await prisma.account.create({ data: { code: '1.1.1', name: 'Caja', categoryId: catActivo.id, parentId: a11.id, level: 3, nature: 'DEUDORA', balance: 50000 } });
  const a112 = await prisma.account.create({ data: { code: '1.1.2', name: 'Bancos', categoryId: catActivo.id, parentId: a11.id, level: 3, nature: 'DEUDORA', balance: 350000 } });
  const a113 = await prisma.account.create({ data: { code: '1.1.3', name: 'Cuentas por Cobrar', categoryId: catActivo.id, parentId: a11.id, level: 3, nature: 'DEUDORA', balance: 120000 } });
  const a114 = await prisma.account.create({ data: { code: '1.1.4', name: 'Inventarios', categoryId: catActivo.id, parentId: a11.id, level: 3, nature: 'DEUDORA', balance: 85000 } });
  const a115 = await prisma.account.create({ data: { code: '1.1.5', name: 'Anticipo a Proveedores', categoryId: catActivo.id, parentId: a11.id, level: 3, nature: 'DEUDORA', balance: 15000 } });
  const a116 = await prisma.account.create({ data: { code: '1.1.6', name: 'Crédito Fiscal IVA', categoryId: catActivo.id, parentId: a11.id, level: 3, nature: 'DEUDORA', balance: 22000 } });
  const a12 = await prisma.account.create({ data: { code: '1.2', name: 'ACTIVO NO CORRIENTE', categoryId: catActivo.id, parentId: a1.id, level: 2, nature: 'DEUDORA' } });
  const a121 = await prisma.account.create({ data: { code: '1.2.1', name: 'Terrenos', categoryId: catActivo.id, parentId: a12.id, level: 3, nature: 'DEUDORA', balance: 500000 } });
  const a122 = await prisma.account.create({ data: { code: '1.2.2', name: 'Edificios', categoryId: catActivo.id, parentId: a12.id, level: 3, nature: 'DEUDORA', balance: 800000 } });
  const a123 = await prisma.account.create({ data: { code: '1.2.3', name: 'Muebles y Enseres', categoryId: catActivo.id, parentId: a12.id, level: 3, nature: 'DEUDORA', balance: 45000 } });
  const a124 = await prisma.account.create({ data: { code: '1.2.4', name: 'Equipos de Computación', categoryId: catActivo.id, parentId: a12.id, level: 3, nature: 'DEUDORA', balance: 120000 } });
  const a125 = await prisma.account.create({ data: { code: '1.2.5', name: 'Vehículos', categoryId: catActivo.id, parentId: a12.id, level: 3, nature: 'DEUDORA', balance: 250000 } });
  const a126 = await prisma.account.create({ data: { code: '1.2.6', name: 'Depreciación Acumulada', categoryId: catActivo.id, parentId: a12.id, level: 3, nature: 'ACREEDORA', balance: -180000 } });

  const p2 = await prisma.account.create({ data: { code: '2', name: 'PASIVO', categoryId: catPasivo.id, level: 1, nature: 'ACREEDORA' } });
  const p21 = await prisma.account.create({ data: { code: '2.1', name: 'PASIVO CORRIENTE', categoryId: catPasivo.id, parentId: p2.id, level: 2, nature: 'ACREEDORA' } });
  const p211 = await prisma.account.create({ data: { code: '2.1.1', name: 'Cuentas por Pagar', categoryId: catPasivo.id, parentId: p21.id, level: 3, nature: 'ACREEDORA', balance: 95000 } });
  const p212 = await prisma.account.create({ data: { code: '2.1.2', name: 'Sueldos por Pagar', categoryId: catPasivo.id, parentId: p21.id, level: 3, nature: 'ACREEDORA', balance: 65000 } });
  const p213 = await prisma.account.create({ data: { code: '2.1.3', name: 'IVA Débito Fiscal', categoryId: catPasivo.id, parentId: p21.id, level: 3, nature: 'ACREEDORA', balance: 38000 } });
  const p214 = await prisma.account.create({ data: { code: '2.1.4', name: 'Impuestos por Pagar', categoryId: catPasivo.id, parentId: p21.id, level: 3, nature: 'ACREEDORA', balance: 42000 } });
  const p215 = await prisma.account.create({ data: { code: '2.1.5', name: 'Provisiones Sociales', categoryId: catPasivo.id, parentId: p21.id, level: 3, nature: 'ACREEDORA', balance: 55000 } });
  const p22 = await prisma.account.create({ data: { code: '2.2', name: 'PASIVO NO CORRIENTE', categoryId: catPasivo.id, parentId: p2.id, level: 2, nature: 'ACREEDORA' } });
  const p221 = await prisma.account.create({ data: { code: '2.2.1', name: 'Préstamos Bancarios', categoryId: catPasivo.id, parentId: p22.id, level: 3, nature: 'ACREEDORA', balance: 300000 } });

  const pt3 = await prisma.account.create({ data: { code: '3', name: 'PATRIMONIO', categoryId: catPatrimonio.id, level: 1, nature: 'ACREEDORA' } });
  const pt31 = await prisma.account.create({ data: { code: '3.1', name: 'Capital Social', categoryId: catPatrimonio.id, parentId: pt3.id, level: 2, nature: 'ACREEDORA', balance: 1000000 } });
  const pt32 = await prisma.account.create({ data: { code: '3.2', name: 'Reservas', categoryId: catPatrimonio.id, parentId: pt3.id, level: 2, nature: 'ACREEDORA', balance: 150000 } });
  const pt33 = await prisma.account.create({ data: { code: '3.3', name: 'Resultados Acumulados', categoryId: catPatrimonio.id, parentId: pt3.id, level: 2, nature: 'ACREEDORA', balance: 232000 } });
  const pt34 = await prisma.account.create({ data: { code: '3.4', name: 'Resultado del Ejercicio', categoryId: catPatrimonio.id, parentId: pt3.id, level: 2, nature: 'ACREEDORA', balance: 0 } });

  const i4 = await prisma.account.create({ data: { code: '4', name: 'INGRESOS', categoryId: catIngreso.id, level: 1, nature: 'ACREEDORA' } });
  const i41 = await prisma.account.create({ data: { code: '4.1', name: 'Ingresos por Servicios', categoryId: catIngreso.id, parentId: i4.id, level: 2, nature: 'ACREEDORA', balance: 450000 } });
  const i42 = await prisma.account.create({ data: { code: '4.2', name: 'Ingresos por Ventas', categoryId: catIngreso.id, parentId: i4.id, level: 2, nature: 'ACREEDORA', balance: 280000 } });
  const i43 = await prisma.account.create({ data: { code: '4.3', name: 'Otros Ingresos', categoryId: catIngreso.id, parentId: i4.id, level: 2, nature: 'ACREEDORA', balance: 15000 } });

  const g5 = await prisma.account.create({ data: { code: '5', name: 'GASTOS', categoryId: catGasto.id, level: 1, nature: 'DEUDORA' } });
  const g51 = await prisma.account.create({ data: { code: '5.1', name: 'Gastos de Administración', categoryId: catGasto.id, parentId: g5.id, level: 2, nature: 'DEUDORA' } });
  const g511 = await prisma.account.create({ data: { code: '5.1.1', name: 'Sueldos y Salarios', categoryId: catGasto.id, parentId: g51.id, level: 3, nature: 'DEUDORA', balance: 180000 } });
  const g512 = await prisma.account.create({ data: { code: '5.1.2', name: 'Alquileres', categoryId: catGasto.id, parentId: g51.id, level: 3, nature: 'DEUDORA', balance: 36000 } });
  const g513 = await prisma.account.create({ data: { code: '5.1.3', name: 'Servicios Básicos', categoryId: catGasto.id, parentId: g51.id, level: 3, nature: 'DEUDORA', balance: 18000 } });
  const g514 = await prisma.account.create({ data: { code: '5.1.4', name: 'Depreciación', categoryId: catGasto.id, parentId: g51.id, level: 3, nature: 'DEUDORA', balance: 45000 } });
  const g515 = await prisma.account.create({ data: { code: '5.1.5', name: 'Gastos de Oficina', categoryId: catGasto.id, parentId: g51.id, level: 3, nature: 'DEUDORA', balance: 12000 } });
  const g52 = await prisma.account.create({ data: { code: '5.2', name: 'Gastos Financieros', categoryId: catGasto.id, parentId: g5.id, level: 2, nature: 'DEUDORA' } });
  const g521 = await prisma.account.create({ data: { code: '5.2.1', name: 'Intereses Bancarios', categoryId: catGasto.id, parentId: g52.id, level: 3, nature: 'DEUDORA', balance: 24000 } });
  const g522 = await prisma.account.create({ data: { code: '5.2.2', name: 'Comisiones Bancarias', categoryId: catGasto.id, parentId: g52.id, level: 3, nature: 'DEUDORA', balance: 5000 } });

  const c6 = await prisma.account.create({ data: { code: '6', name: 'COSTOS', categoryId: catCosto.id, level: 1, nature: 'DEUDORA' } });
  const c61 = await prisma.account.create({ data: { code: '6.1', name: 'Costo de Servicios', categoryId: catCosto.id, parentId: c6.id, level: 2, nature: 'DEUDORA', balance: 150000 } });
  const c62 = await prisma.account.create({ data: { code: '6.2', name: 'Costo de Ventas', categoryId: catCosto.id, parentId: c6.id, level: 2, nature: 'DEUDORA', balance: 95000 } });

  // Fiscal Year & Periods
  const fy = await prisma.fiscalYear.create({ data: { year: 2025, startDate: new Date('2025-01-01'), endDate: new Date('2025-12-31') } });
  for (let m = 1; m <= 12; m++) {
    await prisma.accountingPeriod.create({ data: { month: m, year: 2025, fiscalYearId: fy.id, isClosed: m <= 3 } });
  }

  // Cost Centers
  const ccAdmin = await prisma.costCenter.create({ data: { code: 'CC-ADM', name: 'Administración', description: 'Centro de costos administrativos' } });
  const ccVentas = await prisma.costCenter.create({ data: { code: 'CC-VEN', name: 'Ventas', description: 'Centro de costos de ventas' } });
  const ccProd = await prisma.costCenter.create({ data: { code: 'CC-PRD', name: 'Producción', description: 'Centro de costos de producción' } });
  const ccTI = await prisma.costCenter.create({ data: { code: 'CC-TI', name: 'Tecnología', description: 'Centro de costos de TI' } });

  // Currencies
  const bob = await prisma.currency.create({ data: { code: 'BOB', name: 'Boliviano', symbol: 'Bs.', exchangeRate: 1, isDefault: true } });
  const usd = await prisma.currency.create({ data: { code: 'USD', name: 'Dólar Estadounidense', symbol: '$', exchangeRate: 6.96 } });
  const eur = await prisma.currency.create({ data: { code: 'EUR', name: 'Euro', symbol: '€', exchangeRate: 7.65 } });

  // Exchange rates
  await prisma.exchangeRate.create({ data: { fromCurrencyId: usd.id, toCurrencyId: bob.id, rate: 6.96, date: new Date('2025-04-15') } });

  // Tax Types (Bolivia)
  const iva = await prisma.taxType.create({ data: { code: 'IVA', name: 'Impuesto al Valor Agregado', rate: 13, description: 'IVA 13% sobre ventas y servicios' } });
  const it = await prisma.taxType.create({ data: { code: 'IT', name: 'Impuesto a las Transacciones', rate: 3, description: 'IT 3% sobre ingresos brutos' } });
  const iue = await prisma.taxType.create({ data: { code: 'IUE', name: 'Impuesto sobre las Utilidades', rate: 25, description: 'IUE 25% sobre utilidades netas' } });
  await prisma.taxType.create({ data: { code: 'RC-IVA', name: 'Régimen Complementario al IVA', rate: 13, description: 'RC-IVA sobre ingresos de personas' } });

  // Clients
  const cli1 = await prisma.client.create({ data: { code: 'CLI-001', name: 'Empresa Minera San Cristóbal', nit: '1023456789', address: 'Av. Camacho #1400, La Paz', phone: '+591 2 2345678', email: 'compras@sancristobal.bo', contactPerson: 'Roberto Mamani', creditLimit: 100000, balance: 45000 } });
  const cli2 = await prisma.client.create({ data: { code: 'CLI-002', name: 'Constructora Boliviana S.A.', nit: '2034567891', address: 'C. Loayza #300, Cochabamba', phone: '+591 4 4567890', email: 'admin@conbol.bo', contactPerson: 'Ana Quispe', creditLimit: 75000, balance: 28000 } });
  const cli3 = await prisma.client.create({ data: { code: 'CLI-003', name: 'Distribuidora Nacional', nit: '3045678912', address: 'Av. Cristo Redentor, Santa Cruz', phone: '+591 3 3456789', email: 'pagos@distnac.bo', contactPerson: 'Pedro Vargas', creditLimit: 50000, balance: 12000 } });
  const cli4 = await prisma.client.create({ data: { code: 'CLI-004', name: 'Hotel Presidente', nit: '4056789123', address: 'C. Potosí #920, La Paz', phone: '+591 2 2406666', email: 'finanzas@presidente.bo', contactPerson: 'Laura Choque' } });
  const cli5 = await prisma.client.create({ data: { code: 'CLI-005', name: 'Farmacia Chavez', nit: '5067891234', address: 'Av. 6 de Agosto, La Paz', phone: '+591 2 2112233', email: 'contabilidad@fchavez.bo', contactPerson: 'Diego Fernández' } });

  // Providers
  const prov1 = await prisma.provider.create({ data: { code: 'PRV-001', name: 'Papelera Boliviana S.A.', nit: '6078912345', address: 'Zona Industrial, El Alto', phone: '+591 2 2845000', email: 'ventas@papelbol.bo', contactPerson: 'Juan Condori', balance: 35000 } });
  const prov2 = await prisma.provider.create({ data: { code: 'PRV-002', name: 'TecnoSoluciones Ltda.', nit: '7089123456', address: 'Av. Montes #800, La Paz', phone: '+591 2 2200100', email: 'ventas@tecnosol.bo', contactPerson: 'Marco Gutiérrez', balance: 22000 } });
  const prov3 = await prisma.provider.create({ data: { code: 'PRV-003', name: 'Importadora del Sur', nit: '8091234567', address: 'C. Sucre #150, Tarija', phone: '+591 4 6612345', email: 'pedidos@impsur.bo', contactPerson: 'Silvia Torrez', balance: 18000 } });
  const prov4 = await prisma.provider.create({ data: { code: 'PRV-004', name: 'ENDE Corporación', nit: '9012345678', address: 'Av. Ballivián, Cochabamba', phone: '+591 4 4250000', email: 'cobranzas@ende.bo', contactPerson: 'Servicio al Cliente' } });

  // Bank Accounts
  const bank1 = await prisma.bankAccount.create({ data: { code: 'BNB-001', bankName: 'Banco Nacional de Bolivia', accountNumber: '1000-2345678-01', accountType: 'CORRIENTE', currency: 'BOB', balance: 250000, accountId: a112.id } });
  const bank2 = await prisma.bankAccount.create({ data: { code: 'BCP-001', bankName: 'Banco de Crédito de Bolivia', accountNumber: '2000-3456789-01', accountType: 'AHORRO', currency: 'BOB', balance: 100000, accountId: a112.id } });

  // Journal Entries
  const je1 = await prisma.journalEntry.create({ data: {
    entryNumber: 'AS-2025-001', date: new Date('2025-01-15'), description: 'Pago de alquiler oficina enero', type: 'EGRESO', status: 'APROBADO',
    totalDebit: 3000, totalCredit: 3000, createdById: contador.id, approvedById: admin.id, approvedAt: new Date('2025-01-15'),
    lines: { create: [
      { accountId: g512.id, description: 'Alquiler oficina enero', debit: 3000, credit: 0 },
      { accountId: a112.id, description: 'Pago desde banco BNB', debit: 0, credit: 3000 }
    ]}
  }});
  const je2 = await prisma.journalEntry.create({ data: {
    entryNumber: 'AS-2025-002', date: new Date('2025-01-20'), description: 'Venta de servicios de consultoría', type: 'INGRESO', status: 'APROBADO',
    totalDebit: 11300, totalCredit: 11300, createdById: contador.id, approvedById: admin.id, approvedAt: new Date('2025-01-20'),
    lines: { create: [
      { accountId: a113.id, description: 'Factura por cobrar CLI-001', debit: 11300, credit: 0 },
      { accountId: i41.id, description: 'Ingreso por consultoría', debit: 0, credit: 10000 },
      { accountId: p213.id, description: 'IVA Débito Fiscal 13%', debit: 0, credit: 1300 }
    ]}
  }});
  const je3 = await prisma.journalEntry.create({ data: {
    entryNumber: 'AS-2025-003', date: new Date('2025-02-05'), description: 'Compra de equipos de computación', type: 'EGRESO', status: 'APROBADO',
    totalDebit: 15000, totalCredit: 15000, createdById: auxiliar.id, approvedById: contador.id, approvedAt: new Date('2025-02-06'),
    lines: { create: [
      { accountId: a124.id, description: 'Equipos de computación nuevos', debit: 13050, credit: 0 },
      { accountId: a116.id, description: 'Crédito Fiscal IVA', debit: 1950, credit: 0 },
      { accountId: a112.id, description: 'Pago transferencia BNB', debit: 0, credit: 15000 }
    ]}
  }});
  const je4 = await prisma.journalEntry.create({ data: {
    entryNumber: 'AS-2025-004', date: new Date('2025-02-28'), description: 'Pago de planilla febrero', type: 'EGRESO', status: 'APROBADO',
    totalDebit: 65000, totalCredit: 65000, createdById: contador.id, approvedById: admin.id, approvedAt: new Date('2025-02-28'),
    lines: { create: [
      { accountId: g511.id, description: 'Sueldos febrero', debit: 65000, credit: 0, costCenterId: ccAdmin.id },
      { accountId: a112.id, description: 'Transferencias bancarias', debit: 0, credit: 65000 }
    ]}
  }});
  await prisma.journalEntry.create({ data: {
    entryNumber: 'AS-2025-005', date: new Date('2025-03-10'), description: 'Cobro factura cliente CLI-002', type: 'INGRESO', status: 'APROBADO',
    totalDebit: 28000, totalCredit: 28000, createdById: auxiliar.id, approvedById: contador.id, approvedAt: new Date('2025-03-10'),
    lines: { create: [
      { accountId: a112.id, description: 'Depósito en banco', debit: 28000, credit: 0 },
      { accountId: a113.id, description: 'Cancelación cuenta por cobrar', debit: 0, credit: 28000 }
    ]}
  }});
  await prisma.journalEntry.create({ data: {
    entryNumber: 'AS-2025-006', date: new Date('2025-04-01'), description: 'Pago servicios básicos marzo', type: 'EGRESO', status: 'BORRADOR',
    totalDebit: 2500, totalCredit: 2500, createdById: auxiliar.id,
    lines: { create: [
      { accountId: g513.id, description: 'Luz, agua, internet', debit: 2500, credit: 0 },
      { accountId: a111.id, description: 'Pago en efectivo', debit: 0, credit: 2500 }
    ]}
  }});

  // Invoices
  const inv1 = await prisma.invoice.create({ data: {
    invoiceNumber: 'FV-2025-001', type: 'VENTA', date: new Date('2025-01-20'), dueDate: new Date('2025-02-20'), clientId: cli1.id,
    subtotal: 10000, taxAmount: 1300, totalAmount: 11300, status: 'PAGADA', createdById: contador.id,
    items: { create: [
      { description: 'Consultoría en sistemas contables', quantity: 1, unitPrice: 10000, subtotal: 10000, total: 11300 }
    ]}
  }});
  await prisma.invoice.create({ data: {
    invoiceNumber: 'FV-2025-002', type: 'VENTA', date: new Date('2025-02-15'), dueDate: new Date('2025-03-15'), clientId: cli2.id,
    subtotal: 25000, taxAmount: 3250, totalAmount: 28250, status: 'EMITIDA', createdById: contador.id,
    items: { create: [
      { description: 'Desarrollo de software a medida', quantity: 1, unitPrice: 20000, subtotal: 20000, total: 22600 },
      { description: 'Capacitación técnica', quantity: 10, unitPrice: 500, subtotal: 5000, total: 5650 }
    ]}
  }});
  await prisma.invoice.create({ data: {
    invoiceNumber: 'FC-2025-001', type: 'COMPRA', date: new Date('2025-02-05'), clientId: null, providerId: prov2.id,
    subtotal: 13050, taxAmount: 1950, totalAmount: 15000, status: 'PAGADA', createdById: auxiliar.id,
    items: { create: [
      { description: 'Laptops Dell Latitude 5540 x3', quantity: 3, unitPrice: 4350, subtotal: 13050, total: 15000 }
    ]}
  }});
  await prisma.invoice.create({ data: {
    invoiceNumber: 'FC-2025-002', type: 'COMPRA', date: new Date('2025-03-01'), providerId: prov1.id,
    subtotal: 8700, taxAmount: 1300, totalAmount: 10000, status: 'EMITIDA', createdById: auxiliar.id,
    items: { create: [
      { description: 'Papel bond carta x50 resmas', quantity: 50, unitPrice: 35, subtotal: 1750, total: 1977.5 },
      { description: 'Toner impresora HP x10', quantity: 10, unitPrice: 695, subtotal: 6950, total: 7853.5 }
    ]}
  }});

  // Payments
  await prisma.payment.create({ data: { paymentNumber: 'PAG-2025-001', type: 'INGRESO', date: new Date('2025-01-25'), amount: 11300, method: 'TRANSFERENCIA', reference: 'TRF-BNB-001', invoiceId: inv1.id, clientId: cli1.id, accountId: a112.id, description: 'Cobro factura FV-2025-001', status: 'COMPLETADO', createdById: contador.id } });
  await prisma.payment.create({ data: { paymentNumber: 'PAG-2025-002', type: 'EGRESO', date: new Date('2025-02-05'), amount: 15000, method: 'TRANSFERENCIA', reference: 'TRF-BNB-002', providerId: prov2.id, accountId: a112.id, description: 'Pago factura FC-2025-001', status: 'COMPLETADO', createdById: auxiliar.id } });
  await prisma.payment.create({ data: { paymentNumber: 'PAG-2025-003', type: 'EGRESO', date: new Date('2025-02-28'), amount: 65000, method: 'TRANSFERENCIA', reference: 'TRF-BNB-003', accountId: a112.id, description: 'Pago planilla febrero', status: 'COMPLETADO', createdById: contador.id } });
  await prisma.payment.create({ data: { paymentNumber: 'PAG-2025-004', type: 'EGRESO', date: new Date('2025-03-15'), amount: 3000, method: 'CHEQUE', reference: 'CHQ-001', accountId: a112.id, description: 'Pago alquiler marzo', status: 'PENDIENTE', createdById: auxiliar.id } });

  // Bank Transactions
  await prisma.bankTransaction.create({ data: { bankAccountId: bank1.id, date: new Date('2025-01-25'), description: 'Transferencia recibida - San Cristóbal', reference: 'TRF-001', type: 'DEPOSITO', amount: 11300, balance: 261300, isReconciled: true } });
  await prisma.bankTransaction.create({ data: { bankAccountId: bank1.id, date: new Date('2025-02-05'), description: 'Transferencia enviada - TecnoSoluciones', reference: 'TRF-002', type: 'RETIRO', amount: 15000, balance: 246300 } });
  await prisma.bankTransaction.create({ data: { bankAccountId: bank1.id, date: new Date('2025-02-28'), description: 'Pago planilla febrero', reference: 'TRF-003', type: 'RETIRO', amount: 65000, balance: 181300 } });
  await prisma.bankTransaction.create({ data: { bankAccountId: bank1.id, date: new Date('2025-03-01'), description: 'Comisión bancaria febrero', reference: 'COM-FEB', type: 'COMISION', amount: 150, balance: 181150 } });
  await prisma.bankTransaction.create({ data: { bankAccountId: bank2.id, date: new Date('2025-03-15'), description: 'Intereses ganados', reference: 'INT-MAR', type: 'INTERES', amount: 450, balance: 100450 } });

  // Tax Declarations
  await prisma.taxDeclaration.create({ data: { declarationNumber: 'DEC-IVA-2025-01', taxTypeId: iva.id, period: 'Enero 2025', startDate: new Date('2025-01-01'), endDate: new Date('2025-01-31'), taxableAmount: 10000, taxAmount: 1300, status: 'PAGADA', filedAt: new Date('2025-02-15'), paidAt: new Date('2025-02-18') } });
  await prisma.taxDeclaration.create({ data: { declarationNumber: 'DEC-IT-2025-01', taxTypeId: it.id, period: 'Enero 2025', startDate: new Date('2025-01-01'), endDate: new Date('2025-01-31'), taxableAmount: 10000, taxAmount: 300, status: 'PAGADA', filedAt: new Date('2025-02-15'), paidAt: new Date('2025-02-18') } });
  await prisma.taxDeclaration.create({ data: { declarationNumber: 'DEC-IVA-2025-02', taxTypeId: iva.id, period: 'Febrero 2025', startDate: new Date('2025-02-01'), endDate: new Date('2025-02-28'), taxableAmount: 25000, taxAmount: 3250, status: 'PRESENTADA', filedAt: new Date('2025-03-14') } });
  await prisma.taxDeclaration.create({ data: { declarationNumber: 'DEC-IVA-2025-03', taxTypeId: iva.id, period: 'Marzo 2025', startDate: new Date('2025-03-01'), endDate: new Date('2025-03-31'), taxableAmount: 0, taxAmount: 0, status: 'BORRADOR' } });

  // Budgets
  const budget = await prisma.budget.create({ data: {
    name: 'Presupuesto Operativo 2025', description: 'Presupuesto anual de operaciones', fiscalYearId: fy.id, totalAmount: 800000, status: 'APROBADO',
    createdById: contador.id, approvedById: admin.id, approvedAt: new Date('2025-01-05'),
    items: { create: [
      { accountId: g511.id, description: 'Sueldos y salarios', plannedAmount: 420000, executedAmount: 180000, variance: 240000 },
      { accountId: g512.id, description: 'Alquileres', plannedAmount: 36000, executedAmount: 9000, variance: 27000 },
      { accountId: g513.id, description: 'Servicios básicos', plannedAmount: 24000, executedAmount: 6000, variance: 18000 },
      { accountId: g515.id, description: 'Gastos de oficina', plannedAmount: 18000, executedAmount: 4000, variance: 14000 },
      { accountId: g521.id, description: 'Intereses bancarios', plannedAmount: 30000, executedAmount: 8000, variance: 22000 }
    ]}
  }});

  // Fixed Assets
  await prisma.fixedAsset.create({ data: { code: 'AF-001', name: 'Edificio Oficina Central', description: 'Edificio de 3 pisos en Av. Arce', acquisitionDate: new Date('2020-01-15'), acquisitionCost: 800000, currentValue: 720000, depreciationRate: 2.5, depreciationMethod: 'LINEAL', accumulatedDepreciation: 80000, usefulLife: 40, salvageValue: 80000, accountId: a122.id, location: 'Av. Arce #2100, La Paz' } });
  await prisma.fixedAsset.create({ data: { code: 'AF-002', name: 'Vehículo Toyota Hilux', description: 'Camioneta 4x4 uso administrativo', acquisitionDate: new Date('2023-06-01'), acquisitionCost: 250000, currentValue: 200000, depreciationRate: 20, depreciationMethod: 'LINEAL', accumulatedDepreciation: 50000, usefulLife: 5, salvageValue: 50000, accountId: a125.id, location: 'Parqueo Oficina Central' } });
  await prisma.fixedAsset.create({ data: { code: 'AF-003', name: 'Muebles de Oficina', description: 'Escritorios, sillas ejecutivas, archivadores', acquisitionDate: new Date('2022-03-15'), acquisitionCost: 45000, currentValue: 33750, depreciationRate: 10, depreciationMethod: 'LINEAL', accumulatedDepreciation: 11250, usefulLife: 10, salvageValue: 4500, accountId: a123.id, location: 'Pisos 1-3 Oficina Central' } });
  await prisma.fixedAsset.create({ data: { code: 'AF-004', name: 'Equipos de Computación', description: 'Servidores, laptops, monitores', acquisitionDate: new Date('2024-01-10'), acquisitionCost: 120000, currentValue: 96000, depreciationRate: 25, depreciationMethod: 'ACELERADA', accumulatedDepreciation: 24000, usefulLife: 4, accountId: a124.id, location: 'Sala de servidores y oficinas' } });

  // Checkbooks & Checks
  const cb = await prisma.checkBook.create({ data: { bankAccountId: bank1.id, series: 'A', startNumber: 1, endNumber: 50, currentNumber: 3 } });
  await prisma.check.create({ data: { checkBookId: cb.id, checkNumber: 1, date: new Date('2025-01-15'), amount: 3000, payTo: 'Inmobiliaria Los Andes', concept: 'Alquiler oficina enero', status: 'COBRADO' } });
  await prisma.check.create({ data: { checkBookId: cb.id, checkNumber: 2, date: new Date('2025-02-15'), amount: 3000, payTo: 'Inmobiliaria Los Andes', concept: 'Alquiler oficina febrero', status: 'COBRADO' } });
  await prisma.check.create({ data: { checkBookId: cb.id, checkNumber: 3, date: new Date('2025-03-15'), amount: 3000, payTo: 'Inmobiliaria Los Andes', concept: 'Alquiler oficina marzo', status: 'EMITIDO' } });

  // Notifications
  await prisma.notification.create({ data: { userId: admin.id, title: 'Nuevo asiento por aprobar', message: 'El asiento AS-2025-006 está pendiente de aprobación', type: 'APROBACION', link: '/contabilidad/asientos' } });
  await prisma.notification.create({ data: { userId: contador.id, title: 'Declaración IVA pendiente', message: 'La declaración de IVA de Marzo 2025 está en borrador', type: 'IMPUESTO', link: '/impuestos/declaraciones' } });
  await prisma.notification.create({ data: { userId: admin.id, title: 'Factura por vencer', message: 'La factura FV-2025-002 vence el 15/03/2025', type: 'FACTURA', link: '/facturacion/facturas' } });

  // Audit Logs
  await prisma.auditLog.create({ data: { userId: admin.id, action: 'CREATE', entity: 'JournalEntry', entityId: je1.id, newValues: { entryNumber: 'AS-2025-001' }, ipAddress: '192.168.1.1' } });
  await prisma.auditLog.create({ data: { userId: contador.id, action: 'APPROVE', entity: 'JournalEntry', entityId: je2.id, newValues: { status: 'APROBADO' }, ipAddress: '192.168.1.2' } });

  console.log('Seed completed successfully!');
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
