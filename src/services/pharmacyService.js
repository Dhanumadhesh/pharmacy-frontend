import { apiClient, responseData } from './apiClient.js';

const list = async (path) => {
  const first = responseData(await apiClient.get(path, { params: { page: 1, limit: 100 } }));
  const items = [...(first.items ?? [])];
  for (let page = 2; page <= (first.pagination?.totalPages ?? 1); page += 1) {
    const next = responseData(await apiClient.get(path, { params: { page, limit: 100 } }));
    items.push(...(next.items ?? []));
  }
  return items;
};

const titleStatus = (status) => status === 'ACTIVE' ? 'Active' : status === 'INACTIVE' ? 'Inactive' : status;
const purchaseStatus = (status) => ({ DRAFT: 'Ordered', RECEIVED: 'Received', CANCELLED: 'Cancelled' }[status] ?? status);
const adjustmentType = (type) => ({
  DAMAGED: 'Damaged',
  MISSING: 'Count shortage',
  EXPIRED_REMOVAL: 'Expired disposal',
  CORRECTION: 'Count correction',
  RETURN_TO_SUPPLIER: 'Return to supplier',
}[type] ?? type);
const toStatus = (status) => status === 'Active' ? 'ACTIVE' : status === 'Inactive' ? 'INACTIVE' : status;
const toAdjustmentType = (type) => ({
  Damaged: 'DAMAGED',
  'Count shortage': 'MISSING',
  'Expired disposal': 'EXPIRED_REMOVAL',
  'Count correction': 'CORRECTION',
  'Count surplus': 'CORRECTION',
  'Return to supplier': 'RETURN_TO_SUPPLIER',
}[type] ?? type);

const normaliseEmployee = (user) => ({
  ...user,
  status: titleStatus(user.status),
  designation: user.designation || (user.role === 'ADMIN' ? 'Pharmacy Owner' : 'Pharmacist'),
  shift: user.shift || 'Full day',
  joinedOn: user.createdAt?.slice(0, 10) ?? '',
});
const normalisePurchase = (purchase) => {
  const item = purchase.items?.[0] ?? {};
  return {
    ...purchase,
    orderNo: purchase.invoiceNo,
    date: purchase.purchaseDate,
    status: purchaseStatus(purchase.status),
    medicineId: item.medicineId,
    quantity: item.quantity,
    unitCost: item.purchasePrice,
  };
};
const normaliseAdjustment = (adjustment) => ({
  ...adjustment,
  date: adjustment.date,
  type: adjustmentType(adjustment.type),
  by: adjustment.performedByName,
});
const normaliseNotification = (notification) => ({
  ...notification,
  type: ({
    LOW_STOCK: 'Low stock',
    EXPIRED_STOCK: 'Expired',
    EXPIRING_SOON: 'Expiring',
    PENDING_APPROVAL: 'Pending approval',
  }[notification.type] ?? notification.type),
  title: notification.message,
  text: notification.message,
  tone: notification.type === 'EXPIRED_STOCK' ? 'danger' : 'warning',
});

const requestBody = (key, value) => {
  const body = { ...value };
  delete body.id;
  delete body.image;
  if (key === 'medicines') {
    body.mrp = Number(body.mrp);
    body.reorderLevel = Number(body.reorderLevel);
  }
  if (key === 'batches') {
    for (const field of ['quantity', 'purchasePrice', 'sellingPrice']) {
      if (body[field] !== undefined) body[field] = Number(body[field]);
    }
  }
  if (key === 'suppliers' || key === 'employees') {
    if (body.status) body.status = toStatus(body.status);
  }
  return body;
};

