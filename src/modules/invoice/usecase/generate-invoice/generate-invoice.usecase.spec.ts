import InvoiceRepository from "../../repository/invoice.repository";
import GenerateInvoiceUseCase from "./generate-invoice.usecase";

describe("GenerateInvoiceUseCase", () => {
  it("creates and persists an invoice with its total", async () => {
    const repository = new InvoiceRepository();
    const useCase = new GenerateInvoiceUseCase(repository);
    const output = await useCase.execute({
      name: "Ada Lovelace",
      document: "12345678900",
      street: "Main Street",
      number: "10",
      complement: "Apt 2",
      city: "London",
      state: "LN",
      zipCode: "12345",
      items: [
        { id: "product-1", name: "Course", price: 100 },
        { id: "product-2", name: "Book", price: 25 },
      ],
    });

    expect(output).toMatchObject({
      name: "Ada Lovelace",
      document: "12345678900",
      street: "Main Street",
      number: "10",
      complement: "Apt 2",
      city: "London",
      state: "LN",
      zipCode: "12345",
      items: [
        { id: "product-1", name: "Course", price: 100 },
        { id: "product-2", name: "Book", price: 25 },
      ],
      total: 125,
    });
    expect(output.id).toBeTruthy();
    expect(await repository.find(output.id)).not.toBeNull();
  });
});
