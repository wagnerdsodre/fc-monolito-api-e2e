import InvoiceRepository from "../../repository/invoice.repository";
import GenerateInvoiceUseCase from "../generate-invoice/generate-invoice.usecase";
import FindInvoiceUseCase from "./find-invoice.usecase";

describe("FindInvoiceUseCase", () => {
  it("returns the invoice by id, including its address, items and total", async () => {
    const repository = new InvoiceRepository();
    const generate = new GenerateInvoiceUseCase(repository);
    const find = new FindInvoiceUseCase(repository);
    const created = await generate.execute({
      name: "Grace Hopper",
      document: "98765432100",
      street: "Navy Street",
      number: "7",
      complement: "",
      city: "Arlington",
      state: "VA",
      zipCode: "22201",
      items: [{ id: "item-1", name: "Compiler", price: 75 }],
    });

    const invoice = await find.execute({ id: created.id });

    expect(invoice).toMatchObject({
      id: created.id,
      name: "Grace Hopper",
      document: "98765432100",
      address: {
        street: "Navy Street",
        number: "7",
        complement: "",
        city: "Arlington",
        state: "VA",
        zipCode: "22201",
      },
      items: [{ id: "item-1", name: "Compiler", price: 75 }],
      total: 75,
    });
    expect(invoice!.createdAt).toBeInstanceOf(Date);
  });

  it("returns null when the invoice does not exist", async () => {
    const find = new FindInvoiceUseCase(new InvoiceRepository());
    await expect(find.execute({ id: "missing" })).resolves.toBeNull();
  });
});
