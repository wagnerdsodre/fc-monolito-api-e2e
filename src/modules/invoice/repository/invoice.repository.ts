import Invoice from "../domain/invoice.entity";
import InvoiceGateway from "../gateway/invoice.gateway";

export default class InvoiceRepository implements InvoiceGateway {
  private invoices = new Map<string, Invoice>();

  async add(invoice: Invoice): Promise<void> {
    this.invoices.set(invoice.id.id, invoice);
  }

  async find(id: string): Promise<Invoice | null> {
    return this.invoices.get(id) || null;
  }
}
