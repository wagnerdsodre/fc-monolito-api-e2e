import GenerateInvoiceUseCase from "../usecase/generate-invoice/generate-invoice.usecase";
import FindInvoiceUseCase from "../usecase/find-invoice/find-invoice.usecase";
import { GenerateInvoiceUseCaseInputDto, GenerateInvoiceUseCaseOutputDto } from "../usecase/generate-invoice/generate-invoice.dto";
import { FindInvoiceUseCaseInputDTO, FindInvoiceUseCaseOutputDTO } from "../usecase/find-invoice/find-invoice.dto";
import InvoiceFacadeInterface from "./invoice.facade.interface";

export interface InvoiceFacadeUseCases {
  generateInvoiceUseCase: GenerateInvoiceUseCase;
  findInvoiceUseCase: FindInvoiceUseCase;
}

export default class InvoiceFacade implements InvoiceFacadeInterface {
  constructor(private readonly useCases: InvoiceFacadeUseCases) {}

  generate(input: GenerateInvoiceUseCaseInputDto): Promise<GenerateInvoiceUseCaseOutputDto> {
    return this.useCases.generateInvoiceUseCase.execute(input);
  }

  find(input: FindInvoiceUseCaseInputDTO): Promise<FindInvoiceUseCaseOutputDTO | null> {
    return this.useCases.findInvoiceUseCase.execute(input);
  }
}