export const pharmacyService = {
  async fetchAll(role) {
    const admin = role === 'ADMIN';
    const [medicines, batches, sales, settings, suppliers, purchases, employees, adjustments, auditLogs, notifications] = await Promise.all([
      list('/medicines'),
      list('/batches'),
      list('/sales'),
      responseData(await apiClient.get('/settings')),
      admin ? list('/suppliers') : Promise.resolve([]),
      admin ? list('/purchases') : Promise.resolve([]),
      admin ? list('/employees') : Promise.resolve([]),
      admin ? list('/adjustments') : Promise.resolve([]),
      admin ? list('/audit-logs') : Promise.resolve([]),
      admin ? list('/notifications') : Promise.resolve([]),
    ]);

    return {
      medicines: medicines.map((medicine) => ({ ...medicine, status: titleStatus(medicine.status), image: null })),
      batches: batches.map((batch) => ({ ...batch, status: titleStatus(batch.status) })),
      sales: sales.map((sale) => ({
        ...sale,
        paymentMethod: sale.paymentMethod?.[0] + sale.paymentMethod?.slice(1).toLowerCase(),
      })),
      settings,
      suppliers: suppliers.map((supplier) => ({ ...supplier, status: titleStatus(supplier.status) })),
      purchases: purchases.map(normalisePurchase),
      employees: employees.map(normaliseEmployee),
      adjustments: adjustments.map(normaliseAdjustment),
      auditLogs: auditLogs.map((log) => ({
        ...log,
        date: log.timestamp,
        user: log.userName ?? '',
        module: log.entity ?? '',
        details: [log.entityId, JSON.stringify(log.details ?? {})].filter(Boolean).join(' · '),
      })),
      notifications: notifications.map(normaliseNotification),
      readNotifications: notifications.filter((item) => item.read).map((item) => item.id),
    };
  },

  async add(key, item) {
    const body = requestBody(key, item);
    if (key === 'medicines') return responseData(await apiClient.post('/medicines', body));
    if (key === 'batches') return responseData(await apiClient.post('/batches', body));
    if (key === 'suppliers') {
      delete body.status;
      return responseData(await apiClient.post('/suppliers', body));
    }
    if (key === 'employees') {
      delete body.status;
      delete body.joinedOn;
      return responseData(await apiClient.post('/employees', body));
    }
    if (key === 'adjustments') {
      const type = toAdjustmentType(item.type);
      const change = Number(item.change);
      return responseData(await apiClient.post('/adjustments', {
        batchId: item.batchId,
        type,
        quantity: Math.abs(Number(item.quantity ?? change)),
        ...(type === 'CORRECTION' ? { direction: change >= 0 ? 'INCREASE' : 'DECREASE' } : {}),
        reason: item.reason,
      }));
    }
    if (key === 'sales') {
      const sale = responseData(await apiClient.post('/sales', {
        items: item.items.map((line) => ({ medicineId: line.medicineId, quantity: line.quantity })),
        paymentMethod: item.paymentMethod.toUpperCase(),
        customer: item.customer,
        prescriptionChecked: Boolean(item.prescriptionChecked),
      }, { headers: { 'Idempotency-Key': crypto.randomUUID() } }));
      return sale;
    }
    if (key === 'purchases') {
      return responseData(await apiClient.post('/purchases', {
        supplierId: item.supplierId,
        invoiceNo: item.orderNo ?? item.invoiceNo,
        purchaseDate: item.date ?? item.purchaseDate,
        items: item.items ?? [{
          medicineId: item.medicineId,
          batchNo: item.batchNo,
          mfgDate: item.mfgDate,
          expiryDate: item.expiryDate,
          quantity: Number(item.quantity),
          purchasePrice: Number(item.purchasePrice ?? item.unitCost),
          sellingPrice: Number(item.sellingPrice),
          rack: item.rack,
        }],
      }));
    }
    throw new Error(`Creating ${key} is not supported by the backend.`);
  },

  async update(key, id, patch) {
    let body = requestBody(key, patch);
    if (key === 'medicines') return responseData(await apiClient.put(`/medicines/${id}`, body));
    if (key === 'batches') {
      body = Object.fromEntries(['supplierId', 'sellingPrice', 'rack']
        .filter((field) => body[field] !== undefined)
        .map((field) => [field, body[field]]));
      return responseData(await apiClient.put(`/batches/${id}`, body));
    }
    if (key === 'suppliers') {
      const { status, ...fields } = body;
      if (Object.keys(fields).length) await apiClient.put(`/suppliers/${id}`, fields);
      if (status) return responseData(await apiClient.patch(`/suppliers/${id}/status`, { status }));
      return null;
    }
    if (key === 'employees' && patch.status) {
      return responseData(await apiClient.patch(`/employees/${id}/status`, { status: toStatus(patch.status) }));
    }
    if (key === 'employees') return responseData(await apiClient.put(`/employees/${id}`, body));
    if (key === 'purchases') {
      if (patch.status === 'Cancelled') return responseData(await apiClient.post(`/purchases/${id}/cancel`, { reason: 'Cancelled by administrator' }));
      return responseData(await apiClient.put(`/purchases/${id}`, body));
    }
    if (key === 'sales' && patch.status === 'Cancelled') return responseData(await apiClient.post(`/sales/${id}/cancel`, { reason: 'Cancelled by administrator' }));
    throw new Error(`Updating ${key} is not supported by the backend.`);
  },

  async remove(key, id) {
    if (key === 'medicines') return responseData(await apiClient.patch(`/medicines/${id}/status`, { status: 'INACTIVE' }));
    if (key === 'suppliers') return responseData(await apiClient.patch(`/suppliers/${id}/status`, { status: 'INACTIVE' }));
    if (key === 'batches') return responseData(await apiClient.patch(`/batches/${id}/status`, { status: 'INACTIVE' }));
    throw new Error(`Deleting ${key} is not supported by the backend.`);
  },

  async saveSettings(settings) {
    const fields = [
      'pharmacyName', 'licenseNo', 'gstin', 'phone', 'email', 'address', 'gstRate',
      'expiringSoonDays', 'defaultReorderLevel', 'salesLookbackDays', 'maxStaffDiscountPercent',
      'invoicePrefix', 'invoiceFooter', 'categories', 'units',
    ];
    return responseData(await apiClient.put('/settings', Object.fromEntries(
      fields.filter((field) => settings[field] !== undefined).map((field) => [field, settings[field]]),
    )));
  },

  async markRead(ids) {
    await Promise.all(ids.map((id) => apiClient.patch(`/notifications/${id}/read`, { read: true })));
  },

  async markAllRead() {
    return responseData(await apiClient.patch('/notifications/read-all', { read: true }));
  },

  async receivePurchase(id) {
    return responseData(await apiClient.post(`/purchases/${id}/receive`));
  },

  async updateProfile(id, patch) {
    return responseData(await apiClient.put('/profile', {
      name: patch.name,
      phone: patch.phone,
      address: patch.address,
    }));
  },

  async changePassword(currentPassword, newPassword) {
    return responseData(await apiClient.put('/profile/password', { currentPassword, newPassword }));
  },
};
