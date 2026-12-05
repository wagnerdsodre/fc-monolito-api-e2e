import InvoiceFacade from "../facade/invoice.facade";
import InvoiceGateway from "../gateway/invoice.gateway";
import InvoiceRepository from "../repository/invoice.repository";
import FindInvoiceUseCase from "../usecase/find-invoice/find-invoice.usecase";
import GenerateInvoiceUseCase from "../usecase/generate-invoice/generate-invoice.usecase";

export default class InvoiceFacadeFactory {
  static create(repository: InvoiceGateway = new InvoiceRepository()): InvoiceFacade {
    return new InvoiceFacade({
      generateInvoiceUseCase: new GenerateInvoiceUseCase(repository),
      findInvoiceUseCase: new FindInvoiceUseCase(repository),
    });
  }
}
