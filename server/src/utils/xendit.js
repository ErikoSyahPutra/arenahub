const { Xendit } = require('xendit-node');

const xendit = new Xendit({ secretKey: process.env.XENDIT_SECRET_KEY });

const createXenditInvoice = async (bookingId, amount, payerEmail, payerName) => {
  try {
    const data = {
      externalId: bookingId,
      amount: amount,
      payerEmail: payerEmail,
      payerName: payerName,
      description: `Pembayaran SewaTempat - Booking #${bookingId.slice(0, 8)}`,
      // Set to 15 minutes expiration for fast booking
      invoiceDuration: 15 * 60,
      currency: 'IDR',
      paymentMethods: ['QRIS', 'EWALLET', 'BANK_TRANSFER'],
      successRedirectUrl: `${process.env.CLIENT_URL}/bookings/${bookingId}`,
      failureRedirectUrl: `${process.env.CLIENT_URL}/bookings/${bookingId}`,
    };

    const response = await xendit.Invoice.createInvoice({ data });
    return response;
  } catch (error) {
    console.error('Xendit Invoice Creation Failed:', error);
    throw new Error('Gagal membuat tagihan Xendit. Coba lagi nanti.');
  }
};

const getXenditInvoice = async (invoiceId) => {
  try {
    return await xendit.Invoice.getInvoiceById({ invoiceId });
  } catch (error) {
    console.error('Failed to get Xendit Invoice:', error);
    throw error;
  }
};

module.exports = {
  xendit,
  createXenditInvoice,
  getXenditInvoice,
};
